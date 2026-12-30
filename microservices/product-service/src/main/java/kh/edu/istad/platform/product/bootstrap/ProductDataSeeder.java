package kh.edu.istad.platform.product.bootstrap;

import kh.edu.istad.platform.product.repository.ProductRepository;
import kh.edu.istad.platform.product.service.ProductService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class ProductDataSeeder implements ApplicationRunner {

    private final ProductRepository productRepository;
    private final ProductService productService;

    @Override
    public void run(ApplicationArguments args) {
        if (productRepository.count() > 0) {
            return;
        }
        productService.create("ISTAD Sticker Pack (Bakong Test)", 0.10, 500);
        productService.create("ISTAD Espresso Shot", 1.50, 200);
        productService.create("USB-C 7-in-1 Hub", 29.99, 75);
        productService.create("Wireless Mechanical Keyboard", 89.00, 40);
        productService.create("MacBook Pro M3", 1999.99, 15);
        log.info("Seeded default e-commerce products into product_db");
    }
}
