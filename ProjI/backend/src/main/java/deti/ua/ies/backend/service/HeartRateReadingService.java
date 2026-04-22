package deti.ua.ies.backend.service;

import deti.ua.ies.backend.model.HeartRateReading;
import deti.ua.ies.backend.repository.HeartRateReadingRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import deti.ua.ies.backend.exception.ResourceNotFoundException;

@Service
public class HeartRateReadingService {

    private final HeartRateReadingRepository repository;

    public HeartRateReadingService(HeartRateReadingRepository repository) {
        this.repository = repository;
    }

    public HeartRateReading saveReading(HeartRateReading reading) {
        return repository.save(reading);
    }

    public List<HeartRateReading> getAllReadings() {
        return repository.findAll();
    }

    public HeartRateReading getReadingById(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Heart rate reading not found with id: " + id));
    }

    public void deleteReading(Integer id) {
        repository.deleteById(id);
    }
    public HeartRateReading updateReading(Integer id, HeartRateReading newReading) {
    HeartRateReading existing = getReadingById(id);
    existing.setValue(newReading.getValue());
    existing.setSourceMode(newReading.getSourceMode());
    return repository.save(existing);
}
}
