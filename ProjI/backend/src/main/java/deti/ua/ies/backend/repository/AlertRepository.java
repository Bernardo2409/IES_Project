package deti.ua.ies.backend.repository;

import deti.ua.ies.backend.model.Alert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AlertRepository extends JpaRepository<Alert, Integer> {
    List<Alert> findByUserId(Integer userId, org.springframework.data.domain.Pageable pageable);

    List<Alert> findByUserIdAndAlertType(Integer userId, String alertType, org.springframework.data.domain.Pageable pageable);
}
