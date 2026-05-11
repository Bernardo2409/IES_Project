package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.Sleep;
import deti.ua.ies.backend.service.SleepService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@CrossOrigin
@RequestMapping("/api/sleep")
public class SleepController {

    private final SleepService sleepService;

    public SleepController(SleepService sleepService) {
        this.sleepService = sleepService;
    }

    @PostMapping
    public ResponseEntity<Sleep> create(@RequestBody Sleep sleep) {
        return ResponseEntity.ok(sleepService.saveSleep(sleep));
    }

    @GetMapping
    public List<Sleep> getSleep(
            @RequestParam(required = false) Integer userId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "100") Integer limit) {

        if (userId != null && from != null && to != null) {
            return sleepService.getSleepByUserAndDateRange(userId, from, to);
        } else if (userId != null) {
            return sleepService.getSleepByUserId(userId, limit);
        }

        return sleepService.getAllSleep(limit);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Sleep> getById(@PathVariable Integer id) {
        return ResponseEntity.ok(sleepService.getSleepById(id));
    }

    @GetMapping("/user/{userId}/date/{date}")
    public ResponseEntity<Sleep> getByUserAndDate(
            @PathVariable Integer userId,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(sleepService.getSleepByUserAndDate(userId, date));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Sleep> update(@PathVariable Integer id, @RequestBody Sleep sleep) {
        return ResponseEntity.ok(sleepService.updateSleep(id, sleep));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        sleepService.deleteSleep(id);
        return ResponseEntity.noContent().build();
    }
}
