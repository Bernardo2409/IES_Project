package deti.ua.ies.backend.security;

import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;

import static org.springframework.http.HttpStatus.TOO_MANY_REQUESTS;

@Service
public class RateLimitService {

    private final ConcurrentHashMap<String, Window> windows = new ConcurrentHashMap<>();

    public void check(String key, int maxAttempts, Duration windowDuration) {
        Instant now = Instant.now();
        Window window = windows.compute(key, (ignored, current) -> {
            if (current == null || now.isAfter(current.resetAt)) {
                return new Window(1, now.plus(windowDuration));
            }
            current.attempts++;
            return current;
        });

        if (window.attempts > maxAttempts) {
            throw new ResponseStatusException(TOO_MANY_REQUESTS, "Too many attempts. Please try again later.");
        }
    }

    private static class Window {
        private int attempts;
        private final Instant resetAt;

        private Window(int attempts, Instant resetAt) {
            this.attempts = attempts;
            this.resetAt = resetAt;
        }
    }
}
