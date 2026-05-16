package deti.ua.ies.backend.service;

import deti.ua.ies.backend.model.RegisterRequest;
import deti.ua.ies.backend.model.User;
import deti.ua.ies.backend.repository.UserRepository;
import deti.ua.ies.backend.exception.ResourceNotFoundException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class UserService {

    private static final int MIN_PASSWORD_LENGTH = 6;

    @Value("${keycloak.base-url}")
    private String keycloakBaseUrl;

    @Value("${keycloak.realm}")
    private String keycloakRealm;

    @Value("${keycloak.admin-user}")
    private String keycloakAdminUser;

    @Value("${keycloak.admin-password}")
    private String keycloakAdminPassword;

    @Value("${keycloak.client-id}")
    private String clientId;

    @Value("${keycloak.client-secret}")
    private String clientSecret;

    private final UserRepository userRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final RestClient restClient = RestClient.create();

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User saveUser(User user) {
        return userRepository.save(user);
    }

    public User getUserById(Integer id) {
        return userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }

    public void deleteUser(Integer id) {
        userRepository.deleteById(id);
    }

    public User updateUser(Integer id, User newUser) {
        User existing = getUserById(id);
        
        if (newUser.getFirstName() != null) existing.setFirstName(newUser.getFirstName());
        if (newUser.getLastName() != null) existing.setLastName(newUser.getLastName());
        if (newUser.getEmail() != null) existing.setEmail(newUser.getEmail());
        
        if (newUser.getBirthDate() != null) {
            existing.setBirthDate(newUser.getBirthDate());
            
            // Recalcula a idade
            existing.setAge(java.time.Period.between(newUser.getBirthDate(), java.time.LocalDate.now()).getYears());
            
            calculateAndSetSafeHeartRate(existing);
        }
        
        if (newUser.getWeeklyStepsGoal() != null) existing.setWeeklyStepsGoal(newUser.getWeeklyStepsGoal());
        if (newUser.getWeeklyCaloriesGoal() != null) existing.setWeeklyCaloriesGoal(newUser.getWeeklyCaloriesGoal());
        if (newUser.getWeeklyActiveMinutesGoal() != null) existing.setWeeklyActiveMinutesGoal(newUser.getWeeklyActiveMinutesGoal());

        return userRepository.save(existing);
    }

    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public User registerUser(User user) {
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Email already registered: " + user.getEmail());
        }

        if (user.getBirthDate() != null) {
            user.setAge(java.time.Period.between(user.getBirthDate(), java.time.LocalDate.now()).getYears());
        }
        
        calculateAndSetSafeHeartRate(user);

        return userRepository.save(user);

    }

    public User registerWithKeycloak(RegisterRequest request) {
        if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
            throw new IllegalArgumentException("Password is required.");
        }
        if (request.getPassword().length() < MIN_PASSWORD_LENGTH) {
            throw new IllegalArgumentException("Password must be at least " + MIN_PASSWORD_LENGTH + " characters long.");
        }
        
        String adminToken = fetchAdminToken();
        createKeycloakUser(adminToken, request);

        User user = new User();
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setBirthDate(LocalDate.parse(request.getBirthDate()));

        return registerUser(user);
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> loginProxy(String username, String password) {
        MultiValueMap<String, String> formBody = new LinkedMultiValueMap<>();
        formBody.add("grant_type", "password");
        formBody.add("client_id", clientId);
        formBody.add("client_secret", clientSecret);
        formBody.add("username", username);
        formBody.add("password", password);

        return restClient.post()
                .uri(keycloakBaseUrl + "/realms/" + keycloakRealm + "/protocol/openid-connect/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(formBody)
                .retrieve()
                .body(Map.class);
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> refreshProxy(String refreshToken) {
        MultiValueMap<String, String> formBody = new LinkedMultiValueMap<>();
        formBody.add("grant_type", "refresh_token");
        formBody.add("client_id", clientId);
        formBody.add("client_secret", clientSecret);
        formBody.add("refresh_token", refreshToken);

        return restClient.post()
                .uri(keycloakBaseUrl + "/realms/" + keycloakRealm + "/protocol/openid-connect/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(formBody)
                .retrieve()
                .body(Map.class);
    }

    public void logoutProxy(String refreshToken) {
        MultiValueMap<String, String> formBody = new LinkedMultiValueMap<>();
        formBody.add("client_id", clientId);
        formBody.add("client_secret", clientSecret);
        formBody.add("refresh_token", refreshToken);

        restClient.post()
                .uri(keycloakBaseUrl + "/realms/" + keycloakRealm + "/protocol/openid-connect/logout")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(formBody)
                .retrieve()
                .toBodilessEntity();
    }

    @SuppressWarnings("unchecked")
    private String fetchAdminToken() {
        MultiValueMap<String, String> formBody = new LinkedMultiValueMap<>();
        formBody.add("grant_type", "password");
        formBody.add("client_id", "admin-cli");
        formBody.add("username", keycloakAdminUser);
        formBody.add("password", keycloakAdminPassword);

        Map<String, Object> tokenData = restClient.post()
                .uri(keycloakBaseUrl + "/realms/master/protocol/openid-connect/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(formBody)
                .retrieve()
                .body(Map.class);

        if (tokenData == null || !tokenData.containsKey("access_token")) {
            throw new RuntimeException("Failed to obtain admin token from Keycloak");
        }
        return (String) tokenData.get("access_token");
    }

    private void calculateAndSetSafeHeartRate(User user) {
        if (user.getAge() != null) {
            int age = user.getAge();
            
            // Fórmula de Tanaka: FCM = 208 - (0.7 * idade)
            double maxHeartRatePossible = 208 - (0.7 * age);
            
            int safeMax = (int) Math.round(maxHeartRatePossible * 0.85);
            
            // limite mínimo padrão de segurança em repouso
            int safeMin = 60; 

            user.setHeartRateMin(safeMin);
            user.setHeartRateMax(safeMax);
        }
    }

    private void createKeycloakUser(String adminToken, RegisterRequest request) {
        Map<String, Object> credential = Map.of(
                "type", "password",
                "value", request.getPassword(),
                "temporary", false
        );

        Map<String, Object> keycloakUser = Map.of(
                "username", request.getUsername(),
                "email", request.getEmail(),
                "firstName", request.getFirstName(),
                "lastName", request.getLastName(),
                "enabled", true,
                "emailVerified", true,
                "credentials", List.of(credential)
        );

        try {
            restClient.post()
                    .uri(keycloakBaseUrl + "/admin/realms/" + keycloakRealm + "/users")
                    .header("Authorization", "Bearer " + adminToken)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(keycloakUser)
                    .retrieve()
                    .toBodilessEntity();
        } catch (HttpClientErrorException e) {
            if (e.getStatusCode().value() == 409) {
                throw new IllegalArgumentException("Username or email already exists in the system.");
            }
            if (e.getStatusCode().value() == 400) {
                try {
                    String body = e.getResponseBodyAsString();
                    com.fasterxml.jackson.databind.JsonNode root = objectMapper.readTree(body);
                    com.fasterxml.jackson.databind.JsonNode node = null;

                    if (root.isArray() && root.size() > 0) {
                        node = root.get(0);
                    } else if (root.isObject()) {
                        node = root;
                    }

                    if (node != null) {
                        String errorMessage = node.has("errorMessage") ? node.get("errorMessage").asText(null) : null;
                        if ("error-invalid-length".equals(errorMessage)) {
                            String field = node.has("field") ? node.get("field").asText(null) : "field";
                            com.fasterxml.jackson.databind.JsonNode paramsNode = node.get("params");
                            if (paramsNode != null && paramsNode.isArray() && paramsNode.size() >= 3) {
                                String min = paramsNode.get(1).asText();
                                String max = paramsNode.get(2).asText();
                                throw new IllegalArgumentException(field + " must be between " + min + " and " + max + " characters.");
                            }
                        } else if (errorMessage != null) {
                            throw new IllegalArgumentException("Invalid data: " + errorMessage);
                        }
                    }
                } catch (IllegalArgumentException iae) {
                    throw iae;
                } catch (Exception ignored) {
                }
            }
            throw new RuntimeException("Keycloak user creation failed: " + e.getMessage());
        }
    }
}
