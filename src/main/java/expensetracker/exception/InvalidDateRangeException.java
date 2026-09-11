package expensetracker.exception;

public class InvalidDateRangeException extends RuntimeException {

    public InvalidDateRangeException() {
        super("The 'from' date cannot be after the 'to' date");
    }
}