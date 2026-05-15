package deti.ua.ies.backend.security;

import deti.ua.ies.backend.model.User;
import deti.ua.ies.backend.service.UserService;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class AuthorizationService {

    private final UserService userService;

    public AuthorizationService(UserService userService) {
        this.userService = userService;
    }

    public User currentUser(Jwt jwt) {
        if (jwt == null) {
            throw new AccessDeniedException("Authentication is required.");
        }

        String email = jwt.getClaimAsString("email");
        if (email == null || email.isBlank()) {
            throw new AccessDeniedException("Authenticated token has no email claim.");
        }

        return userService.findByEmail(email)
                .orElseThrow(() -> new AccessDeniedException("Authenticated user profile was not found."));
    }

    public boolean isAdmin(Jwt jwt) {
        if (jwt == null) {
            return false;
        }

        Map<String, Object> realmAccess = jwt.getClaim("realm_access");
        Object roles = realmAccess == null ? null : realmAccess.get("roles");
        return roles instanceof List<?> roleList && roleList.contains("admin");
    }

    public void requireAdmin(Jwt jwt) {
        if (!isAdmin(jwt)) {
            throw new AccessDeniedException("Admin role is required.");
        }
    }

    public void requireSelfOrAdmin(Jwt jwt, Integer userId) {
        if (userId == null) {
            throw new AccessDeniedException("User id is required.");
        }
        if (isAdmin(jwt)) {
            return;
        }
        User currentUser = currentUser(jwt);
        if (!userId.equals(currentUser.getId())) {
            throw new AccessDeniedException("You cannot access another user's data.");
        }
    }
}
