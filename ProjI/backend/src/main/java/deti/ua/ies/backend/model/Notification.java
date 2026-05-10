package deti.ua.ies.backend.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.OffsetDateTime;

@Entity
@Table(name = "notifications")
@Getter
@Setter
@NoArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonProperty("id")
    private Integer id;

    @Column(name = "user_id", nullable = false)
    @JsonProperty("user_id")
    private Integer userId;

    @Column(name = "email_contact", nullable = false)
    @JsonProperty("email_contact")
    private String emailContact;

    @JsonProperty("message")
    private String message;

    @Column(name = "created_at", nullable = false, updatable = false, insertable = false)
    @JsonProperty("created_at")
    private OffsetDateTime createdAt;
}
