package deti.ua.ies.backend.service;

import deti.ua.ies.backend.model.Notification;
import deti.ua.ies.backend.repository.NotificationRepository;
import deti.ua.ies.backend.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final RestTemplate restTemplate;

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
        payload.put("accessToken", privateKey); // EmailJS Private Key requirement
        payload.put("template_params", templateParams);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(payload, headers);

        try {
            restTemplate.postForObject(url, entity, String.class);
        } catch (Exception e) {
            System.err.println("Error sending email via EmailJS: " + e.getMessage());
        }
    }

    public Notification saveNotification(Notification notification) {
        return notificationRepository.save(notification);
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
