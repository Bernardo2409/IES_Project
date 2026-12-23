package deti.ua.ies.backend.service; 

import deti.ua.ies.backend.model.Activity;
import deti.ua.ies.backend.repository.ActivityRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import deti.ua.ies.backend.exception.ResourceNotFoundException;

@Service
public class ActivityService {

    private final ActivityRepository activityRepository;

    public ActivityService(ActivityRepository activityRepository) {
        this.activityRepository = activityRepository;
    }

    public Activity saveActivity(Activity activity) {
        activity.setId(null); // always create, never overwrite an existing record
        return activityRepository.save(activity);
    }

    public List<Activity> getAllActivities(Integer limit) {
        return activityRepository.findAll(org.springframework.data.domain.PageRequest.of(0, limit, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "startedAt"))).getContent();
    }

    public Activity getActivityById(Integer id) {
        return activityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Activity not found with id: " + id));
    }

    public List<Activity> getActivitiesByUserId(Integer userId, Integer limit) {
        return activityRepository.findByUserId(userId, org.springframework.data.domain.PageRequest.of(0, limit, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "startedAt")));
    }

    public void deleteActivity(Integer id) {
        activityRepository.deleteById(id);
    }

    public Activity updateActivity(Integer id, Activity newActivity) {
        Activity existing = getActivityById(id); 

        if (newActivity.getActivityType() != null) {
            existing.setActivityType(newActivity.getActivityType());
        }
        if (newActivity.getCustomName() != null) {
            existing.setCustomName(newActivity.getCustomName());
        }
        if (newActivity.getEndedAt() != null) {
            existing.setEndedAt(newActivity.getEndedAt());
        }
        if (newActivity.getCaloriesBurned() != null) {
            existing.setCaloriesBurned(newActivity.getCaloriesBurned());
        }
        if (newActivity.getDistanceKm() != null) {
            existing.setDistanceKm(newActivity.getDistanceKm());
        }
        if (newActivity.getSteps() != null) {
            existing.setSteps(newActivity.getSteps());
        }
        if (newActivity.getAvgHeartRate() != null) {
            existing.setAvgHeartRate(newActivity.getAvgHeartRate());
        }
        
        return activityRepository.save(existing); 
    }
}
