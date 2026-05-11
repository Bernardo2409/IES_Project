package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.Achievement;
import deti.ua.ies.backend.service.AchievementService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin
@RequestMapping("/api/achievements")
public class AchievementsController {

    private final AchievementService achievementService;

    public AchievementsController(AchievementService achievementService) {
        this.achievementService = achievementService;
    }

    @GetMapping
    public List<Achievement> getAll() {
        return achievementService.getAllAchievements();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Achievement> getById(@PathVariable Integer id) {
        return ResponseEntity.ok(achievementService.getAchievementById(id));
    }

    @GetMapping("/user/{userId}")
    public List<Achievement> getByUserId(@PathVariable Integer userId) {
        return achievementService.getAchievementsByUserId(userId);
    }

    @PostMapping
    public ResponseEntity<Achievement> create(@RequestBody Achievement achievement) {
        return ResponseEntity.ok(achievementService.saveAchievement(achievement));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Achievement> update(@PathVariable Integer id, @RequestBody Achievement achievement) {
        return ResponseEntity.ok(achievementService.updateAchievement(id, achievement));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        achievementService.deleteAchievement(id);
        return ResponseEntity.noContent().build();
    }
}
