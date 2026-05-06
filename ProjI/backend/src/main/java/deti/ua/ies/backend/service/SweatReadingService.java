package deti.ua.ies.backend.service;


import deti.ua.ies.backend.model.SweatReading;
import deti.ua.ies.backend.repository.SweatReadingRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import deti.ua.ies.backend.exception.ResourceNotFoundException;

@Service
public class SweatReadingService {
    private final SweatReadingRepository repository;

    public SweatReadingService(SweatReadingRepository repository) { this.repository = repository; }
    public SweatReading saveReading(SweatReading reading) { return repository.save(reading); }
    public List<SweatReading> getAllReadings() { return repository.findAll(); }
    public SweatReading getReadingById(Integer id) { return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Sweat reading not found with id: " + id)); }
    public void deleteReading(Integer id) { repository.deleteById(id); }
    
    public SweatReading updateReading(Integer id, SweatReading newReading) {
    SweatReading existing = getReadingById(id);
    existing.setValue(newReading.getValue());
    existing.setSourceMode(newReading.getSourceMode());
    return repository.save(existing);
}
}
