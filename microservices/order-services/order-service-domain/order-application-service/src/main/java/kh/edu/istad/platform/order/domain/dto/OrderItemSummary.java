package kh.edu.istad.platform.order.domain.dto;

import java.math.BigDecimal;

public record OrderItemSummary(
        String productId,
        String productName,
        int quantity,
        BigDecimal price,
        BigDecimal subTotal
) {
}
