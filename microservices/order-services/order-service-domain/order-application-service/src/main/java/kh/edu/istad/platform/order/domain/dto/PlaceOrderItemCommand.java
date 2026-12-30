package kh.edu.istad.platform.order.domain.dto;

public record PlaceOrderItemCommand(
        String productId,
        int quantity
) {
}
