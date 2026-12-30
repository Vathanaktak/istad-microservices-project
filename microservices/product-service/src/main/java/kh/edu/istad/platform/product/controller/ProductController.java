package kh.edu.istad.platform.product.controller;

import io.grpc.Status;
import io.grpc.StatusRuntimeException;
import kh.edu.istad.platform.product.client.ProductGrpcClient;
import kh.edu.istad.platform.product.dto.CreateProductDto;
import kh.edu.istad.platform.product.dto.ProductResponseDto;
import kh.edu.istad.platform.product.service.ProductService;
import kh.edu.istad.product.grpc.ProductResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping({"/api/products", "/api/v1/products"})
@CrossOrigin(origins = {"http://localhost:3001", "http://localhost:5173", "http://localhost:9095"})
@RequiredArgsConstructor
public class ProductController {

    private final ProductGrpcClient productGrpcClient;
    private final ProductService productService;

    @GetMapping
    public List<ProductResponseDto> getAllProducts() {
        return productService.findAll().stream()
                .map(ProductResponseDto::fromEntity)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponseDto createProduct(@RequestBody CreateProductDto createProductDto) {
        ProductResponse grpcResponse = productGrpcClient.createProduct(
                createProductDto.name(),
                createProductDto.price(),
                createProductDto.quantity()
        );

        return ProductResponseDto.fromGrpcResponse(grpcResponse);
    }

    @GetMapping("/{id}")
    public ProductResponseDto getProductById(@PathVariable String id) {
        try {
            ProductResponse grpcResponse = productGrpcClient.getProductById(id);
            return ProductResponseDto.fromGrpcResponse(grpcResponse);
        } catch (StatusRuntimeException ex) {
            if (ex.getStatus().getCode() == Status.Code.NOT_FOUND) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                        ex.getStatus().getDescription() != null ? ex.getStatus().getDescription() : "Product not found");
            }
            throw ex;
        }
    }
}
