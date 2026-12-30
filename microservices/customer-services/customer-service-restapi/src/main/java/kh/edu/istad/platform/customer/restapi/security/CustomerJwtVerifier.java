package kh.edu.istad.platform.customer.restapi.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.client.ServiceInstance;
import org.springframework.cloud.client.discovery.DiscoveryClient;
import org.springframework.http.HttpRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.support.HttpRequestWrapper;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;

@Component
public class CustomerJwtVerifier {

    private final NimbusJwtDecoder jwtDecoder;

    public CustomerJwtVerifier(
            DiscoveryClient discoveryClient,
            @Value("${iam.jwks-url:http://iam-service/oauth2/jwks}") String jwksUrl,
            @Value("${iam.issuer:http://localhost:9000}") String issuer
    ) {
        RestTemplate restTemplate = new RestTemplate();
        restTemplate.getInterceptors().add((request, body, execution) -> {
            URI uri = request.getURI();
            String host = uri.getHost();
            if (host != null && !"localhost".equalsIgnoreCase(host) && !"127.0.0.1".equals(host)) {
                List<ServiceInstance> instances = discoveryClient.getInstances(host);
                if (instances == null || instances.isEmpty()) {
                    throw new IllegalStateException("No '" + host + "' instance registered in Consul");
                }
                ServiceInstance instance = instances.get(ThreadLocalRandom.current().nextInt(instances.size()));
                String rawPath = uri.getRawPath() != null ? uri.getRawPath() : "";
                String rawQuery = uri.getRawQuery() != null ? "?" + uri.getRawQuery() : "";
                URI resolved = URI.create(instance.getUri().toString() + rawPath + rawQuery);
                HttpRequest rewritten = new HttpRequestWrapper(request) {
                    @Override
                    public URI getURI() {
                        return resolved;
                    }
                };
                return execution.execute(rewritten, body);
            }
            return execution.execute(request, body);
        });

        NimbusJwtDecoder decoder = NimbusJwtDecoder.withJwkSetUri(jwksUrl)
                .restOperations(restTemplate)
                .build();
        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(
                JwtValidators.createDefaultWithIssuer(issuer)
        ));
        this.jwtDecoder = decoder;
    }

    public VerifiedCustomer verifyBearerHeader(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.regionMatches(true, 0, "Bearer ", 0, 7)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing bearer token");
        }
        String token = authorizationHeader.substring(7).trim();
        if (token.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing bearer token");
        }
        try {
            Jwt jwt = jwtDecoder.decode(token);
            String sub = jwt.getSubject();
            if (sub == null || sub.isBlank()) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token missing sub claim");
            }
            UUID customerId;
            try {
                customerId = UUID.fromString(sub);
            } catch (IllegalArgumentException ex) {
                customerId = UUID.nameUUIDFromBytes(sub.getBytes(StandardCharsets.UTF_8));
            }
            return new VerifiedCustomer(
                    customerId,
                    jwt.getClaimAsString("username"),
                    jwt.getClaimAsString("email"),
                    jwt.getClaimAsString("given_name"),
                    jwt.getClaimAsString("family_name")
            );
        } catch (BadJwtException ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid or expired token", ex);
        } catch (JwtException ex) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "iam-service is unreachable via Consul", ex);
        }
    }

    public record VerifiedCustomer(
            UUID customerId,
            String username,
            String email,
            String givenName,
            String familyName
    ) {
    }
}
