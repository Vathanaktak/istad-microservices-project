package kh.edu.istad.platform.order.restapi.dto;

import java.math.BigDecimal;

public record PayOrderRequest(
        String paymentId,
        String transactionRef,
        BigDecimal amount,
        String currency
) {
}
