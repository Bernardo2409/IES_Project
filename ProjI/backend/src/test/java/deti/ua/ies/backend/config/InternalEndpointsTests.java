package deti.ua.ies.backend.config;

import deti.ua.ies.backend.controller.SleepController;
import deti.ua.ies.backend.controller.UserController;
import deti.ua.ies.backend.model.User;
import deti.ua.ies.backend.security.AuthorizationService;
import deti.ua.ies.backend.security.RateLimitService;
import deti.ua.ies.backend.service.SleepService;
import deti.ua.ies.backend.service.UserService;
import jakarta.servlet.Filter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.DefaultMockMvcBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest({UserController.class, SleepController.class})
@Import({SecurityConfig.class, InternalEndpointsTests.WebSecurity.class})
@TestPropertySource(properties = {
        "app.internal.token=test-token",
        "KEYCLOAK_ADMIN_USER=x", "KEYCLOAK_ADMIN_PASSWORD=x", "KEYCLOAK_CLIENT_SECRET=x"
})
class InternalEndpointsTests {

    @EnableWebSecurity
    static class WebSecurity {
    }

    private static final String DATES = "/api/sleep/internal/dates?userId=1&from=2026-01-01&to=2026-01-07";

    @Autowired
    private WebApplicationContext context;
    @Autowired
    @Qualifier("springSecurityFilterChain")
    private Filter securityFilter;

    @MockitoBean
    private UserService userService;
    @MockitoBean
    private SleepService sleepService;
    @MockitoBean
    private AuthorizationService authorizationService;
    @MockitoBean
    private RateLimitService rateLimitService;

    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        DefaultMockMvcBuilder builder = MockMvcBuilders.webAppContextSetup(context);
        mvc = builder.addFilters(securityFilter).build();

        User user = new User();
        user.setId(1);
        user.setEmail("ana@example.com");
        user.setBirthDate(LocalDate.of(2000, 1, 1));
        user.setLastActiveAt(OffsetDateTime.now());
        when(userService.getAllUsers()).thenReturn(List.of(user));
    }

    @Test
    void rejectsRequestsWithoutTheToken() throws Exception {
        mvc.perform(get("/api/users/active")).andExpect(status().isUnauthorized());
        mvc.perform(get(DATES)).andExpect(status().isUnauthorized());
    }

    @Test
    void rejectsTheWrongToken() throws Exception {
        mvc.perform(get("/api/users/active").header("X-Internal-Token", "wrong")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/users/active").header("X-Internal-Token", "")).andExpect(status().isUnauthorized());
    }

    @Test
    void sensorsOnlyReceiveTheIds() throws Exception {
        mvc.perform(get("/api/users/active").header("X-Internal-Token", "test-token"))
                .andExpect(status().isOk())
                .andExpect(content().string("[{\"id\":1}]"));
        mvc.perform(get(DATES).header("X-Internal-Token", "test-token")).andExpect(status().isOk());
    }

    @Test
    void loginLimitIgnoresTheForwardedHeader() throws Exception {
        mvc.perform(post("/api/users/login").header("X-Forwarded-For", "1.2.3.4")
                .contentType(MediaType.APPLICATION_JSON).content("{\"username\":\"a\",\"password\":\"b\"}"));
        verify(rateLimitService).check(eq("login:127.0.0.1"), anyInt(), any());
    }

    @Test
    void sleepCannotBeCreatedWithoutLogin() throws Exception {
        String body = "{\"id\":5,\"user_id\":1,\"sleep_date\":\"2026-01-01\"}";
        mvc.perform(post("/api/sleep/internal/backfill").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/sleep").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isUnauthorized());
    }
}
