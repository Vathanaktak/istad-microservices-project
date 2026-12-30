package kh.edu.istad.platform.order.domain.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record OrderDetailResult(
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
        LocalDateTime paidAt,
        List<OrderItemSummary> items
) {
}
