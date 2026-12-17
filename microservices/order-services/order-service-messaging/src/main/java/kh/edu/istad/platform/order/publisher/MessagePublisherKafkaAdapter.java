package kh.edu.istad.platform.order.publisher;

import kh.edu.istad.platform.order.domain.port.out.message.MessagePublisher;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
@Slf4j
@RequiredArgsConstructor
public class MessagePublisherKafkaAdapter
        implements MessagePublisher {

    private final KafkaTemplate<String,Object> kafkaTemplate;

    @Override
    public void publish(String message) {
        String key = UUID.randomUUID().toString();
        log.info("Publishing message with key: {} and message: {}", key, message);
        kafkaTemplate.send("order-message-event", key, message);
    }
}
