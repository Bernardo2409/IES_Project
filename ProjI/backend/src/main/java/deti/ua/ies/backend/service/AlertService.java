package deti.ua.ies.backend.service;

import deti.ua.ies.backend.model.Alert;
import deti.ua.ies.backend.repository.AlertRepository;
import deti.ua.ies.backend.repository.UserRepository;
import deti.ua.ies.backend.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AlertService {

    private final AlertRepository alertRepository;
    
    @org.springframework.beans.factory.annotation.Autowired
    private AuditLogService auditLogService;
    
    @org.springframework.beans.factory.annotation.Autowired
    private UserRepository userRepository;

    public AlertService(AlertRepository alertRepository) {
        this.alertRepository = alertRepository;
    }

    public Alert saveAlert(Alert alert) {
        alert.setId(null); // always create, never overwrite an existing record
        Alert saved = alertRepository.save(alert);
        String userEmail = userRepository.findById(saved.getUserId()).map(u -> u.getEmail()).orElse("SYSTEM");
        auditLogService.log("ALERT_TRIGGERED", "SYSTEM", "ALERT", saved.getId(), 
            "Alert type " + saved.getAlertType() + " triggered for user: " + userEmail);
        return saved;
    }

    public List<Alert> getAllAlerts(Integer limit) {
        return alertRepository.findAll(org.springframework.data.domain.PageRequest.of(0, limit, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "triggeredAt"))).getContent();
    }

    public Alert getAlertById(Integer id) {
        return alertRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Alert not found with id: " + id));
    }

    public List<Alert> getAlertsByUserId(Integer userId, Integer limit) {
        return alertRepository.findByUserId(userId, org.springframework.data.domain.PageRequest.of(0, limit, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "triggeredAt")));
    }

    public List<Alert> getAlertsByUserAndType(Integer userId, String alertType, Integer limit) {
        return alertRepository.findByUserIdAndAlertType(userId, alertType, org.springframework.data.domain.PageRequest.of(0, limit, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "triggeredAt")));
    }

    public void deleteAlert(Integer id) {
        if (!alertRepository.existsById(id)) {
            throw new ResourceNotFoundException("Cannot delete: Alert not found with id: " + id);
        }
        alertRepository.deleteById(id);
    }
}
