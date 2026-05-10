package deti.ua.ies.backend.mq;

import deti.ua.ies.backend.model.Reading;
import deti.ua.ies.backend.service.ReadingService;
import deti.ua.ies.backend.config.RabbitMQConfig;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class ReadingConsumer {

    private final ReadingService readingService;

    public ReadingConsumer(ReadingService readingService) {
        this.readingService = readingService;
    }

    @RabbitListener(queues = RabbitMQConfig.QUEUE_NAME)
    public void consumeMessage(Reading reading) {
        System.out.println("Received reading from RabbitMQ: " + reading);
        readingService.saveReading(reading);
    }
}
