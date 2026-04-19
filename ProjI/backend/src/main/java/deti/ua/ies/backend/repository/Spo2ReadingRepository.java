package deti.ua.ies.backend.repository;

import deti.ua.ies.backend.model.Spo2Reading;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface Spo2ReadingRepository extends JpaRepository<Spo2Reading, Integer> {
}