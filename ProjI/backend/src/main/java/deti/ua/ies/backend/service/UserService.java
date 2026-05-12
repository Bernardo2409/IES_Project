package deti.ua.ies.backend.service;

import deti.ua.ies.backend.model.RegisterRequest;
import deti.ua.ies.backend.model.User;
import deti.ua.ies.backend.repository.UserRepository;
import deti.ua.ies.backend.exception.ResourceNotFoundException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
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

    private static final String KEYCLOAK_BASE       = "http://keycloak:8080";
    private static final String KEYCLOAK_REALM      = "ies-evoblast";
    private static final String KEYCLOAK_ADMIN_USER = "admin";
    private static final String KEYCLOAK_ADMIN_PASS = "admin";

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
        if (newUser.getBirthDate() != null) existing.setBirthDate(newUser.getBirthDate());
        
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
        return userRepository.save(user);
    }

    public User registerWithKeycloak(RegisterRequest request) {
        if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
            throw new IllegalArgumentException("Password is required.");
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
        String formBody = "grant_type=password"
                + "&client_id=" + clientId
                + "&client_secret=" + clientSecret
                + "&username=" + username
                + "&password=" + password;

        return restClient.post()
                .uri(KEYCLOAK_BASE + "/realms/" + KEYCLOAK_REALM + "/protocol/openid-connect/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(formBody)
                .retrieve()
                .body(Map.class);
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> refreshProxy(String refreshToken) {
        String formBody = "grant_type=refresh_token"
                + "&client_id=" + clientId
                + "&client_secret=" + clientSecret
                + "&refresh_token=" + refreshToken;

        return restClient.post()
                .uri(KEYCLOAK_BASE + "/realms/" + KEYCLOAK_REALM + "/protocol/openid-connect/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(formBody)
                .retrieve()
                .body(Map.class);
    }

    public void logoutProxy(String refreshToken) {
        String formBody = "client_id=" + clientId
                + "&client_secret=" + clientSecret
                + "&refresh_token=" + refreshToken;

        restClient.post()
                .uri(KEYCLOAK_BASE + "/realms/" + KEYCLOAK_REALM + "/protocol/openid-connect/logout")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(formBody)
                .retrieve()
                .toBodilessEntity();
    }

    @SuppressWarnings("unchecked")
    private String fetchAdminToken() {
        String formBody = "grant_type=password"
                + "&client_id=admin-cli"
                + "&username=" + KEYCLOAK_ADMIN_USER
                + "&password=" + KEYCLOAK_ADMIN_PASS;

        Map<String, Object> tokenData = restClient.post()
                .uri(KEYCLOAK_BASE + "/realms/master/protocol/openid-connect/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(formBody)
                .retrieve()
                .body(Map.class);

        if (tokenData == null || !tokenData.containsKey("access_token")) {
            throw new RuntimeException("Failed to obtain admin token from Keycloak");
        }
        return (String) tokenData.get("access_token");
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
                    .uri(KEYCLOAK_BASE + "/admin/realms/" + KEYCLOAK_REALM + "/users")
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
                    Object errorObj = objectMapper.readValue(body, Object.class);
                    Map<String, Object> errorMap = null;
                    
                    if (errorObj instanceof List) {
                        @SuppressWarnings("unchecked")
                        List<Map<String, Object>> errorList = (List<Map<String, Object>>) errorObj;
                        if (!errorList.isEmpty()) {
                            errorMap = errorList.get(0);
                        }
                    } else if (errorObj instanceof Map) {
                        @SuppressWarnings("unchecked")
                        Map<String, Object> mapObj = (Map<String, Object>) errorObj;
                        errorMap = mapObj;
                    }

                    if (errorMap != null) {
                        String errorMessage = (String) errorMap.get("errorMessage");
                        if ("error-invalid-length".equals(errorMessage)) {
                            String field = (String) errorMap.get("field");
                            @SuppressWarnings("unchecked")
                            List<Object> params = (List<Object>) errorMap.get("params");
                            if (params != null && params.size() >= 3) {
                                throw new IllegalArgumentException(field + " must be between " + params.get(1) + " and " + params.get(2) + " characters.");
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