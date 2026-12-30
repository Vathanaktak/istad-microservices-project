package kh.edu.istad.platform.order.restapi.dto;

import kh.edu.istad.platform.order.domain.dto.OrderDetailResult;
import kh.edu.istad.platform.order.domain.dto.OrderItemSummary;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record OrderResponse(
        String id,
        UUID trackingId,
        String customerUsername,
        BigDecimal totalAmount,
        String currency,
        String status,
        String orderStatus,
        String street,
        String city,
        String postalCode,
        String paymentId,
        String transactionRef,
        LocalDateTime createdAt,
        LocalDateTime paidAt,
        List<OrderItemSummary> items
) {
    public static OrderResponse from(OrderDetailResult r) {
        return new OrderResponse(
                r.id().toString(),
                r.trackingId(),
                r.customerUsername(),
                r.totalAmount(),
                r.currency(),
                r.status(),
                r.status(),
                r.street(),
                r.city(),
                r.postalCode(),
                r.paymentId(),
                r.transactionRef(),
                r.createdAt(),
                r.paidAt(),
                r.items()
        );
    }
}
