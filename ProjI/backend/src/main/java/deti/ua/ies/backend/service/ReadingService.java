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

    public Reading saveReading(Reading reading) {
        return readingRepository.save(reading);
    }

    public List<Reading> getAllReadings(Integer limit) {
        return readingRepository.findAll(org.springframework.data.domain.PageRequest.of(0, limit, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "measuredAt"))).getContent();
    }

    public List<Reading> getReadingsByUserId(Integer userId, Integer limit) {
        return readingRepository.findByUserId(userId, org.springframework.data.domain.PageRequest.of(0, limit, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "measuredAt")));
    }

    public List<Reading> getReadingsByUserAndType(Integer userId, String type, Integer limit) {
        return readingRepository.findByUserIdAndReadingType(userId, type, org.springframework.data.domain.PageRequest.of(0, limit, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "measuredAt")));
    }

    public List<Reading> getReadingsByActivityId(Integer activityId) {
        return readingRepository.findByActivityId(activityId);
    }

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
        existing.setReadingType(newReading.getReadingType());
        existing.setMeasuredAt(newReading.getMeasuredAt());
        existing.setActivityId(newReading.getActivityId());
        
        return readingRepository.save(existing);
    }
}