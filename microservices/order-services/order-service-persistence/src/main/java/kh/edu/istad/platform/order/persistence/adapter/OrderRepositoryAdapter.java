package kh.edu.istad.platform.order.persistence.adapter;

import io.r2dbc.spi.Row;
import kh.edu.istad.platform.order.domain.dto.OrderDetailResult;
import kh.edu.istad.platform.order.domain.dto.OrderItemSummary;
import kh.edu.istad.platform.order.domain.entity.Order;
import kh.edu.istad.platform.order.domain.entity.OrderItem;
import kh.edu.istad.platform.order.domain.port.out.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.r2dbc.core.DatabaseClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class OrderRepositoryAdapter implements OrderRepository {

    private final DatabaseClient db;

    @Override
    @Transactional
    public Mono<OrderDetailResult> saveOrder(Order order, String customerUsername, String currency) {
        UUID orderId = order.getId().value();
        UUID trackingId = order.getTrackingId().value();
        UUID addressId = UUID.randomUUID();
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);

        Mono<Long> insertAddress = db.sql("""
                        INSERT INTO order_addresses (id, street, city, postal_code)
                        VALUES (:id, :street, :city, :postalCode)
                        """)
                .bind("id", addressId)
                .bind("street", order.getDeliveryAddress().street())
                .bind("city", order.getDeliveryAddress().city())
                .bind("postalCode", order.getDeliveryAddress().postalCode())
                .fetch()
                .rowsUpdated();

        Mono<Long> insertOrder = db.sql("""
                        INSERT INTO orders (id, business_id, customer_id, customer_username, order_status, price, currency, tracking_id, order_address_id, created_at)
                        VALUES (:id, :businessId, :customerId, :customerUsername, :status, :price, :currency, :trackingId, :addressId, :createdAt)
                        """)
                .bind("id", orderId)
                .bind("businessId", order.getBusinessId().value())
                .bind("customerId", order.getCustomerId().value())
                .bind("customerUsername", customerUsername)
                .bind("status", order.getOrderStatus().name())
                .bind("price", order.getPrice().getAmount())
                .bind("currency", currency)
                .bind("trackingId", trackingId)
                .bind("addressId", addressId)
                .bind("createdAt", now)
                .fetch()
                .rowsUpdated();

        List<OrderItem> items = order.getItems();
        Flux<Long> insertItems = Flux.range(0, items.size())
                .concatMap(idx -> {
                    OrderItem item = items.get(idx);
                    int itemId = item.getId() != null && item.getId().value() != null ? item.getId().value() : (idx + 1);
                    return db.sql("""
                                    INSERT INTO order_items (id, order_id, product_id, product_name, quantity, price, sub_total)
                                    VALUES (:id, :orderId, :productId, :productName, :quantity, :price, :subTotal)
                                    """)
                            .bind("id", itemId)
                            .bind("orderId", orderId)
                            .bind("productId", item.getProduct().getId().value())
                            .bind("productName", item.getProduct().getName() != null ? item.getProduct().getName() : "")
                            .bind("quantity", item.getQty())
                            .bind("price", item.getPrice().getAmount())
                            .bind("subTotal", item.getSubTotal().getAmount())
                            .fetch()
                            .rowsUpdated();
                });

        return insertAddress
                .then(insertOrder)
                .thenMany(insertItems)
                .then(findById(orderId));
    }

    @Override
    public Mono<OrderDetailResult> findById(UUID orderId) {
        Mono<OrderRow> headerMono = db.sql("""
                        SELECT o.id, o.tracking_id, o.customer_id, o.customer_username, o.price, o.currency, o.order_status,
                               o.payment_id, o.transaction_ref, o.created_at, o.paid_at,
                               a.street, a.city, a.postal_code
                        FROM orders o
                        LEFT JOIN order_addresses a ON a.id = o.order_address_id
                        WHERE o.id = :id
                        """)
                .bind("id", orderId)
                .map((row, _) -> mapOrderRow(row))
                .one();

        return headerMono.flatMap(this::attachItems);
    }

    @Override
    public Flux<OrderDetailResult> findByCustomerId(UUID customerId) {
        return db.sql("""
                        SELECT o.id, o.tracking_id, o.customer_id, o.customer_username, o.price, o.currency, o.order_status,
                               o.payment_id, o.transaction_ref, o.created_at, o.paid_at,
                               a.street, a.city, a.postal_code
                        FROM orders o
                        LEFT JOIN order_addresses a ON a.id = o.order_address_id
                        WHERE o.customer_id = :customerId
                        ORDER BY o.created_at DESC NULLS LAST
                        """)
                .bind("customerId", customerId)
                .map((row, _) -> mapOrderRow(row))
                .all()
                .concatMap(this::attachItems);
    }

    @Override
    @Transactional
    public Mono<OrderDetailResult> markPaid(UUID orderId, String paymentId, String transactionRef) {
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        DatabaseClient.GenericExecuteSpec spec = db.sql("""
                        UPDATE orders
                        SET order_status = 'PAID',
                            payment_id = :paymentId,
                            transaction_ref = :transactionRef,
                            paid_at = :paidAt
                        WHERE id = :id
                        """)
                .bind("id", orderId)
                .bind("paidAt", now);

        spec = paymentId != null ? spec.bind("paymentId", paymentId) : spec.bindNull("paymentId", String.class);
        spec = transactionRef != null ? spec.bind("transactionRef", transactionRef) : spec.bindNull("transactionRef", String.class);

        return spec.fetch()
                .rowsUpdated()
                .then(findById(orderId));
    }

    private Mono<OrderDetailResult> attachItems(OrderRow h) {
        return db.sql("""
                        SELECT product_id, product_name, quantity, price, sub_total
                        FROM order_items
                        WHERE order_id = :orderId
                        ORDER BY id ASC
                        """)
                .bind("orderId", h.id())
                .map((row, _) -> {
                    UUID pid = row.get("product_id", UUID.class);
                    String pname = row.get("product_name", String.class);
                    Integer qty = row.get("quantity", Integer.class);
                    BigDecimal price = row.get("price", BigDecimal.class);
                    BigDecimal subTotal = row.get("sub_total", BigDecimal.class);
                    return new OrderItemSummary(
                            pid != null ? pid.toString() : "",
                            pname != null && !pname.isBlank() ? pname : (pid != null ? pid.toString() : "Product"),
                            qty != null ? qty : 0,
                            price != null ? price : BigDecimal.ZERO,
                            subTotal != null ? subTotal : BigDecimal.ZERO
                    );
                })
                .all()
                .collectList()
                .map(items -> new OrderDetailResult(
                        h.id(),
                        h.trackingId(),
                        h.customerId(),
                        h.customerUsername(),
                        h.totalAmount(),
                        h.currency(),
                        h.status(),
                        h.street(),
                        h.city(),
                        h.postalCode(),
                        h.paymentId(),
                        h.transactionRef(),
                        h.createdAt(),
                        h.paidAt(),
                        items
                ));
    }

    private OrderRow mapOrderRow(Row row) {
        UUID id = row.get("id", UUID.class);
        UUID trackingId = row.get("tracking_id", UUID.class);
        UUID customerId = row.get("customer_id", UUID.class);
        String customerUsername = row.get("customer_username", String.class);
        if (customerUsername == null || customerUsername.isBlank()) {
            customerUsername = customerId != null ? customerId.toString() : "";
        }
        BigDecimal price = row.get("price", BigDecimal.class);
        String currency = row.get("currency", String.class);
        String status = row.get("order_status", String.class);
        return new OrderRow(
                id,
                trackingId,
                customerId,
                customerUsername,
                price != null ? price : BigDecimal.ZERO,
                currency != null && !currency.isBlank() ? currency : "USD",
                status != null ? status : "PENDING",
                row.get("street", String.class),
                row.get("city", String.class),
                row.get("postal_code", String.class),
                row.get("payment_id", String.class),
                row.get("transaction_ref", String.class),
                row.get("created_at", LocalDateTime.class),
                row.get("paid_at", LocalDateTime.class)
        );
    }

    private record OrderRow(
            UUID id,
            UUID trackingId,
            UUID customerId,
            String customerUsername,
            BigDecimal totalAmount,
            String currency,
            String status,
            String street,
            String city,
            String postalCode,
            String paymentId,
            String transactionRef,
            LocalDateTime createdAt,
            LocalDateTime paidAt
    ) {
    }
}
