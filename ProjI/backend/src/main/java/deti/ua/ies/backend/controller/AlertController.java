package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.Alert;
import deti.ua.ies.backend.service.AlertService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin
@RequestMapping("/api/alerts")
public class AlertController {

    private final AlertService alertService;

    public AlertController(AlertService alertService) {
        this.alertService = alertService;
    }

    @PostMapping
    public ResponseEntity<Alert> create(@RequestBody Alert alert) {
        return ResponseEntity.ok(alertService.saveAlert(alert));
    }

    @GetMapping
    public List<Alert> getAlerts(
            @RequestParam(required = false) Integer userId,
            @RequestParam(required = false) String type,
            @RequestParam(defaultValue = "100") Integer limit) {

        if (userId != null && type != null) {
            return alertService.getAlertsByUserAndType(userId, type, limit);
        } else if (userId != null) {
            return alertService.getAlertsByUserId(userId, limit);
        }

        return alertService.getAllAlerts(limit);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Alert> getById(@PathVariable Integer id) {
        return ResponseEntity.ok(alertService.getAlertById(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        alertService.deleteAlert(id);
        return ResponseEntity.noContent().build();
    }
}
