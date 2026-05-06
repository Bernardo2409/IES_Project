package deti.ua.ies.backend.service;

import deti.ua.ies.backend.model.DistanceReading;
import deti.ua.ies.backend.repository.DistanceReadingRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import deti.ua.ies.backend.exception.ResourceNotFoundException;

@Service
public class DistanceReadingService {
    private final DistanceReadingRepository repository;

    public DistanceReadingService(DistanceReadingRepository repository) { this.repository = repository; }
    public DistanceReading saveReading(DistanceReading reading) { return repository.save(reading); }
    public List<DistanceReading> getAllReadings() { return repository.findAll(); }
    public DistanceReading getReadingById(Integer id) { return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Distance reading not found with id: " + id));}
    public void deleteReading(Integer id) { repository.deleteById(id); }

    public DistanceReading updateReading(Integer id, DistanceReading newReading) {
    DistanceReading existing = getReadingById(id);
    existing.setValue(newReading.getValue());
    existing.setSourceMode(newReading.getSourceMode());
    return repository.save(existing);
}
}
