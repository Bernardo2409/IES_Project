package deti.ua.ies.backend.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

@Entity
@Table(name = "reading")
@Getter 
@Setter 
@NoArgsConstructor

public class Reading {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "user_id", nullable = false)
    private Integer userId;

    @Column(name = "activity_id")
    private Integer activityId;

    @Column(name = "reading_type", nullable = false)
    private String readingType; // Ou usar um Enum para maior segurança

    @Column(name = "source_mode", nullable = false)
    private String sourceMode = "continuous";

    @Column(name = "measured_at", nullable = false)
    private OffsetDateTime measuredAt;

    @Column(nullable = false)
    private BigDecimal value;
}