package expensetracker.dto;

import expensetracker.model.ExpenseCategory;

import java.math.BigDecimal;

public class CategoryStatisticResponse {

    private final ExpenseCategory category;
    private final BigDecimal totalAmount;
    private final long transactionCount;
    private final BigDecimal percentage;

    public CategoryStatisticResponse(
            ExpenseCategory category,
            BigDecimal totalAmount,
            long transactionCount,
            BigDecimal percentage
    ) {
        this.category = category;
        this.totalAmount = totalAmount;
        this.transactionCount = transactionCount;
        this.percentage = percentage;
    }

    public ExpenseCategory getCategory() {
        return category;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public long getTransactionCount() {
        return transactionCount;
    }

    public BigDecimal getPercentage() {
        return percentage;
    }
}
