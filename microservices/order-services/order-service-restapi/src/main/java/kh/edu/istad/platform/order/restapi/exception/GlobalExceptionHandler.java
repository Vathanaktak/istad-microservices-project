package kh.edu.istad.platform.order.restapi.exception;

import kh.edu.istad.platform.order.client.exception.DownStreamServiceException;
import kh.edu.istad.platform.order.domain.exception.OrderDomainException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.NoSuchElementException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleResponseStatus(ResponseStatusException ex) {
        int code = ex.getStatusCode().value();
        String detail = ex.getReason() != null ? ex.getReason() : ex.getMessage();
        HttpHeaders headers = new HttpHeaders();
        if (code == HttpStatus.UNAUTHORIZED.value()) {
            headers.set(HttpHeaders.WWW_AUTHENTICATE, "Bearer");
        }
        return ResponseEntity.status(ex.getStatusCode())
                .headers(headers)
                .body(Map.of("status", code, "detail", detail, "message", detail));
    }

    @ExceptionHandler(NoSuchElementException.class)
    public ResponseEntity<Map<String, Object>> handleNotFound(NoSuchElementException ex) {
        String detail = ex.getMessage() != null ? ex.getMessage() : "Not found";
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("status", 404, "detail", detail, "message", detail));
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<Map<String, Object>> handleConflict(IllegalStateException ex) {
        String detail = ex.getMessage() != null ? ex.getMessage() : "Conflict";
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("status", 409, "detail", detail, "message", detail));
    }

    @ExceptionHandler(OrderDomainException.class)
    public ResponseEntity<Map<String, Object>> handleDomain(OrderDomainException ex) {
        String detail = ex.getMessage() != null ? ex.getMessage() : "Invalid order";
        return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                .body(Map.of("status", 422, "detail", detail, "message", detail));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
        String detail = ex.getBindingResult().getFieldErrors().stream()
                .map(f -> f.getField() + ": " + f.getDefaultMessage())
                .findFirst()
                .orElse("Validation error");
        return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                .body(Map.of("status", 422, "detail", detail, "message", detail));
    }

    @ExceptionHandler(DownStreamServiceException.class)
    public ResponseEntity<Map<String, Object>> handler() {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                        "status", HttpStatus.INTERNAL_SERVER_ERROR.value(),
                        "detail", "Downstream service is down",
                        "message", "Downstream service is down",
                        "service", "customer-service"
                ));
    }
}
