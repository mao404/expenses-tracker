package expensetracker.service;

import expensetracker.dto.CreateExpenseRequest;
import expensetracker.exception.ExpenseNotFoundException;
import expensetracker.model.Expense;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class ExpenseService {

    private final List<Expense> expenses = new ArrayList<>();
    private Long nextId = 1L;

    public List<Expense> getExpenses() {
        return expenses;
    }

    public Expense createExpense(CreateExpenseRequest request) {

        Expense expense = new Expense(
                nextId,
                request.getDescription(),
                request.getAmount(),
                request.getCategory(),
                request.getExpenseDate());

        nextId++;

        expenses.add(expense);

        return expense;
    }

    public Expense getExpenseById(Long id) {

        for (Expense expense : expenses) {
            if (expense.getId().equals(id)) {
                return expense;
            }
        }

        throw new ExpenseNotFoundException(id);
    }
}