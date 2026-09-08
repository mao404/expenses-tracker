package expensetracker.service;

import expensetracker.dto.CreateExpenseRequest;
import expensetracker.dto.ExpensePageResponse;
import expensetracker.dto.ExpenseResponse;
import expensetracker.exception.ExpenseNotFoundException;
import expensetracker.exception.UserNotFoundException;
import expensetracker.model.Expense;
import expensetracker.model.ExpenseCategory;
import expensetracker.model.User;
import expensetracker.repository.ExpenseRepository;
import expensetracker.repository.UserRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    public ExpenseService(
            ExpenseRepository expenseRepository,
            UserRepository userRepository) {
        this.expenseRepository = expenseRepository;
        this.userRepository = userRepository;
    }

    public ExpensePageResponse getExpenses(
            ExpenseCategory category,
            LocalDate from,
            LocalDate to,
            Long userId,
            Pageable pageable) {

        if (from != null && to != null && from.isAfter(to)) {
            throw new IllegalArgumentException(
                    "The 'from' date cannot be after the 'to' date");
        }

        Page<Expense> expenses;

        if (category != null && from != null && to != null) {

            expenses = expenseRepository
                    .findByCategoryAndExpenseDateBetween(
                            category,
                            from,
                            to,
                            pageable);

        } else if (category != null) {

            expenses = expenseRepository.findByCategory(
                    category,
                    pageable);

        } else if (from != null && to != null) {

            expenses = expenseRepository.findByExpenseDateBetween(
                    from,
                    to,
                    pageable);

        } else {

            expenses = expenseRepository.findAll(pageable);
        }

        return new ExpensePageResponse(
                expenses.map(this::toResponse).getContent(),
                expenses.getNumber(),
                expenses.getSize(),
                expenses.getTotalElements(),
                expenses.getTotalPages());
    }

    public ExpenseResponse createExpense(CreateExpenseRequest request) {

        User user = findUserById(request.getUserId());

        Expense expense = new Expense();

        expense.setDescription(request.getDescription());
        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory());
        expense.setExpenseDate(request.getExpenseDate());
        expense.setUser(user);

        Expense savedExpense = expenseRepository.save(expense);

        return toResponse(savedExpense);
    }

    public ExpenseResponse getExpenseById(Long id) {
        return toResponse(findExpenseById(id));
    }

    public ExpenseResponse updateExpense(
            Long id,
            CreateExpenseRequest request) {

        Expense expense = findExpenseById(id);
        User user = findUserById(request.getUserId());

        expense.setDescription(request.getDescription());
        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory());
        expense.setExpenseDate(request.getExpenseDate());
        expense.setUser(user);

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

    private User findUserById(Long id) {
        return userRepository
                .findById(id)
                .orElseThrow(() -> new UserNotFoundException(id));
    }

    private ExpenseResponse toResponse(Expense expense) {
        return new ExpenseResponse(
                expense.getId(),
                expense.getDescription(),
                expense.getAmount(),
                expense.getCategory(),
                expense.getExpenseDate(),
                expense.getUser().getId());
    }
}