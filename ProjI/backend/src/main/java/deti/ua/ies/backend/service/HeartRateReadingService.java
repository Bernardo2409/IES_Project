package deti.ua.ies.backend.service;

import deti.ua.ies.backend.model.HeartRateReading;
import deti.ua.ies.backend.repository.HeartRateReadingRepository;
import org.springframework.stereotype.Service;
import java.util.List;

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
                .orElseThrow(() -> new RuntimeException("Leitura de ritmo cardíaco não encontrada."));
    }

    public void deleteReading(Integer id) {
        repository.deleteById(id);
    }
}