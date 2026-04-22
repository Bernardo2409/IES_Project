package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.DistanceReading;
import deti.ua.ies.backend.model.HeartRateReading;
import deti.ua.ies.backend.service.DistanceReadingService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/distance")
public class DistanceReadingController {
    private final DistanceReadingService service;

    public DistanceReadingController(DistanceReadingService service) { this.service = service; }

    @PostMapping
    public DistanceReading create(@RequestBody DistanceReading reading) { return service.saveReading(reading); }

    @GetMapping
    public List<DistanceReading> getAll() { return service.getAllReadings(); }

    @GetMapping("/{id}")
    public DistanceReading getById(@PathVariable Integer id) { return service.getReadingById(id); }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) { service.deleteReading(id); }

    @PutMapping("/{id}")
    public ResponseEntity<DistanceReading> update(@PathVariable Integer id, @RequestBody DistanceReading reading) {
        return ResponseEntity.ok(service.updateReading(id, reading));
}
}