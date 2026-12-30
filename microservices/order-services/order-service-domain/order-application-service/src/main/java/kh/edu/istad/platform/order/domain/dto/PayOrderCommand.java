package kh.edu.istad.platform.order.domain.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record PayOrderCommand(
        UUID orderId,
        String paymentId,
        String transactionRef,
        BigDecimal amount,
        String currency
) {
}
