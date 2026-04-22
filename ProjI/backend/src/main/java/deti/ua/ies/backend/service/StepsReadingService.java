package deti.ua.ies.backend.service;

import deti.ua.ies.backend.exception.ResourceNotFoundException;
import deti.ua.ies.backend.model.StepsReading;
import deti.ua.ies.backend.repository.StepsReadingRepository;
import org.springframework.stereotype.Service;
import java.util.List;


@Service
public class StepsReadingService {
    private final StepsReadingRepository repository;

    public StepsReadingService(StepsReadingRepository repository) {
        this.repository = repository;
    }

    public StepsReading saveReading(StepsReading reading) {
        return repository.save(reading);
    }

    public List<StepsReading> getAllReadings() {
        return repository.findAll();
    }

    public StepsReading getStepsReadingById(Integer id) {
        return repository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Steps reading not found with id: " + id));
    }

    public void deleteReading(Integer id) {
        repository.deleteById(id);
    }
    public StepsReading updateReading(Integer id, StepsReading newReading) {
    StepsReading existing = getStepsReadingById(id);
    existing.setValue(newReading.getValue());
    existing.setSourceMode(newReading.getSourceMode());
    return repository.save(existing);
}
}
