package kh.edu.istad.platform.customer.domain.usecase;

import kh.edu.istad.common.valueobject.CustomerId;
import kh.edu.istad.platform.customer.domain.dto.FindAllResult;
import kh.edu.istad.platform.customer.domain.entity.Customer;
import kh.edu.istad.platform.customer.domain.mapper.CustomerDataMapper;
import kh.edu.istad.platform.customer.domain.port.out.CustomerRepository;
import kh.edu.istad.platform.customer.domain.valueObject.CustomerFilterCriteria;
import kh.edu.istad.platform.customer.domain.valueObject.CustomerSegment;
import kh.edu.istad.platform.customer.domain.valueObject.CustomerStatus;
import kh.edu.istad.platform.customer.domain.valueObject.PhoneNumber;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

import java.util.NoSuchElementException;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class GetCustomerProfileUseCase {

    private final CustomerRepository customerRepository;
    private final CustomerDataMapper customerDataMapper;

    public Mono<FindAllResult> findById(UUID customerId) {
        return customerRepository.findById(new CustomerId(customerId))
                .switchIfEmpty(Mono.error(new NoSuchElementException("Customer not found")))
                .map(customerDataMapper::toFindAllResult);
    }

    public Mono<FindAllResult> getOrProvisionMyProfile(
            UUID customerId,
            String username,
            String email,
            String givenName,
            String familyName
    ) {
        String safeUsername = (username != null && !username.isBlank()) ? username : customerId.toString();
        return customerRepository.findById(new CustomerId(customerId))
                .switchIfEmpty(Mono.defer(() -> {
                    if (username != null && !username.isBlank()) {
                        return customerRepository.filter(
                                new CustomerFilterCriteria(username, null, null, null, null)
                        ).filter(c -> username.equalsIgnoreCase(c.getUsername())).next();
                    }
                    return Mono.empty();
                }))
                .switchIfEmpty(Mono.defer(() -> {
                    Customer provisioned = Customer.builder()
                            .id(new CustomerId(customerId))
                            .username(safeUsername)
                            .email(email != null && !email.isBlank() ? email : safeUsername + "@istad.edu.kh")
                            .givenName(givenName != null && !givenName.isBlank() ? givenName : safeUsername)
                            .familyName(familyName != null && !familyName.isBlank() ? familyName : "Customer")
                            .phoneNumber(new PhoneNumber("012000000"))
                            .status(CustomerStatus.ACTIVE)
                            .customerSegment(CustomerSegment.SILVER)
                            .build();
                    return customerRepository.save(provisioned);
                }))
                .map(customerDataMapper::toFindAllResult);
    }
}
