# Service Registry, Discovery & Inter-Service Communication in Order-Service

This document explains how **Service Registry**, **Service Discovery**, and **Inter-Service Communication** are architected and implemented in `microservices/order-services`.

---

## 📑 Table of Contents
1. [High-Level Architecture](#1-high-level-architecture)
2. [Service Registry (Consul Server)](#2-service-registry-consul-server)
3. [Service Registration in Order-Service](#3-service-registration-in-order-service)
4. [Service Discovery & Client-Side Load Balancing](#4-service-discovery--client-side-load-balancing)
5. [Inter-Service Communication (Ports & Adapters)](#5-inter-service-communication-ports--adapters)
6. [Summary Checklist & Code References](#6-summary-checklist--code-references)
7. [Troubleshooting & Verification](#7-troubleshooting--verification)

---

## 1. High-Level Architecture

In this microservices architecture:
- **Consul** acts as the central service registry and health-checking service.
- **Microservices (`order-service`, `customer-service`)** register themselves on startup and report heartbeats.
- **Inter-service HTTP calls** resolve logical service names (e.g. `http://customer-service`) through Consul and Spring Cloud LoadBalancer instead of hardcoded IP addresses.

```mermaid
sequenceDiagram
    autonumber
    participant Consul as HashiCorp Consul (Port 8500)
    participant CustomerService as customer-service (Port 9091)
    participant OrderService as order-service
    participant OrderClient as CustomerServiceClientAdapter
    participant WebClient as @LoadBalanced WebClient / HTTP Interface

    Note over Consul,CustomerService: 1. Service Registration & Health Checks
    CustomerService->>Consul: Register (Service: "customer-service", IP, Port)
    OrderService->>Consul: Register (Service: "order-service", IP, Port)
    Consul->>CustomerService: Periodic Health Check (/actuator/health)
    Consul->>OrderService: Periodic Health Check (/actuator/health)

    Note over OrderService,CustomerService: 2. Inter-Service Communication Flow
    OrderService->>OrderClient: getCustomerName()
    OrderClient->>WebClient: Request to http://customer-service/api/customers
    WebClient->>Consul: Resolve "customer-service"
    Consul-->>WebClient: Returns healthy instance: host.docker.internal:9091
    WebClient->>CustomerService: HTTP GET http://host.docker.internal:9091/api/customers
    CustomerService-->>WebClient: 200 OK (Customer JSON)
    WebClient-->>OrderService: Reactive Flux<GetCustomerResult>
```

---

## 2. Service Registry (Consul Server)

The registry runs as a Docker container using the official HashiCorp Consul image.

- **Config File:** `deployment/consul/docker-compose.yaml`
- **Port:** `8500` (Web UI & HTTP API)
- **UI Access:** [http://localhost:8500](http://localhost:8500)

```yaml
services:
  consul-server:
    image: hashicorp/consul:1.21.3
    container_name: consul-server
    restart: always
    networks:
      - ite-net
    ports:
      - "8500:8500"
    command: "agent -server -ui -client=0.0.0.0 -data-dir='/consul/data' -node=consul-server -bootstrap-expect=1"
```

---

## 3. Service Registration in Order-Service

When `order-service` boots up, it automatically registers its metadata and health check endpoint with Consul.

### Required Dependencies
In `microservices/order-services/order-service-main/build.gradle`:
```groovy
implementation libs.spring.cloud.starter.consul.discovery
implementation libs.spring.boot.starter.actuator
```

### Configuration
In `microservices/order-services/order-service-main/src/main/resources/application.yaml`:
```yaml
spring:
  application:
    name: order-service
  cloud:
    consul:
      discovery:
        service-name: order-service
        instance-id: ${spring.application.name}-${random.value}
        prefer-ip-address: true
        health-check-url: http://host.docker.internal:${server.port}/actuator/health
```

### Key Parameters:
| Setting | Purpose |
| :--- | :--- |
| `service-name` | The logical name identifying the service in Consul (`order-service`). |
| `instance-id` | A unique identifier for this instance (appends a random value to prevent conflicts when horizontally scaling). |
| `prefer-ip-address` | Registers the container/host IP rather than hostname. |
| `health-check-url` | Endpoint pinged by Consul. If the service dies or `/actuator/health` returns non-200, Consul stops routing traffic to it. |

---

## 4. Service Discovery & Client-Side Load Balancing

### Why Service Discovery?
Without service discovery, `order-service` would need to hardcode `http://localhost:9091` or `http://192.168.1.50:9091`. If `customer-service` moves, restarts with another port, or scales up to 3 instances, the hardcoded URLs break.

With Service Discovery:
1. `order-service` sends requests to the virtual address `http://customer-service`.
2. Spring Cloud LoadBalancer queries Consul for instances registered under the name `customer-service`.
3. LoadBalancer picks one healthy instance and substitutes the URL before dispatching the HTTP packet.

### Dependencies
In `microservices/order-services/order-service-client/build.gradle`:
```groovy
implementation libs.spring.boot.starter.webclient
implementation libs.spring.cloud.starter.loadbalancer
```

---

## 5. Inter-Service Communication (Ports & Adapters)

The project organizes inter-service communication following **Hexagonal Architecture** (Ports and Adapters) across separate modules:

```
order-services/
├── order-service-domain/       # Core business logic & Ports (interfaces)
│   └── order-application-service/
│       └── port/out/client/CustomerServiceClient.java   <-- OUTBOUND PORT
├── order-service-client/       # Outbound Adapter implementation
│   ├── config/WebClientConfig.java                      <-- @LoadBalanced Bean
│   ├── config/ClientConfig.java                         <-- HTTP Service Config
│   ├── httpClient/CustomerHttpClient.java               <-- Declarative HTTP Interface
│   └── adapter/CustomerServiceClientAdapter.java        <-- ADAPTER (Implements Port)
└── order-service-restapi/      # Inbound Controller
    └── controller/OrderController.java                  <-- Calls Domain Port
```

### Step 1: LoadBalanced WebClient Bean
In `microservices/order-services/order-service-client/.../config/WebClientConfig.java`:
```java
@Configuration
public class WebClientConfig {

    @Bean
    @LoadBalanced
    public WebClient.Builder webClient() {
        return WebClient.builder();
    }
}
```
> **Notice:** The `@LoadBalanced` annotation wires Spring Cloud LoadBalancer into `WebClient.Builder`.

---

### Step 2: Declarative HTTP Interface (Spring 6 `@HttpExchange`)
In `microservices/order-services/order-service-client/.../httpClient/CustomerHttpClient.java`:
```java
@HttpExchange("api/customers")
public interface CustomerHttpClient {

    @GetExchange
    Flux<QueryCustomerResult> getCustomerName();

    @GetExchange("/{customerId}")
    Mono<QueryCustomerResult> getCustomerById(@PathVariable String customerId);

    @PostExchange
    Mono<Void> createCustomer(@RequestBody QueryCustomerResult request);
}
```

---

### Step 3: Domain Port (Outbound Contract)
In `microservices/order-services/order-service-domain/.../port/out/client/CustomerServiceClient.java`:
```java
public interface CustomerServiceClient {
    Flux<GetCustomerResult> getCustomerName();
    Flux<QueryCustomerResult> queryCustomers();
}
```

---

### Step 4: Client Adapter Implementation
In `microservices/order-services/order-service-client/.../adapter/CustomerServiceClientAdapter.java`:
```java
@Component
@RequiredArgsConstructor
public class CustomerServiceClientAdapter implements CustomerServiceClient {

    private final WebClient.Builder webClientConfig;
    private final CustomerHttpClient customerHttpClient;

    @Override
    public Flux<GetCustomerResult> getCustomerName() {
        WebClient client = webClientConfig
                .baseUrl("http://customer-service") // <-- Resolves via Consul
                .build();

        return client.get()
                .uri("/api/customers")
                .retrieve()
                .bodyToFlux(getCustomer.class)
                .map(cus -> new GetCustomerResult(
                        cus.customerId(), cus.username(), cus.familyName(),
                        cus.givenName(), cus.email(), cus.phoneNumber()
                ));
    }

    @Override
    public Flux<QueryCustomerResult> queryCustomers() {
        return customerHttpClient.getCustomerName();
    }
}
```

---

### Step 5: Web API Controller
In `microservices/order-services/order-service-restapi/.../controller/OrderController.java`:
```java
@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final CustomerServiceClient customerServiceClient;
    private final CustomerMapper customerMapper;

    @GetMapping("/customer")
    public Flux<GetOrderResponse> getCustomer() {
        return customerServiceClient.getCustomerName()
                .map(customerMapper::toResponse);
    }
}
```

---

## 6. Summary Checklist & Code References

| Layer | Responsibility | File Path |
| :--- | :--- | :--- |
| **Registry Server** | Service Registry & UI | `deployment/consul/docker-compose.yaml` |
| **Service Registration** | Registers `order-service` & health check | `microservices/order-services/order-service-main/src/main/resources/application.yaml` |
| **Load Balancer** | Registers `@LoadBalanced WebClient.Builder` | `microservices/order-services/order-service-client/src/main/java/kh/edu/istad/platform/order/client/config/WebClientConfig.java` |
| **HTTP Exchange** | Declarative HTTP Client interface | `microservices/order-services/order-service-client/src/main/java/kh/edu/istad/platform/order/client/httpClient/CustomerHttpClient.java` |
| **Domain Port** | Clean architectural boundary | `microservices/order-services/order-service-domain/order-application-service/src/main/java/kh/edu/istad/platform/order/domain/port/out/client/CustomerServiceClient.java` |
| **Outbound Adapter** | Implementation making remote network calls | `microservices/order-services/order-service-client/src/main/java/kh/edu/istad/platform/order/client/adapter/CustomerServiceClientAdapter.java` |
| **Inbound REST Controller** | Exposes endpoint to API clients | `microservices/order-services/order-service-restapi/src/main/java/kh/edu/istad/platform/order/restapi/controller/OrderController.java` |

---

## 7. Troubleshooting & Verification

### 1. Verify Consul is running
Open your browser or run:
```bash
curl http://localhost:8500/v1/catalog/services
```
Expected output:
```json
{"consul":[],"customer-service":[],"order-service":[]}
```

### 2. Verify Instance Health
Check Consul UI at [http://localhost:8500](http://localhost:8500):
- Ensure both `order-service` and `customer-service` have green checkmarks (Passing).
- If health check is failing, check if `/actuator/health` is reachable from the Consul container using `http://host.docker.internal:<PORT>/actuator/health`.

### 3. Test Inter-Service Request
Send an HTTP GET request to `order-service`:
```bash
curl http://localhost:<ORDER_SERVICE_PORT>/api/orders/customer
```
If successful, `order-service` will resolve `customer-service` via Consul, retrieve the customers, and return them.
