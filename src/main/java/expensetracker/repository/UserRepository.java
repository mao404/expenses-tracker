package expensetracker.repository; 
import expensetracker.model.User; 
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> { }