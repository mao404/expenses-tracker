package expensetracker.repository;

import expensetracker.model.Expense;
import expensetracker.model.ExpenseCategory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    interface SummaryProjection {
        BigDecimal getTotalAmount();
        Long getTransactionCount();
    }

    interface CategoryStatisticProjection {
        ExpenseCategory getCategory();
        BigDecimal getTotalAmount();
        Long getTransactionCount();
    }

    interface DailyStatisticProjection {
        LocalDate getExpenseDate();
        BigDecimal getTotalAmount();
        Long getTransactionCount();
    }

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

    @Query("""
            SELECT COALESCE(SUM(e.amount), 0) AS totalAmount,
                   COUNT(e) AS transactionCount
            FROM Expense e
            WHERE e.user.id = :userId
              AND e.expenseDate BETWEEN :from AND :to
            """)
    SummaryProjection findSummaryByUserIdAndDateRange(
            @Param("userId") Long userId,
            @Param("from") LocalDate from,
            @Param("to") LocalDate to
    );

    @Query("""
            SELECT e.category AS category,
                   COALESCE(SUM(e.amount), 0) AS totalAmount,
                   COUNT(e) AS transactionCount
            FROM Expense e
            WHERE e.user.id = :userId
              AND e.expenseDate BETWEEN :from AND :to
            GROUP BY e.category
            ORDER BY SUM(e.amount) DESC
            """)
    List<CategoryStatisticProjection> findCategoryStatisticsByUserIdAndDateRange(
            @Param("userId") Long userId,
            @Param("from") LocalDate from,
            @Param("to") LocalDate to
    );

    @Query("""
            SELECT e.expenseDate AS expenseDate,
                   COALESCE(SUM(e.amount), 0) AS totalAmount,
                   COUNT(e) AS transactionCount
            FROM Expense e
            WHERE e.user.id = :userId
              AND e.expenseDate BETWEEN :from AND :to
            GROUP BY e.expenseDate
            ORDER BY e.expenseDate ASC
            """)
    List<DailyStatisticProjection> findDailyStatisticsByUserIdAndDateRange(
            @Param("userId") Long userId,
            @Param("from") LocalDate from,
            @Param("to") LocalDate to
    );
}
