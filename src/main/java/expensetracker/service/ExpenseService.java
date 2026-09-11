package expensetracker.service;

import expensetracker.dto.CreateExpenseRequest;
import expensetracker.dto.ExpensePageResponse;
import expensetracker.dto.ExpenseResponse;
import expensetracker.exception.ExpenseNotFoundException;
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
    private final AuthenticatedUserService authenticatedUserService;
    private final UserRepository userRepository;

    public ExpenseService(
            ExpenseRepository expenseRepository,
            AuthenticatedUserService authenticatedUserService,
            UserRepository userRepository
    ) {
        this.expenseRepository = expenseRepository;
        this.authenticatedUserService = authenticatedUserService;
        this.userRepository = userRepository;
    }

    public ExpensePageResponse getExpenses(
            ExpenseCategory category,
            LocalDate from,
            LocalDate to,
            Pageable pageable
    ) {

        Long userId = authenticatedUserService.getCurrentUserId();

        if (from != null && to != null && from.isAfter(to)) {
            throw new IllegalArgumentException(
                    "The 'from' date cannot be after the 'to' date"
            );
        }

        Page<Expense> expenses;

        if (category != null && from != null && to != null) {

            expenses =
                    expenseRepository
                            .findByUserIdAndCategoryAndExpenseDateBetween(
                                    userId,
                                    category,
                                    from,
                                    to,
                                    pageable
                            );

        } else if (category != null) {

            expenses =
                    expenseRepository
                            .findByUserIdAndCategory(
                                    userId,
                                    category,
                                    pageable
                            );

        } else if (from != null && to != null) {

            expenses =
                    expenseRepository
                            .findByUserIdAndExpenseDateBetween(
                                    userId,
                                    from,
                                    to,
                                    pageable
                            );

        } else {

            expenses =
                    expenseRepository
                            .findByUserId(
                                    userId,
                                    pageable
                            );
        }

        return new ExpensePageResponse(
                expenses.map(this::toResponse).getContent(),
                expenses.getNumber(),
                expenses.getSize(),
                expenses.getTotalElements(),
                expenses.getTotalPages()
        );
    }

    public ExpenseResponse createExpense(
            CreateExpenseRequest request
    ) {

        Long userId = authenticatedUserService.getCurrentUserId();

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalStateException(
                                "Authenticated user not found"
                        )
                );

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

        Long userId = authenticatedUserService.getCurrentUserId();

        Expense expense = expenseRepository
                .findByIdAndUserId(id, userId)
                .orElseThrow(() ->
                        new ExpenseNotFoundException(id)
                );

        return toResponse(expense);
    }

    public ExpenseResponse updateExpense(
            Long id,
            CreateExpenseRequest request
    ) {

        Long userId = authenticatedUserService.getCurrentUserId();

        Expense expense = expenseRepository
                .findByIdAndUserId(id, userId)
                .orElseThrow(() ->
                        new ExpenseNotFoundException(id)
                );

        expense.setDescription(request.getDescription());
        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory());
        expense.setExpenseDate(request.getExpenseDate());

        Expense updatedExpense =
                expenseRepository.save(expense);

        return toResponse(updatedExpense);
    }

    public void deleteExpense(Long id) {

        Long userId = authenticatedUserService.getCurrentUserId();

        Expense expense = expenseRepository
                .findByIdAndUserId(id, userId)
                .orElseThrow(() ->
                        new ExpenseNotFoundException(id)
                );

        expenseRepository.delete(expense);
    }

    private ExpenseResponse toResponse(Expense expense) {

        return new ExpenseResponse(
                expense.getId(),
                expense.getDescription(),
                expense.getAmount(),
                expense.getCategory(),
                expense.getExpenseDate(),
                expense.getUser() != null
                        ? expense.getUser().getId()
                        : null
        );
    }
}