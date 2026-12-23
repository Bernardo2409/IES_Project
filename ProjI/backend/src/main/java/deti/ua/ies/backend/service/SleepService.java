package deti.ua.ies.backend.service;

import deti.ua.ies.backend.model.Sleep;
import deti.ua.ies.backend.repository.SleepRepository;
import deti.ua.ies.backend.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class SleepService {

    private final SleepRepository sleepRepository;

    public SleepService(SleepRepository sleepRepository) {
        this.sleepRepository = sleepRepository;
    }

    public Sleep saveSleep(Sleep sleep) {
        sleep.setId(null); // always create, never overwrite an existing record
        return sleepRepository.save(sleep);
    }

    public Sleep saveSleepIfMissing(Sleep sleep) {
        sleep.setId(null); // always create, never overwrite an existing record
        if (sleep.getUserId() != null && sleep.getSleepDate() != null) {
            var existing = sleepRepository.findByUserIdAndSleepDate(sleep.getUserId(), sleep.getSleepDate());
            if (existing.isPresent()) {
                return existing.get();
            }
        }
        return sleepRepository.save(sleep);
    }

    public List<Sleep> getAllSleep(Integer limit) {
        return sleepRepository.findAll(org.springframework.data.domain.PageRequest.of(0, limit, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "sleepDate"))).getContent();
    }

    public List<Sleep> getSleepByUserId(Integer userId, Integer limit) {
        return sleepRepository.findByUserId(userId, org.springframework.data.domain.PageRequest.of(0, limit, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "sleepDate")));
    }

    public Sleep getSleepById(Integer id) {
        return sleepRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sleep record not found with id: " + id));
    }

    public Sleep getSleepByUserAndDate(Integer userId, LocalDate date) {
        return sleepRepository.findByUserIdAndSleepDate(userId, date)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Sleep record not found for user " + userId + " on " + date));
    }

    public List<Sleep> getSleepByUserAndDateRange(Integer userId, LocalDate from, LocalDate to) {
        return sleepRepository.findByUserIdAndSleepDateBetweenOrderBySleepDateDesc(userId, from, to);
    }

    public void deleteSleep(Integer id) {
        if (!sleepRepository.existsById(id)) {
            throw new ResourceNotFoundException("Cannot delete: Sleep record not found with id: " + id);
        }
        sleepRepository.deleteById(id);
    }

    public Sleep updateSleep(Integer id, Sleep newSleep) {
        Sleep existing = getSleepById(id);

        existing.setSleepDate(newSleep.getSleepDate());
        existing.setFellAsleepAt(newSleep.getFellAsleepAt());
        existing.setWokeUpAt(newSleep.getWokeUpAt());
        existing.setDurationMinutes(newSleep.getDurationMinutes());
        existing.setLightMinutes(newSleep.getLightMinutes());
        existing.setDeepMinutes(newSleep.getDeepMinutes());
        existing.setRemMinutes(newSleep.getRemMinutes());
        existing.setAwakeMinutes(newSleep.getAwakeMinutes());
        existing.setSleepScore(newSleep.getSleepScore());

        return sleepRepository.save(existing);
    }
}
