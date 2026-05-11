package deti.ua.ies.backend.mq;

import deti.ua.ies.backend.model.Reading;
import deti.ua.ies.backend.service.ReadingService;
import deti.ua.ies.backend.repository.UserRepository;
import deti.ua.ies.backend.config.RabbitMQConfig;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class ReadingConsumer {

    private final ReadingService readingService;
    private final UserRepository userRepository;

    public ReadingConsumer(ReadingService readingService, UserRepository userRepository) {
        this.readingService = readingService;
        this.userRepository = userRepository;
    }

    @RabbitListener(queues = RabbitMQConfig.QUEUE_NAME)
    public void consumeMessage(Reading reading) {
        if (reading.getUserId() != null && userRepository.existsById(reading.getUserId())) {
            // System.out.println("Received reading from RabbitMQ for valid user " + reading.getUserId());
            readingService.saveReading(reading);
        } else {
            // System.out.println("Ignored reading for non-existent user: " + reading.getUserId());
        }
    }
}
