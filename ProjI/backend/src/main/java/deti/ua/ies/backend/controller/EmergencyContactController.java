package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.EmergencyContact;
import deti.ua.ies.backend.security.AuthorizationService;
import deti.ua.ies.backend.service.EmergencyContactService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin
@RequestMapping("/api/emergency-contacts")
public class EmergencyContactController {

    private final EmergencyContactService service;
    private final AuthorizationService authorizationService;

    public EmergencyContactController(EmergencyContactService service, AuthorizationService authorizationService) {
        this.service = service;
        this.authorizationService = authorizationService;
    }

    @GetMapping("/user/{userId}")
    public List<EmergencyContact> getByUser(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer userId) {
        authorizationService.requireSelfOrAdmin(jwt, userId);
        return service.getContactsByUserId(userId);
    }

    @PostMapping
    public ResponseEntity<EmergencyContact> create(@AuthenticationPrincipal Jwt jwt, @RequestBody EmergencyContact contact) {
        authorizationService.requireSelfOrAdmin(jwt, contact.getUserId());
        return ResponseEntity.ok(service.saveContact(contact));
    }

    @GetMapping("/{id}")
    public ResponseEntity<EmergencyContact> getById(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        EmergencyContact contact = service.getById(id);
        authorizationService.requireSelfOrAdmin(jwt, contact.getUserId());
        return ResponseEntity.ok(contact);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        EmergencyContact contact = service.getById(id);
        authorizationService.requireSelfOrAdmin(jwt, contact.getUserId());
        service.deleteContact(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<EmergencyContact> update(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id, @RequestBody EmergencyContact contact) {
        EmergencyContact existing = service.getById(id);
        authorizationService.requireSelfOrAdmin(jwt, existing.getUserId());
        if (contact.getUserId() != null) {
            authorizationService.requireSelfOrAdmin(jwt, contact.getUserId());
        }
        return ResponseEntity.ok(service.updateContact(id, contact));
}
}
