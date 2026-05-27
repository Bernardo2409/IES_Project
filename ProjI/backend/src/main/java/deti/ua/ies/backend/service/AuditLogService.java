package deti.ua.ies.backend.service;

import deti.ua.ies.backend.model.AuditLog;
import deti.ua.ies.backend.repository.AuditLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuditLogService {

    @Autowired
    private AuditLogRepository auditLogRepository;

    public void log(String action, String performedBy, String entityType, Integer entityId, String details) {
        AuditLog log = new AuditLog(action, performedBy, entityType, entityId, details);
        auditLogRepository.save(log);
    }

    public List<AuditLog> getAllLogs() {
        return auditLogRepository.findAllByOrderByCreatedAtDesc();
    }

    public void deleteAllLogs() {
        auditLogRepository.deleteAll();
    }
}
