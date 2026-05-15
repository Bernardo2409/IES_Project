package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.Achievement;
import deti.ua.ies.backend.security.AuthorizationService;
import deti.ua.ies.backend.service.AchievementService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin
@RequestMapping("/api/achievements")
public class AchievementsController {

    private final AchievementService achievementService;
    private final AuthorizationService authorizationService;

    public AchievementsController(AchievementService achievementService, AuthorizationService authorizationService) {
        this.achievementService = achievementService;
        this.authorizationService = authorizationService;
    }

    @GetMapping
    public List<Achievement> getAll(@AuthenticationPrincipal Jwt jwt) {
        authorizationService.requireAdmin(jwt);
        return achievementService.getAllAchievements();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Achievement> getById(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        Achievement achievement = achievementService.getAchievementById(id);
        authorizationService.requireSelfOrAdmin(jwt, achievement.getUserId());
        return ResponseEntity.ok(achievement);
    }

    @GetMapping("/user/{userId}")
    public List<Achievement> getByUserId(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer userId) {
        authorizationService.requireSelfOrAdmin(jwt, userId);
        return achievementService.getAchievementsByUserId(userId);
    }

    @PostMapping
    public ResponseEntity<Achievement> create(@AuthenticationPrincipal Jwt jwt, @RequestBody Achievement achievement) {
        authorizationService.requireSelfOrAdmin(jwt, achievement.getUserId());
        return ResponseEntity.ok(achievementService.saveAchievement(achievement));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Achievement> update(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id, @RequestBody Achievement achievement) {
        Achievement existing = achievementService.getAchievementById(id);
        authorizationService.requireSelfOrAdmin(jwt, existing.getUserId());
        if (achievement.getUserId() != null) {
            authorizationService.requireSelfOrAdmin(jwt, achievement.getUserId());
        }
        return ResponseEntity.ok(achievementService.updateAchievement(id, achievement));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        Achievement achievement = achievementService.getAchievementById(id);
        authorizationService.requireSelfOrAdmin(jwt, achievement.getUserId());
        achievementService.deleteAchievement(id);
        return ResponseEntity.noContent().build();
    }
}
