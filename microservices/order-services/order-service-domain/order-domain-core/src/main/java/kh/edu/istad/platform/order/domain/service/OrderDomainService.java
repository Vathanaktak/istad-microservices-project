package kh.edu.istad.platform.order.domain.service;

import kh.edu.istad.platform.order.domain.entity.Order;
import kh.edu.istad.platform.order.domain.event.OrderCreatedEvent;
import kh.edu.istad.platform.order.domain.event.OrderPaidEvent;

public interface OrderDomainService {
    OrderCreatedEvent validateAndInitiateOrder(Order order);
    OrderPaidEvent payOrder(Order order);
}
