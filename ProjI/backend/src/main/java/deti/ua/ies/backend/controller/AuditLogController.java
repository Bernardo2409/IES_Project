package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.AuditLog;
import deti.ua.ies.backend.service.AuditLogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/audit-logs")
public class AuditLogController {

    @Autowired
    private AuditLogService auditLogService;

    @GetMapping
    @PreAuthorize("hasRole('admin')")
    public List<AuditLog> getAuditLogs() {
        return auditLogService.getAllLogs();
    }

    @org.springframework.web.bind.annotation.DeleteMapping
    @PreAuthorize("hasRole('admin')")
    public void clearAuditLogs() {
        auditLogService.deleteAllLogs();
    }
}
