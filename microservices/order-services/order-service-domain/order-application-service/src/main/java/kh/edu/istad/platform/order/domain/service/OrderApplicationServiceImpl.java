package kh.edu.istad.platform.order.domain.service;

import kh.edu.istad.common.valueobject.BusinessId;
import kh.edu.istad.common.valueobject.CustomerId;
import kh.edu.istad.common.valueobject.Money;
import kh.edu.istad.common.valueobject.ProductId;
import kh.edu.istad.platform.order.domain.dto.*;
import kh.edu.istad.platform.order.domain.entity.Order;
import kh.edu.istad.platform.order.domain.entity.OrderItem;
import kh.edu.istad.platform.order.domain.entity.Product;
import kh.edu.istad.platform.order.domain.event.OrderCreatedEvent;
import kh.edu.istad.platform.order.domain.exception.OrderDomainException;
import kh.edu.istad.platform.order.domain.port.out.OrderRepository;
import kh.edu.istad.platform.order.domain.port.out.client.ProductServiceClient;
import kh.edu.istad.platform.order.domain.usecase.InitiateOrderUseCase;
import kh.edu.istad.platform.order.domain.valueobject.OrderItemId;
import kh.edu.istad.platform.order.domain.valueobject.StreetAddress;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;

@Service
@Slf4j
@RequiredArgsConstructor
public class OrderApplicationServiceImpl implements InitiateOrderUseCase {

    private static final UUID DEFAULT_BUSINESS_ID = UUID.fromString("885d1eb4-e7cc-4164-be2b-6f73ef0d8af7");

    private final OrderDomainService orderDomainService;
    private final OrderRepository orderRepository;
    private final ProductServiceClient productServiceClient;

    @Override
    public Mono<OrderDetailResult> placeOrder(PlaceOrderCommand command) {
        if (command.items() == null || command.items().isEmpty()) {
            return Mono.error(new OrderDomainException("Order must contain at least one item"));
        }
        String currency = (command.currency() == null || command.currency().isBlank())
                ? "USD"
                : command.currency().trim().toUpperCase();
        if (!"USD".equals(currency) && !"KHR".equals(currency)) {
            return Mono.error(new OrderDomainException("Unsupported order currency: " + currency));
        }

        return Flux.fromIterable(command.items())
                .concatMap(itemCmd -> {
                    if (itemCmd.quantity() <= 0) {
                        return Mono.error(new OrderDomainException("Item quantity must be at least 1"));
                    }
                    UUID productUuid;
                    try {
                        productUuid = UUID.fromString(itemCmd.productId());
                    } catch (IllegalArgumentException ex) {
                        return Mono.error(new OrderDomainException("Invalid productId UUID: " + itemCmd.productId()));
                    }
                    return productServiceClient.getProductById(itemCmd.productId())
                            .map(prod -> {
                                BigDecimal unitPrice = BigDecimal.valueOf(prod.price())
                                        .setScale("KHR".equals(currency) ? 0 : 2, RoundingMode.HALF_UP);
                                Money price = new Money(unitPrice);
                                Money subTotal = new Money(unitPrice.multiply(BigDecimal.valueOf(itemCmd.quantity()))
                                        .setScale(2, RoundingMode.HALF_EVEN));
                                Product domainProduct = Product.Builder.builder()
                                        .id(new ProductId(productUuid))
                                        .name(prod.name())
                                        .price(price)
                                        .build();
                                return OrderItem.Builder.builder()
                                        .product(domainProduct)
                                        .qty(itemCmd.quantity())
                                        .price(price)
                                        .subTotal(subTotal)
                                        .build();
                            });
                })
                .collectList()
                .flatMap(rawItems -> {
                    List<OrderItem> numberedItems = new ArrayList<>(rawItems.size());
                    Money total = Money.ZERO;
                    for (int i = 0; i < rawItems.size(); i++) {
                        OrderItem raw = rawItems.get(i);
                        numberedItems.add(OrderItem.Builder.builder()
                                .id(new OrderItemId(i + 1))
                                .product(raw.getProduct())
                                .qty(raw.getQty())
                                .price(raw.getPrice())
                                .subTotal(raw.getSubTotal())
                                .build());
                        total = total.add(raw.getSubTotal());
                    }

                    UUID bizId = command.businessId() != null ? command.businessId() : DEFAULT_BUSINESS_ID;
                    StreetAddress address = new StreetAddress(
                            command.street() != null && !command.street().isBlank() ? command.street() : "St 562, Toul Kork",
                            command.postalCode() != null && !command.postalCode().isBlank() ? command.postalCode() : "12151",
                            command.city() != null && !command.city().isBlank() ? command.city() : "Phnom Penh"
                    );

                    Order order = Order.Builder.builder()
                            .customerId(new CustomerId(command.customerId()))
                            .businessId(new BusinessId(bizId))
                            .deliveryAddress(address)
                            .price(total)
                            .items(numberedItems)
                            .build();

                    OrderCreatedEvent event = orderDomainService.validateAndInitiateOrder(order);
                    String customerUsername = (command.customerUsername() != null && !command.customerUsername().isBlank())
                            ? command.customerUsername()
                            : command.customerId().toString();

                    return orderRepository.saveOrder(event.order(), customerUsername, currency)
                            .doOnSuccess(saved -> log.info("Order created: id={}, trackingId={}, total={} {}",
                                    saved.id(), saved.trackingId(), saved.totalAmount(), saved.currency()));
                });
    }

