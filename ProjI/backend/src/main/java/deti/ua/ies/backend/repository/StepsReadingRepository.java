package deti.ua.ies.backend.repository;

import deti.ua.ies.backend.model.StepsReading;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface StepsReadingRepository extends JpaRepository<StepsReading, Integer> {
}