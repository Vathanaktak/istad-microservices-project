package kh.edu.istad.platform.order.domain.usecase;

import kh.edu.istad.platform.order.domain.port.out.message.MessagePublisher;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Component
@Slf4j
@RequiredArgsConstructor
public class MessagePublishUseCase {

    private final MessagePublisher messagePublisher;

    public void execute(String message) {
        {
            log.info("Publishing message: {}", message);
            messagePublisher.publish(message);
        }

    }
}
