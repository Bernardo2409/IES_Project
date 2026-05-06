package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.HeartRateReading;
import deti.ua.ies.backend.model.SweatReading;
import deti.ua.ies.backend.service.SweatReadingService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/sweat")
public class SweatReadingController {
    private final SweatReadingService service;

    public SweatReadingController(SweatReadingService service) { this.service = service; }

    @PostMapping
    public SweatReading create(@RequestBody SweatReading reading) { return service.saveReading(reading); }

    @GetMapping
    public List<SweatReading> getAll() { return service.getAllReadings(); }

    @GetMapping("/{id}")
    public SweatReading getById(@PathVariable Integer id) { return service.getReadingById(id); }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) { service.deleteReading(id); }

    @PutMapping("/{id}")
    public ResponseEntity<SweatReading> update(@PathVariable Integer id, @RequestBody SweatReading reading) {
        return ResponseEntity.ok(service.updateReading(id, reading));
}
}