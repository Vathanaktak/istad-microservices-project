package kh.edu.istad.platform.order.restapi.controller;

import jakarta.validation.Valid;
import kh.edu.istad.platform.order.domain.dto.*;
import kh.edu.istad.platform.order.domain.dto.client.QueryProductResult;
import kh.edu.istad.platform.order.domain.port.out.client.CustomerServiceClient;
import kh.edu.istad.platform.order.domain.port.out.client.ProductServiceClient;
import kh.edu.istad.platform.order.domain.usecase.InitiateOrderUseCase;
import kh.edu.istad.platform.order.restapi.config.ServicePropConfig;
import kh.edu.istad.platform.order.restapi.dto.GetOrderResponse;
import kh.edu.istad.platform.order.restapi.dto.OrderResponse;
import kh.edu.istad.platform.order.restapi.dto.PayOrderRequest;
import kh.edu.istad.platform.order.restapi.dto.PlaceOrderRequest;
import kh.edu.istad.platform.order.restapi.mapper.CustomerMapper;
import kh.edu.istad.platform.order.restapi.security.OrderJwtVerifier;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.context.config.annotation.RefreshScope;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = {"http://localhost:3001", "http://localhost:5173", "http://localhost:9095"})
@RequiredArgsConstructor
@RefreshScope
public class OrderController {

    private final InitiateOrderUseCase orderUseCase;
    private final CustomerServiceClient customerServiceClient;
    private final ProductServiceClient productServiceClient;
    private final CustomerMapper customerMapper;
    private final OrderJwtVerifier jwtVerifier;
    private final ServicePropConfig servicePropConfig;

    @Value("${global.version:1.0.0}")
    private String globalVersion;

    @Value("${order.internal-api-key:istad-internal-payment-key-2026}")
    private String internalApiKey;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Mono<OrderResponse> createOrder(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestBody PlaceOrderRequest request
    ) {
        OrderJwtVerifier.VerifiedPrincipal principal = jwtVerifier.verifyBearerHeader(authorization);
        PlaceOrderCommand command = new PlaceOrderCommand(
                principal.customerId(),
                principal.subject(),
                request.businessId(),
                request.currency(),
                request.street(),
                request.postalCode(),
                request.city(),
                request.items().stream()
                        .map(i -> new PlaceOrderItemCommand(i.productId(), i.resolvedQuantity()))
                        .toList()
        );
        return orderUseCase.placeOrder(command).map(OrderResponse::from);
    }

    @GetMapping
    public Flux<OrderResponse> listMyOrders(
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        OrderJwtVerifier.VerifiedPrincipal principal = jwtVerifier.verifyBearerHeader(authorization);
        return orderUseCase.listOrdersForCustomer(principal.customerId()).map(OrderResponse::from);
    }

    @GetMapping("/{id:[0-9a-fA-F\\-]{36}}")
    public Mono<OrderResponse> getOrderById(
            @PathVariable("id") UUID id,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        OrderJwtVerifier.VerifiedPrincipal principal = jwtVerifier.verifyBearerHeader(authorization);
        return orderUseCase.getOrderForCustomer(id, principal.customerId()).map(OrderResponse::from);
    }

    @PostMapping("/{id:[0-9a-fA-F\\-]{36}}/pay")
    public Mono<OrderResponse> payOrder(
            @PathVariable("id") UUID id,
            @RequestHeader(value = "X-Internal-Key", required = false) String providedKey,
            @RequestBody(required = false) PayOrderRequest request
    ) {
        if (providedKey == null || internalApiKey == null || internalApiKey.isBlank()
                || !MessageDigest.isEqual(
                        providedKey.getBytes(StandardCharsets.UTF_8),
                        internalApiKey.getBytes(StandardCharsets.UTF_8))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid X-Internal-Key");
        }
        PayOrderCommand command = new PayOrderCommand(
                id,
                request != null ? request.paymentId() : null,
                request != null ? request.transactionRef() : null,
                request != null ? request.amount() : null,
                request != null ? request.currency() : null
        );
        return orderUseCase.markOrderPaid(command).map(OrderResponse::from);
    }

    @GetMapping("/customer")
    public Flux<GetOrderResponse> getCustomer() {
        return customerServiceClient.getCustomerName()
                .map(customerMapper::toResponse);
    }

    @GetMapping("/customer/query")
    public Flux<QueryCustomerResult> queryCustomer() {
        return customerServiceClient.queryCustomers();
    }

    // gRPC call to product-service
    @GetMapping("/products/{id}")
    public Mono<QueryProductResult> getProductById(@PathVariable String id) {
        return productServiceClient.getProductById(id);
    }

    @GetMapping("/consul/config")
    public Mono<Map<String, Object>> getConsul() {
        Map<String, Object> value = new HashMap<>();
        value.put("globalVersion", globalVersion);
        value.put("message", servicePropConfig.getMessage());
        value.put("Env", servicePropConfig.getEnv());
        value.put("version", servicePropConfig.getVersion());
        value.put("baseUrl", servicePropConfig.getBaseUrl());
        return Mono.just(value);
    }
}
