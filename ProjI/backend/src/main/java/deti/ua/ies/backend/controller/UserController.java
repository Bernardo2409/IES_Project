package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.RegisterRequest;
import deti.ua.ies.backend.model.User;
import deti.ua.ies.backend.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public List<User> getAll() {
        return userService.getAllUsers();
    }

    @PostMapping
    public ResponseEntity<User> create(@RequestBody User user) {
        return ResponseEntity.ok(userService.saveUser(user));
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getById(@PathVariable Integer id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<User> update(@PathVariable Integer id, @RequestBody User user) {
        return ResponseEntity.ok(userService.updateUser(id, user));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        try {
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
        return userService.findByEmail(email)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(404).body(Map.of("message", "User profile not found.")));
    }

    @PutMapping("/{id}/heartbeat")
    public ResponseEntity<Void> heartbeat(@PathVariable Integer id) {
        User user = userService.getUserById(id);
        user.setLastActiveAt(java.time.OffsetDateTime.now());
        userService.updateUser(id, user);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/active")
    public List<User> getActiveUsers() {
        // Increased to 70 minutes to account for GMT/WEST timezone differences
        java.time.OffsetDateTime threshold = java.time.OffsetDateTime.now().minusMinutes(70);
        return userService.getAllUsers().stream()
                .filter(u -> u.getLastActiveAt() != null && u.getLastActiveAt().isAfter(threshold))
                .toList();
    }
}
