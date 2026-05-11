package deti.ua.ies.backend.repository;

import deti.ua.ies.backend.model.Sleep;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface SleepRepository extends JpaRepository<Sleep, Integer> {

    List<Sleep> findByUserId(Integer userId, org.springframework.data.domain.Pageable pageable);

    Optional<Sleep> findByUserIdAndSleepDate(Integer userId, LocalDate sleepDate);

    List<Sleep> findByUserIdAndSleepDateBetweenOrderBySleepDateDesc(
            Integer userId, LocalDate from, LocalDate to);
}
