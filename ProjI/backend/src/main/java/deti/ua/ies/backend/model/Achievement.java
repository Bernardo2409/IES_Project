package deti.ua.ies.backend.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "achievements")
@Getter
@Setter
@NoArgsConstructor
public class Achievement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonProperty("id")
    private Integer id;

    @Column(name = "user_id", nullable = false)
    @JsonProperty("user_id")
    private Integer userId;

    @Column(name = "achieve_day")
    @JsonProperty("achieve_day")
    private LocalDate achieveDay;

    @Column(name = "achieve_type")
    @JsonProperty("achieve_type")
    private String achieveType;

    @JsonProperty("description")
    private String description;

    @JsonProperty("value")
    private Integer value;
}
