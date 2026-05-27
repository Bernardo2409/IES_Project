package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.Reading;
import deti.ua.ies.backend.security.AuthorizationService;
import deti.ua.ies.backend.service.ReadingService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin
@RequestMapping("/api/readings")
public class ReadingController {

    private final ReadingService readingService;
    private final AuthorizationService authorizationService;

    public ReadingController(ReadingService readingService, AuthorizationService authorizationService) {
        this.readingService = readingService;
        this.authorizationService = authorizationService;
    }

 
    @PostMapping
    public ResponseEntity<Reading> create(@AuthenticationPrincipal Jwt jwt, @RequestBody Reading reading) {
        authorizationService.requireSelfOrAdmin(jwt, reading.getUserId());
        return ResponseEntity.ok(readingService.saveReading(reading));
    }

    @GetMapping
    public List<Reading> getReadings(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) Integer userId,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Integer activityId,
            @RequestParam(defaultValue = "100") Integer limit) {
        
        if (activityId != null) {
            List<Reading> readings = readingService.getReadingsByActivityId(activityId);
            if (!readings.isEmpty()) {
                authorizationService.requireSelfOrAdmin(jwt, readings.get(0).getUserId());
            }
            return readings;
        }
        
        if (userId != null && type != null) {
            authorizationService.requireSelfOrAdmin(jwt, userId);
            return readingService.getReadingsByUserAndType(userId, type, limit);
        } else if (userId != null) {
            authorizationService.requireSelfOrAdmin(jwt, userId);
            return readingService.getReadingsByUserId(userId, limit);
        }
        
        authorizationService.requireAdmin(jwt);
        return readingService.getAllReadings(limit);
    }


    @GetMapping("/{id}")
    public ResponseEntity<Reading> getById(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        Reading reading = readingService.getReadingById(id);
        authorizationService.requireSelfOrAdmin(jwt, reading.getUserId());
        return ResponseEntity.ok(reading);
    }


    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        Reading reading = readingService.getReadingById(id);
        authorizationService.requireSelfOrAdmin(jwt, reading.getUserId());
        readingService.deleteReading(id);
        return ResponseEntity.noContent().build();
    }
}
