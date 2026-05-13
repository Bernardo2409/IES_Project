package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.Reading;
import deti.ua.ies.backend.service.ReadingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin
@RequestMapping("/api/readings")
public class ReadingController {

    private final ReadingService readingService;

    public ReadingController(ReadingService readingService) {
        this.readingService = readingService;
    }

 
    @PostMapping
    public ResponseEntity<Reading> create(@RequestBody Reading reading) {
        return ResponseEntity.ok(readingService.saveReading(reading));
    }

    @GetMapping
    public List<Reading> getReadings(
            @RequestParam(required = false) Integer userId,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Integer activityId,
            @RequestParam(defaultValue = "100") Integer limit) {
        
        if (activityId != null) {
            return readingService.getReadingsByActivityId(activityId);
        }
        
        if (userId != null && type != null) {
            return readingService.getReadingsByUserAndType(userId, type, limit);
        } else if (userId != null) {
            return readingService.getReadingsByUserId(userId, limit);
        }
        
        return readingService.getAllReadings(limit);
    }


    @GetMapping("/{id}")
    public ResponseEntity<Reading> getById(@PathVariable Integer id) {
        return ResponseEntity.ok(readingService.getReadingById(id));
    }


    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        readingService.deleteReading(id);
        return ResponseEntity.noContent().build();
    }
}
