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
        contact.setId(null); // always create, never overwrite an existing record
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
        StringBuilder details = new StringBuilder("Emergency Contact Update: ");
        boolean changed = false;

        if (newContact.getFirstName() != null && !newContact.getFirstName().equals(existing.getFirstName())) {
            details.append("FirstName (").append(existing.getFirstName()).append(" -> ").append(newContact.getFirstName()).append("), ");
            existing.setFirstName(newContact.getFirstName());
            changed = true;
        }
        if (newContact.getLastName() != null && !newContact.getLastName().equals(existing.getLastName())) {
            details.append("LastName (").append(existing.getLastName()).append(" -> ").append(newContact.getLastName()).append("), ");
            existing.setLastName(newContact.getLastName());
            changed = true;
        }
        if (newContact.getEmail() != null && !newContact.getEmail().equals(existing.getEmail())) {
            details.append("Email (").append(existing.getEmail()).append(" -> ").append(newContact.getEmail()).append("), ");
            existing.setEmail(newContact.getEmail());
            changed = true;
        }
        
        existing.setUserId(newContact.getUserId());
        existing.setRelationship(newContact.getRelationship());
        
        EmergencyContact updated = repository.save(existing);
        
        if (changed) {
            auditLogService.log("EMERGENCY_CONTACT_UPDATED", userEmail, "EMERGENCY_CONTACT", updated.getId(), details.toString());
        }
        return updated;
    }

    private String getUserEmail(Integer userId) {
        return userRepository.findById(userId)
            .map(u -> u.getEmail())
            .orElse("SYSTEM");
    }
}
