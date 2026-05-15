package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.Activity;
import deti.ua.ies.backend.security.AuthorizationService;
import deti.ua.ies.backend.service.ActivityService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@CrossOrigin
@RequestMapping("/api/activities") 
public class ActivityController {

    private final ActivityService activityService;
    private final AuthorizationService authorizationService;

    public ActivityController(ActivityService activityService, AuthorizationService authorizationService) {
        this.activityService = activityService;
        this.authorizationService = authorizationService;
    }

    @PostMapping
    public Activity createActivity(@AuthenticationPrincipal Jwt jwt, @RequestBody Activity activity) {
        authorizationService.requireSelfOrAdmin(jwt, activity.getUserId());
        return activityService.saveActivity(activity);
    }

    @GetMapping
    public List<Activity> getAll(@AuthenticationPrincipal Jwt jwt, @RequestParam(defaultValue = "100") Integer limit) {
        authorizationService.requireAdmin(jwt);
        return activityService.getAllActivities(limit);
    }

    @GetMapping("/{id}")
    public Activity getById(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        Activity activity = activityService.getActivityById(id);
        authorizationService.requireSelfOrAdmin(jwt, activity.getUserId());
        return activity;
    }

    @GetMapping("/user/{userId}")
    public List<Activity> getActivitiesByUser(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer userId, @RequestParam(defaultValue = "100") Integer limit) {
        authorizationService.requireSelfOrAdmin(jwt, userId);
        return activityService.getActivitiesByUserId(userId, limit);
    }

    @DeleteMapping("/{id}")
    public void delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        Activity activity = activityService.getActivityById(id);
        authorizationService.requireSelfOrAdmin(jwt, activity.getUserId());
        activityService.deleteActivity(id);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Activity> update(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id, @RequestBody Activity activity) {
        Activity existing = activityService.getActivityById(id);
        authorizationService.requireSelfOrAdmin(jwt, existing.getUserId());
        if (activity.getUserId() != null) {
            authorizationService.requireSelfOrAdmin(jwt, activity.getUserId());
        }
        return ResponseEntity.ok(activityService.updateActivity(id, activity));
    }

    @PostMapping("/{id}/abort")
    public ResponseEntity<Void> abortActivity(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        Activity activity = activityService.getActivityById(id);
        authorizationService.requireSelfOrAdmin(jwt, activity.getUserId());
        
        activityService.deleteActivity(id);
        return ResponseEntity.ok().build();
    }
}
