# Eureka Server Fixes & Customer-Service Registration Guide

This document describes all issues diagnosed, fixes applied, configurations added, and commands used to run **Netflix Eureka Server** (`istad-common/eureka`) and register **`customer-service`** (`microservices/customer-services`) with it.

---

## Table of Contents
1. [Architecture Overview](#1-architecture-overview)
2. [Part 1: Fixing & Running Eureka Server (`istad-common/eureka`)](#2-part-1-fixing--running-eureka-server-istad-commoneureka)
3. [Part 2: Registering `customer-service` with Eureka](#3-part-2-registering-customer-service-with-eureka)
4. [Part 3: Composite Build & Repository Ordering Fixes](#4-part-3-composite-build--repository-ordering-fixes)
5. [Part 4: Commands & Verification Summary](#5-part-4-commands--verification-summary)

---

## 1. Architecture Overview

```mermaid
sequenceDiagram
    autonumber
    participant Eureka as Eureka Server (Port 8761)
    participant Customer as customer-service (Port 9091)
    participant Mongo as MongoDB (Port 2026)

    Note over Eureka: Standalone Registry Mode<br/>register-with-eureka: false<br/>fetch-registry: false
    Customer->>Mongo: Connect to db_customer & initialize segments
    Customer->>Eureka: POST /eureka/apps/CUSTOMER-SERVICE (Register instance customer-service:9091)
    Eureka-->>Customer: 204 No Content (Registered as UP)
    loop Every 30 seconds
        Customer->>Eureka: PUT /eureka/apps/CUSTOMER-SERVICE/customer-service:9091 (Heartbeat)
        Eureka-->>Customer: 200 OK
    end
```

---

## 2. Part 1: Fixing & Running Eureka Server (`istad-common/eureka`)

### Issue 1.1: Missing Spring Cloud BOM & Spring Boot 4 Web Starter in `build.gradle`
- **File:** [istad-common/eureka/build.gradle](file:///D:/ISTAD/microservices/istad-ite-project/istad-common/eureka/build.gradle)
- **Problem:**
  1. The build used `id 'spring-boot-common-conventions'`, which only imports `spring-boot-dependencies:4.1.1` and does **not** import `spring-cloud-dependencies:2025.1.4`. As a result, `org.springframework.cloud:spring-cloud-starter-netflix-eureka-server` had no managed version.
  2. It referenced `spring-boot-starter-web` instead of the Spring Boot 4.1.1 `spring-boot-starter-webmvc` starter (`libs.spring.boot.starter.webmvc`) used across the project.
- **Fix:**
  - Switched the convention plugin to `id 'spring-cloud-common-conventions'` (which applies `spring-boot-common-conventions` and imports the Spring Cloud `2025.1.4` BOM).
  - Updated dependencies to use `libs.spring.boot.starter.webmvc` and version-catalog JUnit entries.

```groovy
plugins {
    id 'spring-cloud-common-conventions'
}

dependencies {
    implementation libs.spring.boot.starter.webmvc
    implementation 'org.springframework.cloud:spring-cloud-starter-netflix-eureka-server'

    testImplementation platform(libs.junit.bom)
    testImplementation libs.junit.jupiter
    testRuntimeOnly libs.junit.platform.launcher
}
```

---

### Issue 1.2: Missing `@EnableEurekaServer` Import & Main Method Signature in `EurekaServer.java`
- **File:** [istad-common/eureka/src/main/java/kh/edu/istad/platform/EurekaServer.java](file:///D:/ISTAD/microservices/istad-ite-project/istad-common/eureka/src/main/java/kh/edu/istad/platform/EurekaServer.java)
- **Problem:**
  1. `@EnableEurekaServer` was missing its import statement (`org.springframework.cloud.netflix.eureka.server.EnableEurekaServer`), causing a compilation failure.
  2. `static void main()` had no `String[] args` parameter, preventing Spring Boot's `resolveMainClassName` task from detecting the application entry point reliably.
- **Fix:**

```java
package kh.edu.istad.platform;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.netflix.eureka.server.EnableEurekaServer;

@SpringBootApplication
@EnableEurekaServer
public class EurekaServer {
    public static void main(String[] args) {
        SpringApplication.run(EurekaServer.class, args);
    }
}
```

---

### Issue 1.3: Incomplete Eureka Server Configuration in `application.yaml`
- **File:** [istad-common/eureka/src/main/resources/application.yaml](file:///D:/ISTAD/microservices/istad-ite-project/istad-common/eureka/src/main/resources/application.yaml)
- **Problem:** Missing `spring.application.name`, `eureka.instance.hostname`, and `eureka.client.service-url.defaultZone`.
- **Fix:**

```yaml
server:
  port: 8761

spring:
  application:
    name: eureka-server

eureka:
  instance:
    hostname: localhost
  client:
    register-with-eureka: false
    fetch-registry: false
    service-url:
      defaultZone: http://${eureka.instance.hostname}:${server.port}/eureka/
```

---

## 3. Part 2: Registering `customer-service` with Eureka

### Step 2.1: Add Eureka Client to Version Catalog
- **File:** [gradle/libs.versions.toml](file:///D:/ISTAD/microservices/istad-ite-project/gradle/libs.versions.toml)
- **Change:** Added `spring-cloud-starter-netflix-eureka-client` under `# Spring Cloud`:

```toml
spring-cloud-starter-netflix-eureka-client = {module = "org.springframework.cloud:spring-cloud-starter-netflix-eureka-client"}
```

---

### Step 2.2: Update `customer-service-main` Dependencies
- **File:** [microservices/customer-services/customer-service-main/build.gradle](file:///D:/ISTAD/microservices/istad-ite-project/microservices/customer-services/customer-service-main/build.gradle)
- **Change:** Added `libs.spring.cloud.starter.netflix.eureka.client` and commented out `libs.spring.cloud.starter.consul.discovery`.
- **Why comment out Consul Discovery?** Having both Consul Discovery and Eureka Client active on the classpath causes Spring Cloud Commons `AutoServiceRegistration` to fail at startup due to multiple `ServiceRegistry` / `Registration` beans.

```groovy
    implementation libs.spring.boot.starter.webmvc

//    implementation libs.spring.cloud.starter.consul.discovery
    implementation libs.spring.cloud.starter.netflix.eureka.client
    implementation libs.spring.boot.starter.actuator
```

---

### Step 2.3: Configure Eureka Client in `customer-service` `application.yaml`
- **File:** [microservices/customer-services/customer-service-main/src/main/resources/application.yaml](file:///D:/ISTAD/microservices/istad-ite-project/microservices/customer-services/customer-service-main/src/main/resources/application.yaml)
- **Change:** Commented out `spring.cloud.consul` and added `eureka` client & instance settings pointing to `http://localhost:8761/eureka/`:

```yaml
eureka:
  instance:
    prefer-ip-address: true
    instance-id: ${spring.application.name}:${server.port}
  client:
    register-with-eureka: true
    fetch-registry: true
    service-url:
      defaultZone: http://localhost:8761/eureka/
```

---

## 4. Part 3: Composite Build & Repository Ordering Fixes

While building `customer-service` locally, the Sonatype Nexus container (`http://localhost:28081`) was stopped, which caused two build errors:
1. `kh.edu.istad:istad-platform-bom:1.0.0` and `kh.edu.istad:istad-common-swagger` could not be downloaded from Nexus.
2. Because `NexusPublic` (`http://localhost:28081`) was listed **before** `mavenCentral()`, Gradle aborted dependency resolution on `Connection refused` instead of falling back to Maven Central for `spring-cloud-starter-netflix-eureka-client`.

### Fixes Applied:
1. **[settings.gradle](file:///D:/ISTAD/microservices/istad-ite-project/settings.gradle)**: Uncommented `includeBuild 'istad-common'` for local monorepo composite development so `kh.edu.istad:*` modules resolve directly from local source when Nexus is offline.
2. **[microservices/customer-services/settings.gradle](file:///D:/ISTAD/microservices/istad-ite-project/microservices/customer-services/settings.gradle)** & **[build-logic/src/main/groovy/java-common-conventions.gradle](file:///D:/ISTAD/microservices/istad-ite-project/build-logic/src/main/groovy/java-common-conventions.gradle)**: Placed `mavenCentral()` ahead of `NexusPublic` so public dependencies resolve reliably from Maven Central even when Nexus (`localhost:28081`) is stopped, while still allowing `kh.edu.istad:*` resolution from Nexus when running standalone.
3. **Composite Build Execution**: Built and ran `customer-service` from the `microservices` composite root (where `includeBuild 'customer-services'` substitutes internal `kh.edu.istad:customer-*` module coordinates automatically).

---

## 5. Part 4: Commands & Verification Summary

### Start Eureka Server
```powershell
.\istad-common\gradlew.bat -p istad-common :eureka:bootRun --no-daemon
```

### Start `customer-service`
```powershell
.\microservices\gradlew.bat -p microservices --include-build D:\ISTAD\microservices\istad-ite-project\istad-common :customer-service:customer-service-main:bootRun --no-daemon
```

### Verified Endpoints

| Service / Check | URL | Verified Result |
| :--- | :--- | :--- |
| **Eureka Dashboard** | `http://localhost:8761` | Running on port `8761`, lists `CUSTOMER-SERVICE` |
| **Eureka Health** | `http://localhost:8761/actuator/health` | `{"groups":["liveness","readiness"],"status":"UP"}` |
| **Registered Instance API** | `http://localhost:8761/eureka/apps/CUSTOMER-SERVICE` | `instanceId: "customer-service:9091"`, `status: "UP"` |
| **Customer Service** | `http://localhost:9091/swagger-ui.html` | Running on port `9091`, connected to MongoDB (`localhost:2026`) |
