package deti.ua.ies.backend;

import java.time.LocalDate;
import deti.ua.ies.backend.model.User;
import deti.ua.ies.backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@SpringBootApplication
public class BackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(BackendApplication.class, args);
	}

    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/api/**")
                        .allowedOrigins("http://localhost:5173")
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                        .allowedHeaders("*")
                        .allowCredentials(true);
            }
        };
    }

	// Apenas para teste, pode se remover depois quando houver sistema de login

	@Bean
    public CommandLineRunner initDatabase(UserRepository userRepository) {
        return args -> {
            if (userRepository.count() == 0) {
                User testUser = new User();
                
                testUser.setFirstName("Utilizador");
                testUser.setLastName("Teste");
                testUser.setEmail("teste@ua.pt");
                testUser.setBirthDate(LocalDate.of(2000, 1, 1)); 
                
                userRepository.save(testUser);
                
                System.out.println("Utilizador de teste (ID 1) criado com sucesso!");
            } else {
                System.out.println("O utilizador de teste já existe na base de dados.");
            }
        };
	}
}
