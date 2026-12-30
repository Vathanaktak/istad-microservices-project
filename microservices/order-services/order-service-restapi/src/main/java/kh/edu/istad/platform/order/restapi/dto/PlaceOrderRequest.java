package kh.edu.istad.platform.order.restapi.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;
import java.util.UUID;

public record PlaceOrderRequest(
        UUID businessId,
        String currency,
        String street,
        String postalCode,
        String city,
        @NotEmpty(message = "items must not be empty")
        @Valid
        List<Item> items
) {
    public record Item(
            @NotBlank(message = "productId is required")
            String productId,
            @JsonAlias({"qty"})
            Integer quantity
    ) {
        public int resolvedQuantity() {
            return quantity != null && quantity > 0 ? quantity : 1;
        }
    }
}
