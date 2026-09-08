package expensetracker.repository;

import expensetracker.model.Expense;
import expensetracker.model.ExpenseCategory;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    Page<Expense> findByUserId(
            Long userId,
            Pageable pageable
    );

    Page<Expense> findByCategory(
            ExpenseCategory category,
            Pageable pageable
    );

    Page<Expense> findByExpenseDateBetween(
            LocalDate from,
            LocalDate to,
            Pageable pageable
    );

    Page<Expense> findByCategoryAndExpenseDateBetween(
            ExpenseCategory category,
            LocalDate from,
            LocalDate to,
            Pageable pageable
    );
}