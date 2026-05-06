package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.StepsReading;
import deti.ua.ies.backend.service.StepsReadingService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/steps")
public class StepsReadingController {
    private final StepsReadingService service;

    public StepsReadingController(StepsReadingService service) {
        this.service = service;
    }

    @PostMapping
    public StepsReading create(@RequestBody StepsReading reading) { return service.saveReading(reading); }

    @GetMapping
    public List<StepsReading> getAll() { return service.getAllReadings(); }

    @GetMapping("/{id}")
    public StepsReading getById(@PathVariable Integer id) { return service.getStepsReadingById(id); }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) { service.deleteReading(id); }

    @PutMapping("/{id}")
    public ResponseEntity<StepsReading> update(@PathVariable Integer id, @RequestBody StepsReading reading) {
        return ResponseEntity.ok(service.updateReading(id, reading));
}
}