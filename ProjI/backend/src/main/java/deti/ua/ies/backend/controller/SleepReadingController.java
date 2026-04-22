package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.SleepReading;
import deti.ua.ies.backend.service.SleepReadingService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/sleep")
public class SleepReadingController {
    private final SleepReadingService service;

    public SleepReadingController(SleepReadingService service) { this.service = service; }

    @PostMapping
    public SleepReading create(@RequestBody SleepReading reading) { return service.saveReading(reading); }

    @GetMapping
    public List<SleepReading> getAll() { return service.getAllReadings(); }

    @GetMapping("/{id}")
    public SleepReading getById(@PathVariable Integer id) { return service.getReadingById(id); }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) { service.deleteReading(id); }

    @PutMapping("/{id}")
    public ResponseEntity<SleepReading> update(@PathVariable Integer id, @RequestBody SleepReading reading) {
        return ResponseEntity.ok(service.updateReading(id, reading));
}
}