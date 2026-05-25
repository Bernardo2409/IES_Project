package deti.ua.ies.backend.mq;

import com.fasterxml.jackson.databind.ObjectMapper;
import deti.ua.ies.backend.model.Reading;
import deti.ua.ies.backend.model.Sleep;
import deti.ua.ies.backend.service.ReadingService;
import deti.ua.ies.backend.repository.UserRepository;
import deti.ua.ies.backend.config.RabbitMQConfig;
import deti.ua.ies.backend.service.SleepService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class ReadingConsumer {

    private final ReadingService readingService;
    private final UserRepository userRepository;
    private final SleepService sleepService;
    private final ObjectMapper objectMapper;

    public ReadingConsumer(ReadingService readingService,
                           UserRepository userRepository,
                           SleepService sleepService,
                           ObjectMapper objectMapper) {
        this.readingService = readingService;
        this.userRepository = userRepository;
        this.sleepService = sleepService;
        this.objectMapper = objectMapper;
    }

    @RabbitListener(queues = RabbitMQConfig.QUEUE_NAME)
    public void consumeMessage(Map<String, Object> payload) {
        if (payload == null || payload.get("user_id") == null) {
            return;
        }

        Integer userId = objectMapper.convertValue(payload.get("user_id"), Integer.class);
        if (userId == null || !userRepository.existsById(userId)) {
            return;
        }

        if (payload.containsKey("reading_type")) {
            Reading reading = objectMapper.convertValue(payload, Reading.class);
            readingService.saveReading(reading);
            return;
        }

        if (payload.containsKey("sleep_date")) {
            Sleep sleep = objectMapper.convertValue(payload, Sleep.class);
            sleepService.saveSleepIfMissing(sleep);
        }
    }
}
