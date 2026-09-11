package expensetracker.controller;

import expensetracker.dto.LoginRequest;
import expensetracker.model.User;
import expensetracker.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public String login(
            @Valid @RequestBody LoginRequest request) {

        User user = authService.authenticate(request);

        return "Login successful for " + user.getEmail();
    }
}