package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.EmergencyContact;
import deti.ua.ies.backend.service.EmergencyContactService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin
@RequestMapping("/api/emergency-contacts")
public class EmergencyContactController {

    private final EmergencyContactService service;

    public EmergencyContactController(EmergencyContactService service) {
        this.service = service;
    }

    @GetMapping("/user/{userId}")
    public List<EmergencyContact> getByUser(@PathVariable Integer userId) {
        return service.getContactsByUserId(userId);
    }

    @PostMapping
    public ResponseEntity<EmergencyContact> create(@RequestBody EmergencyContact contact) {
        return ResponseEntity.ok(service.saveContact(contact));
    }

    @GetMapping("/{id}")
    public ResponseEntity<EmergencyContact> getById(@PathVariable Integer id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        service.deleteContact(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<EmergencyContact> update(@PathVariable Integer id, @RequestBody EmergencyContact contact) {
        return ResponseEntity.ok(service.updateContact(id, contact));
}
}
