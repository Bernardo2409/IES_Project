package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.Sleep;
import deti.ua.ies.backend.security.AuthorizationService;
import deti.ua.ies.backend.service.SleepService;
import io.swagger.v3.oas.annotations.Hidden;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@CrossOrigin
@RequestMapping("/api/sleep")
public class SleepController {

    private final SleepService sleepService;
    private final AuthorizationService authorizationService;

    public SleepController(SleepService sleepService, AuthorizationService authorizationService) {
        this.sleepService = sleepService;
        this.authorizationService = authorizationService;
    }

    @PostMapping
    public ResponseEntity<Sleep> create(@AuthenticationPrincipal Jwt jwt, @RequestBody Sleep sleep) {
        authorizationService.requireSelfOrAdmin(jwt, sleep.getUserId());
        return ResponseEntity.ok(sleepService.saveSleep(sleep));
    }

    @Hidden
    @PostMapping("/internal/backfill")
    public ResponseEntity<Sleep> createBackfill(@RequestBody Sleep sleep) {
        return ResponseEntity.ok(sleepService.saveSleepIfMissing(sleep));
    }

    @Hidden
    @GetMapping("/internal/dates")
    public ResponseEntity<List<LocalDate>> getSleepDates(
            @RequestParam Integer userId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        List<LocalDate> dates = sleepService.getSleepByUserAndDateRange(userId, from, to)
                .stream()
                .map(Sleep::getSleepDate)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dates);
    }

    @GetMapping
    public List<Sleep> getSleep(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) Integer userId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "100") Integer limit) {

        if (userId != null && from != null && to != null) {
            authorizationService.requireSelfOrAdmin(jwt, userId);
            return sleepService.getSleepByUserAndDateRange(userId, from, to);
        } else if (userId != null) {
            authorizationService.requireSelfOrAdmin(jwt, userId);
            return sleepService.getSleepByUserId(userId, limit);
        }

        authorizationService.requireAdmin(jwt);
        return sleepService.getAllSleep(limit);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Sleep> getById(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        Sleep sleep = sleepService.getSleepById(id);
        authorizationService.requireSelfOrAdmin(jwt, sleep.getUserId());
        return ResponseEntity.ok(sleep);
    }

    @GetMapping("/user/{userId}/date/{date}")
    public ResponseEntity<Sleep> getByUserAndDate(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Integer userId,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        authorizationService.requireSelfOrAdmin(jwt, userId);
        return ResponseEntity.ok(sleepService.getSleepByUserAndDate(userId, date));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Sleep> update(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id, @RequestBody Sleep sleep) {
        Sleep existing = sleepService.getSleepById(id);
        authorizationService.requireSelfOrAdmin(jwt, existing.getUserId());
        if (sleep.getUserId() != null) {
            authorizationService.requireSelfOrAdmin(jwt, sleep.getUserId());
        }
        return ResponseEntity.ok(sleepService.updateSleep(id, sleep));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        Sleep sleep = sleepService.getSleepById(id);
        authorizationService.requireSelfOrAdmin(jwt, sleep.getUserId());
        sleepService.deleteSleep(id);
        return ResponseEntity.noContent().build();
    }
}
