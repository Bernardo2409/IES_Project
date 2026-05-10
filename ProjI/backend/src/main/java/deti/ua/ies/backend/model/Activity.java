package deti.ua.ies.backend.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

@Entity
@Table(name = "activities")
@Getter
@Setter
@NoArgsConstructor
public class Activity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonProperty("id")
    private Integer id;

    @Column(name = "user_id", nullable = false)
    @JsonProperty("user_id")
    private Integer userId;

    @Column(name = "activity_type", nullable = false)
    @JsonProperty("activity_type")
    private String activityType;

    @Column(name = "custom_name")
    @JsonProperty("custom_name")
    private String customName;

    @Column(name = "started_at", nullable = false)
    @JsonProperty("started_at")
    private OffsetDateTime startedAt;

    @Column(name = "ended_at")
    @JsonProperty("ended_at")
    private OffsetDateTime endedAt;

    @Column(name = "calories_burned")
    @JsonProperty("calories_burned")
    private BigDecimal caloriesBurned;

    @Column(name = "distance_km")
    @JsonProperty("distance_km")
    private BigDecimal distanceKm;

    @Column(name = "avg_heart_rate")
    @JsonProperty("avg_heart_rate")
    private Integer avgHeartRate;

    @JsonProperty("steps")
    private Integer steps;
}
