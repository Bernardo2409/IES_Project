package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.Spo2Reading;
import deti.ua.ies.backend.service.Spo2ReadingService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/spo2")
public class Spo2ReadingController {

    private final Spo2ReadingService service;

    public Spo2ReadingController(Spo2ReadingService service) {
        this.service = service;
    }

    @PostMapping
    public Spo2Reading create(@RequestBody Spo2Reading reading) {
        return service.saveReading(reading);
    }

    @GetMapping
    public List<Spo2Reading> getAll() {
        return service.getAllReadings();
    }

    @GetMapping("/{id}")
    public Spo2Reading getById(@PathVariable Integer id) {
        return service.getReadingById(id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteReading(id);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Spo2Reading> update(@PathVariable Integer id, @RequestBody Spo2Reading reading) {
        return ResponseEntity.ok(service.updateReading(id, reading));
}
}