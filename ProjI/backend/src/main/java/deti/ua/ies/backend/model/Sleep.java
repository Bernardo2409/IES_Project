package deti.ua.ies.backend.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.OffsetDateTime;

@Entity
@Table(name = "sleep")
@Getter
@Setter
@NoArgsConstructor
public class Sleep {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonProperty("id")
    private Integer id;

    @Column(name = "user_id", nullable = false)
    @JsonProperty("user_id")
    private Integer userId;

    @Column(name = "sleep_date", nullable = false)
    @JsonProperty("sleep_date")
    private LocalDate sleepDate;

    @Column(name = "fell_asleep_at", nullable = false)
    @JsonProperty("fell_asleep_at")
    private OffsetDateTime fellAsleepAt;

    @Column(name = "woke_up_at", nullable = false)
    @JsonProperty("woke_up_at")
    private OffsetDateTime wokeUpAt;

    @Column(name = "duration_minutes", nullable = false)
    @JsonProperty("duration_minutes")
    private Integer durationMinutes;

    @Column(name = "light_minutes")
    @JsonProperty("light_minutes")
    private Integer lightMinutes;

    @Column(name = "deep_minutes")
    @JsonProperty("deep_minutes")
    private Integer deepMinutes;

    @Column(name = "rem_minutes")
    @JsonProperty("rem_minutes")
    private Integer remMinutes;

    @Column(name = "awake_minutes")
    @JsonProperty("awake_minutes")
    private Integer awakeMinutes;

    @Column(name = "sleep_score")
    @JsonProperty("sleep_score")
    private Integer sleepScore;

    @Column(name = "recovery_signals", columnDefinition = "text")
    @JsonProperty("recovery_signals")
    private String recoverySignals;

    @Column(name = "created_at", nullable = false, updatable = false)
    @JsonProperty("created_at")
    private OffsetDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (createdAt == null) {
            createdAt = OffsetDateTime.now();
        }
    }
}
