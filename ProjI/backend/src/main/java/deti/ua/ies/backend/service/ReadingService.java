package deti.ua.ies.backend.service;

import deti.ua.ies.backend.model.EmergencyContact;
import deti.ua.ies.backend.model.Reading;
import deti.ua.ies.backend.model.User;
import deti.ua.ies.backend.repository.EmergencyContactRepository;
import deti.ua.ies.backend.repository.ReadingRepository;
import deti.ua.ies.backend.repository.UserRepository;
import deti.ua.ies.backend.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class ReadingService {

    private final ReadingRepository readingRepository;
    private final NotificationService notificationService;
    private final EmergencyContactRepository emergencyContactRepository;
    private final UserRepository userRepository;

    public ReadingService(ReadingRepository readingRepository,
                          NotificationService notificationService,
                          EmergencyContactRepository emergencyContactRepository,
                          UserRepository userRepository) {
        this.readingRepository = readingRepository;
        this.notificationService = notificationService;
        this.emergencyContactRepository = emergencyContactRepository;
        this.userRepository = userRepository;
    }

    public Reading saveReading(Reading reading) {
        reading.setId(null); // always create, never overwrite an existing record
        if (reading.getUserId() != null && reading.getReadingType() != null && reading.getMeasuredAt() != null) {
            var existing = readingRepository.findFirstByUserIdAndReadingTypeAndMeasuredAt(
                    reading.getUserId(),
                    reading.getReadingType(),
                    reading.getMeasuredAt()
            );
            if (existing.isPresent()) {
                return existing.get();
            }
        }
        Reading saved = readingRepository.save(reading);

        // Emergency detection logic for Heart Rate using dynamic thresholds
        if ("HEART_RATE".equals(saved.getReadingType()) && saved.getValue() != null) {
            final double currentVal = saved.getValue().doubleValue();
            
            userRepository.findById(saved.getUserId()).ifPresent(user -> {
                int maxThreshold = (user.getHeartRateMax() != null) ? user.getHeartRateMax() : 120;
                int minThreshold = (user.getHeartRateMin() != null) ? user.getHeartRateMin() : 50;

                if (currentVal > maxThreshold || currentVal < minThreshold) {
                    // Get last 2 readings including this one to confirm sustained anomaly
                    List<Reading> lastReadings = readingRepository.findByUserIdAndReadingType(
                            saved.getUserId(), 
                            "HEART_RATE", 
                            org.springframework.data.domain.PageRequest.of(0, 2, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "measuredAt")));
                    
                    if (lastReadings.size() == 2) {
                        // Check if ALL 2 are above max OR ALL 2 are below min
                        boolean allTooHigh = lastReadings.stream().allMatch(r -> r.getValue() != null && r.getValue().doubleValue() > maxThreshold);
                        boolean allTooLow = lastReadings.stream().allMatch(r -> r.getValue() != null && r.getValue().doubleValue() < minThreshold);
                        
                        if (allTooHigh || allTooLow) {
                            String type = allTooHigh ? "HIGH (Tachycardia)" : "LOW (Bradycardia)";
                            System.out.println("Emergency detected: " + type + " for user " + saved.getUserId());
                            triggerEmergency(saved.getUserId(), currentVal, type);
                        }
                    }
                }
            });
        }

        return saved;
    }

    private final Map<Integer, Long> lastEmergencyNotificationTime = new ConcurrentHashMap<>();
    private static final long COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes

    private void triggerEmergency(Integer userId, double heartRate, String alertType) {
        long now = System.currentTimeMillis();
        long lastNotification = lastEmergencyNotificationTime.getOrDefault(userId, 0L);
        if (now - lastNotification < COOLDOWN_MS) {
            System.out.println("Emergency email cooldown active for user " + userId);
            return;
        }
        lastEmergencyNotificationTime.put(userId, now);

        userRepository.findById(userId).ifPresent(user -> {
            List<EmergencyContact> contacts = emergencyContactRepository.findByUserId(userId);
            for (EmergencyContact contact : contacts) {
                Map<String, Object> params = new HashMap<>();
                params.put("to_email", contact.getEmail());
                params.put("to_name", contact.getFirstName());
                params.put("user_name", user.getFirstName() + " " + user.getLastName());
                params.put("heart_rate", heartRate);
                params.put("alert_type", alertType);
                params.put("time", java.time.OffsetDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss")));
                
                try {
                    notificationService.sendEmail(params);
                } catch (Exception e) {
                    System.err.println("Failed to send emergency email: " + e.getMessage());
                }
            }
        });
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