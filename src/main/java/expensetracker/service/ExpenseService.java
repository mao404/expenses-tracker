package expensetracker.service;

import expensetracker.dto.CreateExpenseRequest;
import expensetracker.dto.ExpenseResponse;
import expensetracker.exception.ExpenseNotFoundException;
import expensetracker.model.Expense;
import expensetracker.model.ExpenseCategory;
import expensetracker.repository.ExpenseRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;

    public ExpenseService(ExpenseRepository expenseRepository) {
        this.expenseRepository = expenseRepository;
    }

    public List<ExpenseResponse> getExpenses(
            ExpenseCategory category,
            LocalDate from,
            LocalDate to
    ) {

        if (from != null && to != null && from.isAfter(to)) {
            throw new IllegalArgumentException(
                    "The 'from' date cannot be after the 'to' date"
            );
        }

        List<Expense> expenses;

        if (category != null && from != null && to != null) {

            expenses = expenseRepository
                    .findByCategoryAndExpenseDateBetween(
                            category,
                            from,
                            to
                    );

        } else if (category != null) {

            expenses = expenseRepository.findByCategory(category);

        } else if (from != null && to != null) {

            expenses = expenseRepository
                    .findByExpenseDateBetween(from, to);

        } else {

            expenses = expenseRepository.findAll();
        }

        return expenses.stream()
                .map(this::toResponse)
                .toList();
    }

    public ExpenseResponse createExpense(CreateExpenseRequest request) {

        Expense expense = new Expense();

        expense.setDescription(request.getDescription());
        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory());
        expense.setExpenseDate(request.getExpenseDate());

        Expense savedExpense = expenseRepository.save(expense);

        return toResponse(savedExpense);
    }

    public ExpenseResponse getExpenseById(Long id) {
        return toResponse(findExpenseById(id));
    }

    public ExpenseResponse updateExpense(
            Long id,
            CreateExpenseRequest request
    ) {

        Expense expense = findExpenseById(id);

        expense.setDescription(request.getDescription());
        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory());
        expense.setExpenseDate(request.getExpenseDate());

        Expense updatedExpense = expenseRepository.save(expense);

        return toResponse(updatedExpense);
    }

    public void deleteExpense(Long id) {

        Expense expense = findExpenseById(id);

        expenseRepository.delete(expense);
    }

    private Expense findExpenseById(Long id) {
        return expenseRepository
                .findById(id)
                .orElseThrow(() -> new ExpenseNotFoundException(id));
    }

    private ExpenseResponse toResponse(Expense expense) {
        return new ExpenseResponse(
                expense.getId(),
                expense.getDescription(),
                expense.getAmount(),
                expense.getCategory(),
                expense.getExpenseDate()
        );
    }
}