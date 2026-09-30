package expensetracker.repository;

import expensetracker.model.Expense;
import expensetracker.model.ExpenseCategory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Optional;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    Page<Expense> findByUserId(Long userId, Pageable pageable);

    Page<Expense> findByUserIdAndCategory(
            Long userId,
            ExpenseCategory category,
            Pageable pageable
    );

    Page<Expense> findByUserIdAndExpenseDateBetween(
            Long userId,
            LocalDate from,
            LocalDate to,
            Pageable pageable
    );

    Page<Expense> findByUserIdAndCategoryAndExpenseDateBetween(
            Long userId,
            ExpenseCategory category,
            LocalDate from,
            LocalDate to,
            Pageable pageable
    );

    Optional<Expense> findByIdAndUserId(Long id, Long userId);
}