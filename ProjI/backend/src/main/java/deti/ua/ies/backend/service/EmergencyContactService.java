package deti.ua.ies.backend.service;

import deti.ua.ies.backend.model.EmergencyContact;
import deti.ua.ies.backend.repository.EmergencyContactRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import deti.ua.ies.backend.exception.ResourceNotFoundException;

@Service
public class EmergencyContactService {

    private final EmergencyContactRepository repository;

    public EmergencyContactService(EmergencyContactRepository repository) {
        this.repository = repository;
    }

    public List<EmergencyContact> getContactsByUserId(Integer userId) {
        return repository.findByUserId(userId);
    }

    public EmergencyContact saveContact(EmergencyContact contact) {
        return repository.save(contact);
    }

    public void deleteContact(Integer id) {
        repository.deleteById(id);
    }

    public EmergencyContact getById(Integer id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Emergency contact not found with id: " + id));
    }

    public EmergencyContact updateContact(Integer id, EmergencyContact newContact) {
    EmergencyContact existing = getById(id);
    existing.setUserId(newContact.getUserId());
    existing.setFirstName(newContact.getFirstName());
    existing.setLastName(newContact.getLastName());
    existing.setRelationship(newContact.getRelationship());
    existing.setEmail(newContact.getEmail());
    return repository.save(existing);
}

}
