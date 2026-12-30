package kh.edu.istad.platform.order.client.adapter.grpc;

import io.grpc.ManagedChannel;
import io.grpc.ManagedChannelBuilder;
import io.grpc.Status;
import io.grpc.StatusRuntimeException;
import jakarta.annotation.PreDestroy;
import kh.edu.istad.platform.order.client.interceptor.CorrelationIdClientInterceptor;
import kh.edu.istad.platform.order.domain.dto.client.QueryProductResult;
import kh.edu.istad.platform.order.domain.port.out.client.ProductServiceClient;
import kh.edu.istad.product.grpc.ProductGrpcServiceGrpc;
import kh.edu.istad.product.grpc.ProductRequest;
import kh.edu.istad.product.grpc.ProductResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.client.ServiceInstance;
import org.springframework.cloud.client.discovery.DiscoveryClient;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Component
@Slf4j
public class ProductGrpcClientAdapter implements ProductServiceClient {

    private final DiscoveryClient discoveryClient;
    private final CorrelationIdClientInterceptor correlationIdInterceptor;
    private final String productServiceName;

    private final Object channelLock = new Object();
    private volatile String activeTarget;
    private volatile ManagedChannel activeChannel;

    public ProductGrpcClientAdapter(
            DiscoveryClient discoveryClient,
            CorrelationIdClientInterceptor correlationIdInterceptor,
            @Value("${product.service-name:product-service}") String productServiceName
    ) {
        this.discoveryClient = discoveryClient;
        this.correlationIdInterceptor = correlationIdInterceptor;
        this.productServiceName = productServiceName;
    }

    @Override
    public Mono<QueryProductResult> getProductById(String productId) {
        return Mono.fromCallable(() -> {
                    ProductGrpcServiceGrpc.ProductGrpcServiceBlockingStub stub =
                            ProductGrpcServiceGrpc.newBlockingStub(resolveChannel());
                    ProductRequest request = ProductRequest.newBuilder()
                            .setProductId(productId)
                            .build();
                    ProductResponse response = stub.getProductById(request);
                    return new QueryProductResult(
                            response.getProductId(),
                            response.getName(),
                            response.getPrice(),
                            response.getQuantity()
                    );
                })
                .subscribeOn(Schedulers.boundedElastic())
                .onErrorMap(StatusRuntimeException.class, this::translateGrpcException);
    }

    private ManagedChannel resolveChannel() {
        List<ServiceInstance> instances = discoveryClient.getInstances(productServiceName);
        if (instances == null || instances.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "No '" + productServiceName + "' instance registered in Consul"
            );
        }
        ServiceInstance instance = instances.get(ThreadLocalRandom.current().nextInt(instances.size()));
        String host = instance.getHost();
        int grpcPort = 9096;
        if (instance.getMetadata() != null && instance.getMetadata().get("gRPC_port") != null) {
            try {
                grpcPort = Integer.parseInt(instance.getMetadata().get("gRPC_port"));
            } catch (NumberFormatException ignored) {
            }
        }
        String target = host + ":" + grpcPort;

        ManagedChannel current = activeChannel;
        if (current != null && !current.isShutdown() && target.equals(activeTarget)) {
            return current;
        }
        synchronized (channelLock) {
            if (activeChannel != null && !activeChannel.isShutdown() && target.equals(activeTarget)) {
                return activeChannel;
            }
            ManagedChannel previous = activeChannel;
            log.info("Resolved gRPC service '{}' via Consul -> {}", productServiceName, target);
            ManagedChannel next = ManagedChannelBuilder.forAddress(host, grpcPort)
                    .usePlaintext()
                    .intercept(correlationIdInterceptor)
                    .build();
            activeTarget = target;
            activeChannel = next;
            if (previous != null) {
                previous.shutdown();
            }
            return next;
        }
    }

    @PreDestroy
    public void shutdownChannel() {
        ManagedChannel ch = activeChannel;
        if (ch != null) {
            ch.shutdown();
        }
    }

    private Throwable translateGrpcException(StatusRuntimeException ex) {
        Status.Code code = ex.getStatus().getCode();
        String description = ex.getStatus().getDescription();
        log.warn("gRPC Call to '{}' failed with status [{}]: {}", productServiceName, code, description);

        return switch (code) {
            case NOT_FOUND ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            description != null ? description : "Product not found"
                    );
            case INVALID_ARGUMENT ->
                    new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            description != null ? description : "Invalid product argument"
                    );
            case UNAVAILABLE ->
                    new ResponseStatusException(
                            HttpStatus.SERVICE_UNAVAILABLE,
                            "Product service is currently unavailable"
                    );
            case DEADLINE_EXCEEDED ->
                    new ResponseStatusException(
                            HttpStatus.GATEWAY_TIMEOUT,
                            "Product service call timed out"
                    );
            default ->
                    new ResponseStatusException(
                            HttpStatus.INTERNAL_SERVER_ERROR,
                            "Internal gRPC communication error: " + description
                    );
        };
    }
}
