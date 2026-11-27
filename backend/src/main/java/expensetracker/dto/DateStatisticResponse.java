package expensetracker.dto;

import java.math.BigDecimal;

public class DateStatisticResponse {

    private final String period;
    private final BigDecimal totalAmount;
    private final long transactionCount;

    public DateStatisticResponse(
            String period,
            BigDecimal totalAmount,
            long transactionCount
    ) {
        this.period = period;
        this.totalAmount = totalAmount;
        this.transactionCount = transactionCount;
    }

    public String getPeriod() {
        return period;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public long getTransactionCount() {
        return transactionCount;
    }
}
