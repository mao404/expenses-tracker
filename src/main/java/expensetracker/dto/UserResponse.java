package expensetracker.dto;

public record UserResponse(
        Long id,
        String name,
        String email
) {
}