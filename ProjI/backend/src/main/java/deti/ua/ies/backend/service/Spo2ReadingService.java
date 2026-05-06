package deti.ua.ies.backend.service;

import deti.ua.ies.backend.model.Spo2Reading;
import deti.ua.ies.backend.repository.Spo2ReadingRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import deti.ua.ies.backend.exception.ResourceNotFoundException;

@Service
public class Spo2ReadingService {

    private final Spo2ReadingRepository repository;

    public Spo2ReadingService(Spo2ReadingRepository repository) {
        this.repository = repository;
    }

    public Spo2Reading saveReading(Spo2Reading reading) {
        return repository.save(reading);
    }

    public List<Spo2Reading> getAllReadings() {
        return repository.findAll();
    }

    public Spo2Reading getReadingById(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SpO2 reading not found with id: " + id));
    }

    public void deleteReading(Integer id) {
        repository.deleteById(id);
    }
    public Spo2Reading updateReading(Integer id, Spo2Reading newReading) {
    Spo2Reading existing = getReadingById(id);
    existing.setValue(newReading.getValue());
    existing.setSourceMode(newReading.getSourceMode());
    return repository.save(existing);
}
}
