package deti.ua.ies.backend.controller;

import deti.ua.ies.backend.model.User;
import deti.ua.ies.backend.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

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