package deti.ua.ies.backend.service;

import deti.ua.ies.backend.model.Achievement;
import deti.ua.ies.backend.repository.AchievementRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AchievementService {

    private final AchievementRepository achievementRepository;

    public AchievementService(AchievementRepository achievementRepository) {
        this.achievementRepository = achievementRepository;
    }

    public List<Achievement> getAllAchievements() {
        return achievementRepository.findAll();
    }

    public Achievement getAchievementById(Integer id) {
        return achievementRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Achievement not found with id: " + id));
    }

    public List<Achievement> getAchievementsByUserId(Integer userId) {
        return achievementRepository.findByUserId(userId);
    }

    public Achievement saveAchievement(Achievement achievement) {
        return achievementRepository.save(achievement);
    }

    public Achievement updateAchievement(Integer id, Achievement achievement) {
        Achievement existingAchievement = getAchievementById(id);
        
        if (achievement.getUserId() != null) {
            existingAchievement.setUserId(achievement.getUserId());
        }
        if (achievement.getAchieveDay() != null) {
            existingAchievement.setAchieveDay(achievement.getAchieveDay());
        }
        if (achievement.getMedal() != null) {
            existingAchievement.setMedal(achievement.getMedal());
        }
        
        return achievementRepository.save(existingAchievement);
    }

    public void deleteAchievement(Integer id) {
        achievementRepository.deleteById(id);
    }
}
