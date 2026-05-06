package deti.ua.ies.backend.service;

import deti.ua.ies.backend.model.SleepReading;
import deti.ua.ies.backend.repository.SleepReadingRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import deti.ua.ies.backend.exception.ResourceNotFoundException;

@Service
public class SleepReadingService {
    private final SleepReadingRepository repository;

    public SleepReadingService(SleepReadingRepository repository) { this.repository = repository; }
    public SleepReading saveReading(SleepReading reading) { return repository.save(reading); }
    public List<SleepReading> getAllReadings() { return repository.findAll(); }
    public SleepReading getReadingById(Integer id) { return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Sleep reading not found with id: " + id)); }
    public void deleteReading(Integer id) { repository.deleteById(id); }

    public SleepReading updateReading(Integer id, SleepReading newReading) {
    SleepReading existing = getReadingById(id);
    existing.setValue(newReading.getValue());
    existing.setSourceMode(newReading.getSourceMode());
    return repository.save(existing);
}
}
