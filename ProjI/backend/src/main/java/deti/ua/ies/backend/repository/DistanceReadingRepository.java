package deti.ua.ies.backend.repository;

import deti.ua.ies.backend.model.DistanceReading;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DistanceReadingRepository extends JpaRepository<DistanceReading, Integer> {}