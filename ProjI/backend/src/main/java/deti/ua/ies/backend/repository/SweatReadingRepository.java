package deti.ua.ies.backend.repository;

import deti.ua.ies.backend.model.SweatReading;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SweatReadingRepository extends JpaRepository<SweatReading, Integer> {}