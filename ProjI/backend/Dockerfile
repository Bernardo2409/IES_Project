FROM maven:3.9-eclipse-temurin-17 AS builder
WORKDIR /app

# Copy to container
COPY . .

# Skip tests
RUN mvn clean package -DskipTests

# Final image to run the backend
FROM eclipse-temurin:17-jre
WORKDIR /app

# Get the compiled jar from the builder and move it as app.jar
COPY --from=builder /app/target/*.jar app.jar

# Spring Boot default port
EXPOSE 8080

# Run the backend without root
USER 1000
ENTRYPOINT ["java", "-jar", "app.jar"]