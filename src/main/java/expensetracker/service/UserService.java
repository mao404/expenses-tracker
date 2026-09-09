package expensetracker.service;

import expensetracker.dto.CreateUserRequest;
import expensetracker.model.User;
import expensetracker.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User createUser(CreateUserRequest request) {

        User user = new User();

        user.setName(request.name());
        user.setEmail(request.email());

        return userRepository.save(user);
    }
}