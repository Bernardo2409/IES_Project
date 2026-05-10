package deti.ua.ies.backend.service;

import deti.ua.ies.backend.model.User;
import deti.ua.ies.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import deti.ua.ies.backend.exception.ResourceNotFoundException;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User saveUser(User user) {
        return userRepository.save(user);
    }

    public User getUserById(Integer id) {
        return userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }

    public void deleteUser(Integer id) {
        userRepository.deleteById(id);
    }

    public User updateUser(Integer id, User newUser) {
    User existing = getUserById(id); 
    existing.setFirstName(newUser.getFirstName());
    existing.setLastName(newUser.getLastName());
    existing.setEmail(newUser.getEmail());
    existing.setBirthDate(newUser.getBirthDate());
    
    if (newUser.getWeeklyStepsGoal() != null) existing.setWeeklyStepsGoal(newUser.getWeeklyStepsGoal());
    if (newUser.getWeeklyCaloriesGoal() != null) existing.setWeeklyCaloriesGoal(newUser.getWeeklyCaloriesGoal());
    if (newUser.getWeeklyActiveMinutesGoal() != null) existing.setWeeklyActiveMinutesGoal(newUser.getWeeklyActiveMinutesGoal());

    return userRepository.save(existing);
}
}
