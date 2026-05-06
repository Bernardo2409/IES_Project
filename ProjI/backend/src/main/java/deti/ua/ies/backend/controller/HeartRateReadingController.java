package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.HeartRateReading;
import deti.ua.ies.backend.service.HeartRateReadingService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/heart-rate")
public class HeartRateReadingController {

    private final HeartRateReadingService service;

    public HeartRateReadingController(HeartRateReadingService service) {
        this.service = service;
    }

    @PostMapping
    public HeartRateReading create(@RequestBody HeartRateReading reading) {
        return service.saveReading(reading);
    }

    @GetMapping
    public List<HeartRateReading> getAll() {
        return service.getAllReadings();
    }

    @GetMapping("/{id}")
    public HeartRateReading getById(@PathVariable Integer id) {
        return service.getReadingById(id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteReading(id);
    }

    @PutMapping("/{id}")
    public ResponseEntity<HeartRateReading> update(@PathVariable Integer id, @RequestBody HeartRateReading reading) {
        return ResponseEntity.ok(service.updateReading(id, reading));
}
}