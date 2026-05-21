package deti.ua.ies.backend.service;

import deti.ua.ies.backend.model.EmergencyContact;
import deti.ua.ies.backend.repository.EmergencyContactRepository;
import deti.ua.ies.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import deti.ua.ies.backend.exception.ResourceNotFoundException;

@Service
public class EmergencyContactService {

    private final EmergencyContactRepository repository;
    
    @org.springframework.beans.factory.annotation.Autowired
    private AuditLogService auditLogService;
    
    @org.springframework.beans.factory.annotation.Autowired
    private UserRepository userRepository;

    public EmergencyContactService(EmergencyContactRepository repository) {
        this.repository = repository;
    }

    public List<EmergencyContact> getContactsByUserId(Integer userId) {
        return repository.findByUserId(userId);
    }

    public EmergencyContact saveContact(EmergencyContact contact) {
        EmergencyContact saved = repository.save(contact);
        String userEmail = getUserEmail(saved.getUserId());
        auditLogService.log("EMERGENCY_CONTACT_ADDED", userEmail, "EMERGENCY_CONTACT", saved.getId(), 
            "Added contact: " + saved.getFirstName() + " " + saved.getLastName());
        return saved;
    }

    public void deleteContact(Integer id) {
        EmergencyContact contact = getById(id);
        String userEmail = getUserEmail(contact.getUserId());
        repository.deleteById(id);
        auditLogService.log("EMERGENCY_CONTACT_DELETED", userEmail, "EMERGENCY_CONTACT", id, 
            "Deleted contact: " + contact.getFirstName() + " " + contact.getLastName());
    }

    public EmergencyContact getById(Integer id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Emergency contact not found with id: " + id));
    }

    public EmergencyContact updateContact(Integer id, EmergencyContact newContact) {
        EmergencyContact existing = getById(id);
        String userEmail = getUserEmail(existing.getUserId());
        String oldName = existing.getFirstName() + " " + existing.getLastName();
        
        existing.setUserId(newContact.getUserId());
        existing.setFirstName(newContact.getFirstName());
        existing.setLastName(newContact.getLastName());
        existing.setRelationship(newContact.getRelationship());
        existing.setEmail(newContact.getEmail());
        
        EmergencyContact updated = repository.save(existing);
        String newName = updated.getFirstName() + " " + updated.getLastName();
        
        auditLogService.log("EMERGENCY_CONTACT_UPDATED", userEmail, "EMERGENCY_CONTACT", updated.getId(), 
            "Updated contact: " + oldName + " -> " + newName);
        return updated;
    }

    private String getUserEmail(Integer userId) {
        return userRepository.findById(userId)
            .map(u -> u.getEmail())
            .orElse("SYSTEM");
    }
}
