package deti.ua.ies.backend.repository;

import deti.ua.ies.backend.model.Reading;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReadingRepository extends JpaRepository<Reading, Integer> {
    
    List<Reading> findByUserId(Integer userId, org.springframework.data.domain.Pageable pageable);
    
    List<Reading> findByUserIdAndReadingType(Integer userId, String readingType, org.springframework.data.domain.Pageable pageable);

    List<Reading> findByActivityId(Integer activityId);

    Optional<Reading> findFirstByUserIdAndReadingTypeAndMeasuredAt(Integer userId, String readingType, java.time.OffsetDateTime measuredAt);
}