package kh.edu.istad.platform.order.domain.dto;

import java.util.List;
import java.util.UUID;

public record PlaceOrderCommand(
        UUID customerId,
        String customerUsername,
        UUID businessId,
        String currency,
        String street,
        String postalCode,
        String city,
        List<PlaceOrderItemCommand> items
) {
}
