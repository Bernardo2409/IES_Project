package deti.ua.ies.backend.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.OffsetDateTime;

@Entity
@Table(name = "audit_logs")
@Getter
@Setter
@NoArgsConstructor
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonProperty("id")
    private Long id;

    @Column(nullable = false)
    @JsonProperty("action")
    private String action; // ex: "USER_CREATED", "PASSWORD_CHANGED", "ALERT_TRIGGERED"

    @Column(name = "performed_by", nullable = false)
    @JsonProperty("performed_by")
    private String performedBy; // Email or "SYSTEM"

    @Column(name = "entity_type")
    @JsonProperty("entity_type")
    private String entityType; // ex: "USER", "ALERT"

    @Column(name = "entity_id")
    @JsonProperty("entity_id")
    private Integer entityId;

    @Column(columnDefinition = "TEXT")
    @JsonProperty("details")
    private String details;

    @Column(name = "created_at", nullable = false)
    @JsonProperty("created_at")
    private OffsetDateTime createdAt = OffsetDateTime.now();

    public AuditLog(String action, String performedBy, String entityType, Integer entityId, String details) {
        this.action = action;
        this.performedBy = performedBy;
        this.entityType = entityType;
        this.entityId = entityId;
        this.details = details;
        this.createdAt = OffsetDateTime.now();
    }
}
