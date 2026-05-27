package deti.ua.ies.backend.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.OffsetDateTime;

@Entity
@Table(name = "users")
@Getter 
@Setter 
@NoArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonProperty("id")
    private Integer id;

    @Column(nullable = false, unique = true)
    @JsonProperty("username")
    private String username;

    @Column(name = "first_name", nullable = false)
    @JsonProperty("first_name")
    private String firstName;

    @Column(name = "last_name", nullable = false)
    @JsonProperty("last_name")
    private String lastName;

    @Column(nullable = false, unique = true)
    @JsonProperty("email")
    private String email;

    @Column(name = "birth_date", nullable = false)
    @JsonProperty("birth_date")
    private LocalDate birthDate;

    @JsonProperty("age")
    private Integer age;

    @Column(name = "created_at", nullable = false, updatable = false)
    @JsonProperty("created_at")
    private OffsetDateTime createdAt = OffsetDateTime.now();

    @Column(name = "updated_at", nullable = false)
    @JsonProperty("updated_at")
    private OffsetDateTime updatedAt = OffsetDateTime.now();

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = OffsetDateTime.now();
    }

    @Column(name = "heart_rate_min")
    @JsonProperty("heart_rate_min")
    private Integer heartRateMin;

    @Column(name = "heart_rate_max")
    @JsonProperty("heart_rate_max")
    private Integer heartRateMax;

    @Column(name = "weekly_steps_goal")
    @JsonProperty("weekly_steps_goal")
    private Integer weeklyStepsGoal = 70000;

    @Column(name = "weekly_calories_goal")
    @JsonProperty("weekly_calories_goal")
    private Integer weeklyCaloriesGoal = 5000;

    @Column(name = "weekly_active_minutes_goal")
    @JsonProperty("weekly_active_minutes_goal")
    private Integer weeklyActiveMinutesGoal = 180;

    @Column(name = "last_active_at")
    @JsonProperty("last_active_at")
    private OffsetDateTime lastActiveAt;

    @Column(name = "avatar_url")
    @JsonProperty("avatar_url")
    private String avatarUrl;
}