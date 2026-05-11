package deti.ua.ies.backend.repository;

import deti.ua.ies.backend.model.Activity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ActivityRepository extends JpaRepository<Activity, Integer> {
    List<Activity> findByUserId(Integer userId, org.springframework.data.domain.Pageable pageable);
}