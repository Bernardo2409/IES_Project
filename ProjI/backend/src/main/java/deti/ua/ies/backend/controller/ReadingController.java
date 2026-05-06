package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.Reading;
import deti.ua.ies.backend.service.ReadingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/readings")
public class ReadingController {

    private final ReadingService readingService;

    public ReadingController(ReadingService readingService) {
        this.readingService = readingService;
    }

    // 1. Criar uma leitura (O JSON deve incluir o "readingType")
    @PostMapping
    public ResponseEntity<Reading> create(@RequestBody Reading reading) {
        return ResponseEntity.ok(readingService.saveReading(reading));
    }

    // 2. Procurar leituras com filtros opcionais
    // Ex: /api/readings?userId=1&type=HEART_RATE
    @GetMapping
    public List<Reading> getReadings(
            @RequestParam(required = false) Integer userId,
            @RequestParam(required = false) String type) {
        
        if (userId != null && type != null) {
            return readingService.getReadingsByUserAndType(userId, type);
        } else if (userId != null) {
            return readingService.getReadingsByUserId(userId);
        }
        
        return readingService.getAllReadings();
    }

    // 3. Obter uma leitura específica por ID
    @GetMapping("/{id}")
    public ResponseEntity<Reading> getById(@PathVariable Integer id) {
        return ResponseEntity.ok(readingService.getReadingById(id));
    }

    // 4. Eliminar uma leitura
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        readingService.deleteReading(id);
        return ResponseEntity.noContent().build();
    }
}
