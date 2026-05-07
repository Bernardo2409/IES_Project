package deti.ua.ies.backend.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.OffsetDateTime;

@Entity
@Table(name = "alerts")
@Getter
@Setter
@NoArgsConstructor
public class Alert {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "user_id", nullable = false)
    private Integer userId;

    @Column(name = "reading_id")
    private Integer readingId;

    @Column(name = "alert_type", nullable = false)
    private String alertType;

    private String message;

    @Column(name = "triggered_at", nullable = false, updatable = false, insertable = false)
    private OffsetDateTime triggeredAt;
}
