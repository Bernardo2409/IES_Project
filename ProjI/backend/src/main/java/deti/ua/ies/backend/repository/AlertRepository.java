package deti.ua.ies.backend.repository;

import deti.ua.ies.backend.model.Alert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AlertRepository extends JpaRepository<Alert, Integer> {

    List<Alert> findByUserIdOrderByTriggeredAtDesc(Integer userId);

    List<Alert> findByUserIdAndAlertTypeOrderByTriggeredAtDesc(Integer userId, String alertType);
}