    @Override
    public Mono<OrderDetailResult> getOrderForCustomer(UUID orderId, UUID customerId) {
        return orderRepository.findById(orderId)
                .switchIfEmpty(Mono.error(new NoSuchElementException("Order not found")))
                .flatMap(order -> {
                    boolean matchesId = order.customerId() != null && order.customerId().equals(customerId);
                    boolean matchesSub = customerId.toString().equalsIgnoreCase(order.customerUsername());
                    if (!matchesId && !matchesSub) {
                        return Mono.error(new NoSuchElementException("Order not found"));
                    }
                    return Mono.just(order);
                });
    }

    @Override
    public Flux<OrderDetailResult> listOrdersForCustomer(UUID customerId) {
        return orderRepository.findByCustomerId(customerId);
    }

    @Override
    public Mono<OrderDetailResult> markOrderPaid(PayOrderCommand command) {
        return orderRepository.findById(command.orderId())
                .switchIfEmpty(Mono.error(new NoSuchElementException("Order not found")))
                .flatMap(existing -> {
                    if ("PAID".equalsIgnoreCase(existing.status()) || "APPROVED".equalsIgnoreCase(existing.status())) {
                        return Mono.just(existing);
                    }
                    if (!"PENDING".equalsIgnoreCase(existing.status())) {
                        return Mono.error(new IllegalStateException(
                                "Order is " + existing.status() + " and cannot be marked PAID"));
                    }
                    if (command.amount() != null && existing.totalAmount() != null
                            && command.amount().compareTo(existing.totalAmount()) != 0) {
                        return Mono.error(new OrderDomainException(
                                "Paid amount " + command.amount() + " does not match order total " + existing.totalAmount()));
                    }
                    if (command.currency() != null && existing.currency() != null
                            && !command.currency().trim().equalsIgnoreCase(existing.currency())) {
                        return Mono.error(new OrderDomainException(
                                "Paid currency " + command.currency() + " does not match order currency " + existing.currency()));
                    }
                    return orderRepository.markPaid(command.orderId(), command.paymentId(), command.transactionRef())
                            .doOnSuccess(paid -> log.info("Order marked PAID: id={}, paymentId={}, ref={}",
                                    paid.id(), command.paymentId(), command.transactionRef()));
                });
    }
}
