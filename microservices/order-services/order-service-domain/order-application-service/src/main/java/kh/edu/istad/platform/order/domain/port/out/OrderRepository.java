package kh.edu.istad.platform.order.domain.port.out;

import kh.edu.istad.platform.order.domain.dto.OrderDetailResult;
import kh.edu.istad.platform.order.domain.entity.Order;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.UUID;

public interface OrderRepository {
    Mono<OrderDetailResult> saveOrder(Order order, String customerUsername, String currency);
    Mono<OrderDetailResult> findById(UUID orderId);
    Flux<OrderDetailResult> findByCustomerId(UUID customerId);
    Mono<OrderDetailResult> markPaid(UUID orderId, String paymentId, String transactionRef);
}
