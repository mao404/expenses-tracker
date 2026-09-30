package expensetracker.exception;

public class ExpenseNotFoundException extends RuntimeException {

    public ExpenseNotFoundException(Long id) {
        super("The expense with ID " + id + " doesn't exist");
    }
}