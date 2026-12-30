package kh.edu.istad.platform.order.domain.usecase;

import kh.edu.istad.platform.order.domain.dto.OrderDetailResult;
import kh.edu.istad.platform.order.domain.dto.PayOrderCommand;
import kh.edu.istad.platform.order.domain.dto.PlaceOrderCommand;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.UUID;

public interface InitiateOrderUseCase {
    Mono<OrderDetailResult> placeOrder(PlaceOrderCommand command);
    Mono<OrderDetailResult> getOrderForCustomer(UUID orderId, UUID customerId);
    Flux<OrderDetailResult> listOrdersForCustomer(UUID customerId);
    Mono<OrderDetailResult> markOrderPaid(PayOrderCommand command);
}
