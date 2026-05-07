package deti.ua.ies.backend.model;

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
    private Integer id;

    @Column(name = "user_id", nullable = false)
    private Integer userId;

    @Column(name = "sleep_date", nullable = false)
    private LocalDate sleepDate;

    @Column(name = "fell_asleep_at", nullable = false)
    private OffsetDateTime fellAsleepAt;

    @Column(name = "woke_up_at", nullable = false)
    private OffsetDateTime wokeUpAt;

    @Column(name = "duration_minutes", nullable = false)
    private Integer durationMinutes;

    @Column(name = "light_minutes")
    private Integer lightMinutes;

    @Column(name = "deep_minutes")
    private Integer deepMinutes;

    @Column(name = "rem_minutes")
    private Integer remMinutes;

    @Column(name = "awake_minutes")
    private Integer awakeMinutes;

    @Column(name = "sleep_score")
    private Integer sleepScore;

    @Column(name = "created_at", nullable = false, updatable = false,
            insertable = false)
    private OffsetDateTime createdAt;
}
