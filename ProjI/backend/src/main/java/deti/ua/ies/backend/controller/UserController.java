package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.LoginRequest;
import deti.ua.ies.backend.model.RegisterRequest;
import deti.ua.ies.backend.model.User;
import deti.ua.ies.backend.security.AuthorizationService;
import deti.ua.ies.backend.security.RateLimitService;
import deti.ua.ies.backend.service.UserService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@CrossOrigin
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;
    private final AuthorizationService authorizationService;
    private final RateLimitService rateLimitService;
    private final JwtDecoder jwtDecoder;

    @Value("${app.auth.secure-cookies:false}")
    private boolean secureCookies;

    public UserController(
            UserService userService,
            AuthorizationService authorizationService,
            RateLimitService rateLimitService,
            JwtDecoder jwtDecoder) {
        this.userService = userService;
        this.authorizationService = authorizationService;
        this.rateLimitService = rateLimitService;
        this.jwtDecoder = jwtDecoder;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(HttpServletRequest servletRequest, @RequestBody LoginRequest request) {
        try {
            System.out.println("Login attempt for user: " + request.getUsername());
            rateLimitService.check("login:" + clientIp(servletRequest), 20, Duration.ofMinutes(5));
            Map<String, Object> tokenData = userService.loginProxy(request.getUsername(), request.getPassword());
            System.out.println("Login successful for user: " + request.getUsername());
            return tokenCookieResponse(tokenData);
        } catch (org.springframework.web.server.ResponseStatusException e) {
            System.err.println("Login rate limit or status exception: " + e.getMessage());
            return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", e.getReason()));
        } catch (org.springframework.web.client.HttpClientErrorException e) {
            System.err.println("Keycloak Login Error: " + e.getStatusCode() + " - " + e.getResponseBodyAsString());
            return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", "Authentication failed: " + e.getStatusText()));
        } catch (Exception e) {
            System.err.println("Internal error during login: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of(
                "message", "Internal server error during login",
                "error", e.getClass().getSimpleName(),
                "details", e.getMessage() != null ? e.getMessage() : "No message available"
            ));
        }
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(HttpServletRequest servletRequest, @RequestBody(required = false) Map<String, String> body) {
        try {
            String refreshToken = tokenFromCookieOrBody(servletRequest, body);
            return tokenCookieResponse(userService.refreshProxy(refreshToken));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("message", "Invalid refresh token"));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest servletRequest, @RequestBody(required = false) Map<String, String> body) {
        try {
            String refreshToken = tokenFromCookieOrBody(servletRequest, body);
            if (refreshToken != null && !refreshToken.isBlank()) {
                userService.logoutProxy(refreshToken);
            }
            return ResponseEntity.ok()
                    .header(HttpHeaders.SET_COOKIE, clearCookie("access_token").toString())
                    .header(HttpHeaders.SET_COOKIE, clearCookie("refresh_token").toString())
                    .build();
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .header(HttpHeaders.SET_COOKIE, clearCookie("access_token").toString())
                    .header(HttpHeaders.SET_COOKIE, clearCookie("refresh_token").toString())
                    .build();
        }
    }

    @GetMapping
    public List<User> getAll(@AuthenticationPrincipal Jwt jwt) {
        authorizationService.requireAdmin(jwt);
        return userService.getAllUsers();
    }

    @PostMapping
    public ResponseEntity<User> create(@AuthenticationPrincipal Jwt jwt, @RequestBody User user) {
        authorizationService.requireAdmin(jwt);
        return ResponseEntity.ok(userService.saveUser(user));
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getById(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        authorizationService.requireSelfOrAdmin(jwt, id);
        return ResponseEntity.ok(userService.getUserById(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        authorizationService.requireAdmin(jwt);
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<User> update(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id, @RequestBody User user) {
        authorizationService.requireSelfOrAdmin(jwt, id);
        return ResponseEntity.ok(userService.updateUser(id, user));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(HttpServletRequest servletRequest, @RequestBody RegisterRequest request) {
        try {
            rateLimitService.check("register:" + clientIp(servletRequest), 10, Duration.ofMinutes(5));
            User user = userService.registerWithKeycloak(request);
            return ResponseEntity.ok(user);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("message", e.getClass().getSimpleName() + ": " + e.getMessage()));
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> getMe(@AuthenticationPrincipal Jwt jwt) {
        String email = jwt.getClaimAsString("email");
        System.out.println("Fetching profile for email: " + email);
        Optional<User> userOpt = userService.findByEmail(email);

        if (userOpt.isPresent()) {
            System.out.println("User found in local DB: " + email);
            return ResponseEntity.ok(userOpt.get());
        }

        // Auto-sync user if it exists in Keycloak but not in local DB
        System.out.println("User not found in local DB, attempting auto-sync for: " + email);
        try {
            String username = jwt.getClaimAsString("preferred_username");
            String firstName = jwt.getClaimAsString("given_name");
            String lastName = jwt.getClaimAsString("family_name");

            User newUser = new User();
            newUser.setEmail(email);
            newUser.setUsername(username != null ? username : email);
            newUser.setFirstName(firstName != null ? firstName : "User");
            newUser.setLastName(lastName != null ? lastName : "");
            // Default birth date for synced users if not in JWT
            newUser.setBirthDate(java.time.LocalDate.of(1990, 1, 1));
            
            User saved = userService.registerUser(newUser);
            System.out.println("Auto-sync successful for: " + email + " with ID: " + saved.getId());
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            System.err.println("Auto-sync failed for: " + email + ". Error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(404).body(Map.of("message", "User profile not found and auto-sync failed."));
        }
    }

    @PutMapping("/{id}/heartbeat")
    public ResponseEntity<Void> heartbeat(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        authorizationService.requireSelfOrAdmin(jwt, id);
        User user = userService.getUserById(id);
        user.setLastActiveAt(java.time.OffsetDateTime.now());
        userService.updateUser(id, user);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/active")
    public List<Map<String, Integer>> getActiveUsers() {
        // Reduced to 2 minutes for real-time accuracy
        // The frontend sends heartbeats every 30 seconds
        java.time.OffsetDateTime threshold = java.time.OffsetDateTime.now().minusMinutes(2);
        return userService.getAllUsers().stream()
                .filter(u -> u.getLastActiveAt() != null && u.getLastActiveAt().isAfter(threshold))
                .map(u -> Map.of("id", u.getId())) // the sensors only need the id
                .toList();
    }

    private ResponseEntity<?> tokenCookieResponse(Map<String, Object> tokenData) {
        String accessToken = (String) tokenData.get("access_token");
        String refreshToken = (String) tokenData.get("refresh_token");
        long accessMaxAge = secondsFrom(tokenData.get("expires_in"), 300);
        long refreshMaxAge = secondsFrom(tokenData.get("refresh_expires_in"), 1800);

        Jwt jwt = jwtDecoder.decode(accessToken);

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, authCookie("access_token", accessToken, accessMaxAge).toString())
                .header(HttpHeaders.SET_COOKIE, authCookie("refresh_token", refreshToken, refreshMaxAge).toString())
                .body(Map.of(
                        "authenticated", true,
                        "roles", rolesFrom(jwt)
                ));
    }

    private ResponseCookie authCookie(String name, String value, long maxAgeSeconds) {
        return ResponseCookie.from(name, value)
                .httpOnly(true)
                .secure(secureCookies)
                .sameSite("Lax")
                .path("/")
                .maxAge(Duration.ofSeconds(maxAgeSeconds))
                .build();
    }

    private ResponseCookie clearCookie(String name) {
        return ResponseCookie.from(name, "")
                .httpOnly(true)
                .secure(secureCookies)
                .sameSite("Lax")
                .path("/")
                .maxAge(Duration.ZERO)
                .build();
    }

    private String tokenFromCookieOrBody(HttpServletRequest request, Map<String, String> body) {
        String cookieToken = cookieValue(request, "refresh_token");
        if (cookieToken != null && !cookieToken.isBlank()) {
            return cookieToken;
        }
        return body == null ? null : body.get("refresh_token");
    }

    private String cookieValue(HttpServletRequest request, String name) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return null;
        }
        for (Cookie cookie : cookies) {
            if (name.equals(cookie.getName())) {
                return cookie.getValue();
            }
        }
        return null;
    }

    private long secondsFrom(Object value, long fallback) {
        return value instanceof Number number ? number.longValue() : fallback;
    }

    private List<?> rolesFrom(Jwt jwt) {
        Map<String, Object> realmAccess = jwt.getClaim("realm_access");
        Object roles = realmAccess == null ? List.of() : realmAccess.get("roles");
        return roles instanceof List<?> roleList ? roleList : List.of();
    }

    private String clientIp(HttpServletRequest request) {
        String forwardedFor = request.getHeader("X-Forwarded-For");
        if (forwardedFor != null && !forwardedFor.isBlank()) {
            return forwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
