package expensetracker.service;

import expensetracker.dto.CategoryStatisticResponse;
import expensetracker.dto.DateStatisticResponse;
import expensetracker.dto.StatisticsGroupBy;
import expensetracker.dto.StatisticsSummaryResponse;
import expensetracker.exception.InvalidDateRangeException;
import expensetracker.repository.ExpenseRepository;
import expensetracker.repository.ExpenseRepository.CategoryStatisticProjection;
import expensetracker.repository.ExpenseRepository.DailyStatisticProjection;
import expensetracker.repository.ExpenseRepository.SummaryProjection;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class StatisticsService {

    private static final LocalDate MIN_DATE = LocalDate.of(1900, 1, 1);
    private static final LocalDate MAX_DATE = LocalDate.of(9999, 12, 31);
    private static final BigDecimal ZERO_AMOUNT = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
    private static final BigDecimal ONE_HUNDRED = BigDecimal.valueOf(100);

    private final ExpenseRepository expenseRepository;
    private final AuthenticatedUserService authenticatedUserService;

    public StatisticsService(
            ExpenseRepository expenseRepository,
            AuthenticatedUserService authenticatedUserService
    ) {
        this.expenseRepository = expenseRepository;
        this.authenticatedUserService = authenticatedUserService;
    }

    public StatisticsSummaryResponse getSummary(LocalDate from, LocalDate to) {
        Long userId = authenticatedUserService.getCurrentUserId();
        validateDateRange(from, to);

        SummaryProjection summary = expenseRepository.findSummaryByUserIdAndDateRange(
                userId,
                effectiveFrom(from),
                effectiveTo(to)
        );

        long count = summary != null && summary.getTransactionCount() != null
                ? summary.getTransactionCount()
                : 0L;

        if (count == 0L || summary.getTotalAmount() == null) {
            return new StatisticsSummaryResponse(ZERO_AMOUNT, 0L, ZERO_AMOUNT);
        }

        BigDecimal total = summary.getTotalAmount().setScale(2, RoundingMode.HALF_UP);
        BigDecimal average = total.divide(BigDecimal.valueOf(count), 2, RoundingMode.HALF_UP);

        return new StatisticsSummaryResponse(total, count, average);
    }

    public List<CategoryStatisticResponse> getByCategory(LocalDate from, LocalDate to) {
        Long userId = authenticatedUserService.getCurrentUserId();
        validateDateRange(from, to);

        List<CategoryStatisticProjection> rows =
                expenseRepository.findCategoryStatisticsByUserIdAndDateRange(
                        userId,
                        effectiveFrom(from),
                        effectiveTo(to)
                );

        if (rows.isEmpty()) {
            return List.of();
        }

        BigDecimal grandTotal = rows.stream()
                .map(CategoryStatisticProjection::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return rows.stream()
                .map(row -> {
                    BigDecimal total = row.getTotalAmount().setScale(2, RoundingMode.HALF_UP);
                    long count = row.getTransactionCount() != null ? row.getTransactionCount() : 0L;
                    BigDecimal percentage = grandTotal.compareTo(BigDecimal.ZERO) > 0
                            ? total.multiply(ONE_HUNDRED).divide(grandTotal, 2, RoundingMode.HALF_UP)
                            : ZERO_AMOUNT;

                    return new CategoryStatisticResponse(
                            row.getCategory(),
                            total,
                            count,
                            percentage
                    );
                })
                .toList();
    }

    public List<DateStatisticResponse> getByDate(
            LocalDate from,
            LocalDate to,
            StatisticsGroupBy groupBy
    ) {
        Long userId = authenticatedUserService.getCurrentUserId();
        validateDateRange(from, to);

        List<DailyStatisticProjection> rows =
                expenseRepository.findDailyStatisticsByUserIdAndDateRange(
                        userId,
                        effectiveFrom(from),
                        effectiveTo(to)
                );

        if (rows.isEmpty()) {
            return List.of();
        }

        StatisticsGroupBy resolvedGroupBy = groupBy != null
                ? groupBy
                : resolveDefaultGroupBy(from, to, rows);

        Map<String, PeriodBucket> buckets = new LinkedHashMap<>();

        for (DailyStatisticProjection row : rows) {
            String periodKey = formatPeriodKey(row.getExpenseDate(), resolvedGroupBy);
            PeriodBucket bucket = buckets.computeIfAbsent(periodKey, key -> new PeriodBucket());
            bucket.add(
                    row.getTotalAmount(),
                    row.getTransactionCount() != null ? row.getTransactionCount() : 0L
            );
        }

        return buckets.entrySet().stream()
                .map(entry -> new DateStatisticResponse(
                        entry.getKey(),
                        entry.getValue().totalAmount.setScale(2, RoundingMode.HALF_UP),
                        entry.getValue().transactionCount
                ))
                .toList();
    }

    private void validateDateRange(LocalDate from, LocalDate to) {
        if (from != null && to != null && from.isAfter(to)) {
            throw new InvalidDateRangeException();
        }
    }

    private LocalDate effectiveFrom(LocalDate from) {
        return from != null ? from : MIN_DATE;
    }

    private LocalDate effectiveTo(LocalDate to) {
        return to != null ? to : MAX_DATE;
    }

    private StatisticsGroupBy resolveDefaultGroupBy(
            LocalDate from,
            LocalDate to,
            List<DailyStatisticProjection> rows
    ) {
        LocalDate start = from != null ? from : rows.get(0).getExpenseDate();
        LocalDate end = to != null ? to : rows.get(rows.size() - 1).getExpenseDate();
        long days = ChronoUnit.DAYS.between(start, end);

        if (days <= 31) {
            return StatisticsGroupBy.DAY;
        }

        if (days <= 180) {
            return StatisticsGroupBy.WEEK;
        }

        return StatisticsGroupBy.MONTH;
    }

    private String formatPeriodKey(LocalDate date, StatisticsGroupBy groupBy) {
        return switch (groupBy) {
            case DAY -> date.toString();
            case WEEK -> date.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY)).toString();
            case MONTH -> YearMonth.from(date).toString();
        };
    }

    private static final class PeriodBucket {
        private BigDecimal totalAmount = BigDecimal.ZERO;
        private long transactionCount = 0L;

        private void add(BigDecimal amount, long count) {
            if (amount != null) {
                totalAmount = totalAmount.add(amount);
            }
            transactionCount += count;
        }
    }
}
