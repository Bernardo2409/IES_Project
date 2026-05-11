package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.Activity;
import deti.ua.ies.backend.service.ActivityService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@CrossOrigin
@RequestMapping("/api/activities") 
public class ActivityController {

    private final ActivityService activityService;

    public ActivityController(ActivityService activityService) {
        this.activityService = activityService;
    }

    @PostMapping
    public Activity createActivity(@RequestBody Activity activity) {
        return activityService.saveActivity(activity);
    }

    @GetMapping
    public List<Activity> getAll(@RequestParam(defaultValue = "100") Integer limit) {
        return activityService.getAllActivities(limit);
    }

    @GetMapping("/{id}")
    public Activity getById(@PathVariable Integer id) {
        return activityService.getActivityById(id);
    }

    @GetMapping("/user/{userId}")
    public List<Activity> getActivitiesByUser(@PathVariable Integer userId, @RequestParam(defaultValue = "100") Integer limit) {
        return activityService.getActivitiesByUserId(userId, limit);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        activityService.deleteActivity(id);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Activity> update(@PathVariable Integer id, @RequestBody Activity activity) {
        return ResponseEntity.ok(activityService.updateActivity(id, activity));
    }
}