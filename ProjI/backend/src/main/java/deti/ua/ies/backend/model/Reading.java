package deti.ua.ies.backend.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

@Entity
@Table(name = "readings")
@Getter 
@Setter 
@NoArgsConstructor
@ToString
public class Reading {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonProperty("id")
    private Integer id;

    @Column(name = "user_id", nullable = false)
    @JsonProperty("user_id")
    private Integer userId;

    @Column(name = "activity_id")
    @JsonProperty("activity_id")
    private Integer activityId;

    @Column(name = "reading_type", nullable = false)
    @JsonProperty("reading_type")
    private String readingType; // Ou usar um Enum para maior segurança

    @Column(name = "measured_at", nullable = false)
    @JsonProperty("measured_at")
    private OffsetDateTime measuredAt;

    @Column(nullable = false)
    @JsonProperty("value")
    private BigDecimal value;
}