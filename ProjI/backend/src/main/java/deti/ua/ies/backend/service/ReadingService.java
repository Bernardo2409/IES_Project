package deti.ua.ies.backend.service;

import deti.ua.ies.backend.model.Reading;
import deti.ua.ies.backend.repository.ReadingRepository;
import deti.ua.ies.backend.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReadingService {

    private final ReadingRepository readingRepository;

    public ReadingService(ReadingRepository readingRepository) {
        this.readingRepository = readingRepository;
    }

    // Grava qualquer tipo de leitura (Heart Rate, SpO2, etc)
    public Reading saveReading(Reading reading) {
        return readingRepository.save(reading);
    }

    // Retorna todas as leituras da base de dados
    public List<Reading> getAllReadings() {
        return readingRepository.findAll();
    }

    // Retorna todas as leituras de um utilizador específico
    public List<Reading> getReadingsByUserId(Integer userId) {
        return readingRepository.findByUserId(userId);
    }

    // O método principal sugerido pelo teu professor: filtrar por utilizador E tipo
    public List<Reading> getReadingsByUserAndType(Integer userId, String type) {
        return readingRepository.findByUserIdAndReadingTypeOrderByMeasuredAtDesc(userId, type);
    }

    // Procura uma leitura específica pelo ID
    public Reading getReadingById(Integer id) {
        return readingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reading not found with id: " + id));
    }

    public void deleteReading(Integer id) {
        if (!readingRepository.existsById(id)) {
            throw new ResourceNotFoundException("Cannot delete: Reading not found with id: " + id);
        }
        readingRepository.deleteById(id);
    }

    public Reading updateReading(Integer id, Reading newReading) {
        Reading existing = getReadingById(id);
        
        existing.setValue(newReading.getValue());
        existing.setSourceMode(newReading.getSourceMode());
        existing.setReadingType(newReading.getReadingType());
        existing.setMeasuredAt(newReading.getMeasuredAt());
        existing.setActivityId(newReading.getActivityId());
        
        return readingRepository.save(existing);
    }
}