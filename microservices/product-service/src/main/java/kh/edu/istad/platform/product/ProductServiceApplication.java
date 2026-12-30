package kh.edu.istad.platform.product;

import net.devh.boot.grpc.server.autoconfigure.GrpcMetadataConsulConfiguration;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication(exclude = {GrpcMetadataConsulConfiguration.class})
public class ProductServiceApplication {
    public static void main(String[] args) {
       SpringApplication.run(ProductServiceApplication.class, args);
    }
}
