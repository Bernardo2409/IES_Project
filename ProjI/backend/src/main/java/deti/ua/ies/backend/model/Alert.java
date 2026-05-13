package deti.ua.ies.backend.model;

import com.fasterxml.jackson.annotation.JsonProperty;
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
    @JsonProperty("id")
    private Integer id;

    @Column(name = "user_id", nullable = false)
    @JsonProperty("user_id")
    private Integer userId;

    @Column(name = "reading_id")
    @JsonProperty("reading_id")
    private Integer readingId;

    @Column(name = "alert_type", nullable = false)
    @JsonProperty("alert_type")
    private String alertType;

    @JsonProperty("message")
    private String message;

    @Column(name = "triggered_at", nullable = false, updatable = false, insertable = false)
    @JsonProperty("triggered_at")
    private OffsetDateTime triggeredAt;
}
