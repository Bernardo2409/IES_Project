package deti.ua.ies.backend.repository;

import deti.ua.ies.backend.model.HeartRateReading;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface HeartRateReadingRepository extends JpaRepository<HeartRateReading, Integer> {
}