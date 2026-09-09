package expensetracker.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record CreateUserRequest(

        @NotBlank(message = "Name is obligatory")
        String name,

        @NotBlank(message = "Email is obligatory")
        @Email(message = "Email should be valid")
        String email,

        @NotBlank(message = "Password is obligatory")
        String password

) {}