package expensetracker.dto;

import java.math.BigDecimal;

public class StatisticsSummaryResponse {

    private final BigDecimal totalAmount;
    private final long transactionCount;
    private final BigDecimal averageAmount;

    public StatisticsSummaryResponse(
            BigDecimal totalAmount,
            long transactionCount,
            BigDecimal averageAmount
    ) {
        this.totalAmount = totalAmount;
        this.transactionCount = transactionCount;
        this.averageAmount = averageAmount;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public long getTransactionCount() {
        return transactionCount;
    }

    public BigDecimal getAverageAmount() {
        return averageAmount;
    }
}
