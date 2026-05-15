package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.Notification;
import deti.ua.ies.backend.security.AuthorizationService;
import deti.ua.ies.backend.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final AuthorizationService authorizationService;

    public NotificationController(NotificationService notificationService, AuthorizationService authorizationService) {
        this.notificationService = notificationService;
        this.authorizationService = authorizationService;
    }

    @PostMapping("/send-email")
    public ResponseEntity<Void> sendEmail(@AuthenticationPrincipal Jwt jwt, @RequestBody Map<String, Object> templateParams) {
        Object userId = templateParams.get("user_id");
        if (userId instanceof Number number) {
            authorizationService.requireSelfOrAdmin(jwt, number.intValue());
        } else {
            authorizationService.requireAdmin(jwt);
        }
        notificationService.sendEmail(templateParams);
        return ResponseEntity.ok().build();
    }

    @PostMapping
    public ResponseEntity<Notification> create(@AuthenticationPrincipal Jwt jwt, @RequestBody Notification notification) {
        authorizationService.requireSelfOrAdmin(jwt, notification.getUserId());
        return ResponseEntity.ok(notificationService.saveNotification(notification));
    }

    @GetMapping
    public List<Notification> getNotifications(@AuthenticationPrincipal Jwt jwt, @RequestParam(required = false) Integer userId) {
        if (userId != null) {
            authorizationService.requireSelfOrAdmin(jwt, userId);
            return notificationService.getNotificationsByUserId(userId);
        }
        authorizationService.requireAdmin(jwt);
        return notificationService.getAllNotifications();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Notification> getById(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        Notification notification = notificationService.getNotificationById(id);
        authorizationService.requireSelfOrAdmin(jwt, notification.getUserId());
        return ResponseEntity.ok(notification);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        Notification notification = notificationService.getNotificationById(id);
        authorizationService.requireSelfOrAdmin(jwt, notification.getUserId());
        notificationService.deleteNotification(id);
        return ResponseEntity.noContent().build();
    }
}
