package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.Alert;
import deti.ua.ies.backend.security.AuthorizationService;
import deti.ua.ies.backend.service.AlertService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin
@RequestMapping("/api/alerts")
public class AlertController {

    private final AlertService alertService;
    private final AuthorizationService authorizationService;

    public AlertController(AlertService alertService, AuthorizationService authorizationService) {
        this.alertService = alertService;
        this.authorizationService = authorizationService;
    }

    @PostMapping
    public ResponseEntity<Alert> create(@AuthenticationPrincipal Jwt jwt, @RequestBody Alert alert) {
        authorizationService.requireSelfOrAdmin(jwt, alert.getUserId());
        return ResponseEntity.ok(alertService.saveAlert(alert));
    }

    @GetMapping
    public List<Alert> getAlerts(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) Integer userId,
            @RequestParam(required = false) String type,
            @RequestParam(defaultValue = "100") Integer limit) {

        if (userId != null && type != null) {
            authorizationService.requireSelfOrAdmin(jwt, userId);
            return alertService.getAlertsByUserAndType(userId, type, limit);
        } else if (userId != null) {
            authorizationService.requireSelfOrAdmin(jwt, userId);
            return alertService.getAlertsByUserId(userId, limit);
        }

        authorizationService.requireAdmin(jwt);
        return alertService.getAllAlerts(limit);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Alert> getById(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        Alert alert = alertService.getAlertById(id);
        authorizationService.requireSelfOrAdmin(jwt, alert.getUserId());
        return ResponseEntity.ok(alert);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        Alert alert = alertService.getAlertById(id);
        authorizationService.requireSelfOrAdmin(jwt, alert.getUserId());
        alertService.deleteAlert(id);
        return ResponseEntity.noContent().build();
    }
}
