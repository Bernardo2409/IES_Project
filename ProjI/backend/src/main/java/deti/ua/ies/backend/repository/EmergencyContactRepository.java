package deti.ua.ies.backend.repository;

import deti.ua.ies.backend.model.EmergencyContact;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EmergencyContactRepository extends JpaRepository<EmergencyContact, Integer> {

    List<EmergencyContact> findByUserId(Integer userId);
}
