package deti.ua.ies.backend.service;

import deti.ua.ies.backend.model.Notification;
import deti.ua.ies.backend.repository.NotificationRepository;
import deti.ua.ies.backend.repository.UserRepository;
import deti.ua.ies.backend.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final RestTemplate restTemplate;
    
    @org.springframework.beans.factory.annotation.Autowired
    private AuditLogService auditLogService;
    
    @org.springframework.beans.factory.annotation.Autowired
    private UserRepository userRepository;

    @Value("${emailjs.service_id}")
    private String serviceId;

    @Value("${emailjs.template_id}")
    private String templateId;

    @Value("${emailjs.public_key}")
    private String publicKey;

    @Value("${emailjs.private_key}")
    private String privateKey;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
        this.restTemplate = new RestTemplate();
    }

    public void sendEmail(Map<String, Object> templateParams) {
        String url = "https://api.emailjs.com/api/v1.0/email/send";

        Map<String, Object> payload = new HashMap<>();
        payload.put("service_id", serviceId);
        payload.put("template_id", templateId);
        payload.put("user_id", publicKey);
        payload.put("accessToken", privateKey);
        payload.put("template_params", templateParams);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(payload, headers);

        try {
            System.out.println("[EmailJS] Attempting to send email to: " + templateParams.get("to_email"));
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);
            System.out.println("[EmailJS] Status: " + response.getStatusCode());
            System.out.println("[EmailJS] Body: " + response.getBody());
        } catch (org.springframework.web.client.HttpClientErrorException | org.springframework.web.client.HttpServerErrorException e) {
            System.err.println("[EmailJS] HTTP Error: " + e.getStatusCode());
            System.err.println("[EmailJS] Response Body: " + e.getResponseBodyAsString());
        } catch (Exception e) {
            System.err.println("[EmailJS] Unexpected Error: " + e.getMessage());
            e.printStackTrace();
        }
    }

    public Notification saveNotification(Notification notification) {
        notification.setId(null); // always create, never overwrite an existing record
        Notification saved = notificationRepository.save(notification);
        String userEmail = userRepository.findById(saved.getUserId()).map(u -> u.getEmail()).orElse("SYSTEM");
        auditLogService.log("NOTIFICATION_SENT", "SYSTEM", "NOTIFICATION", saved.getId(), 
            "Notification sent to: " + saved.getEmailContact() + " for user: " + userEmail);
        return saved;
    }

    public List<Notification> getAllNotifications() {
        return notificationRepository.findAll();
    }

    public Notification getNotificationById(Integer id) {
        return notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found with id: " + id));
    }

    public List<Notification> getNotificationsByUserId(Integer userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public void deleteNotification(Integer id) {
        if (!notificationRepository.existsById(id)) {
            throw new ResourceNotFoundException("Cannot delete: Notification not found with id: " + id);
        }
        notificationRepository.deleteById(id);
    }
}
