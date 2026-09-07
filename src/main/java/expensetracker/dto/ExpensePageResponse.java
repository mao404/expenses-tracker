package expensetracker.dto;

import java.util.List;

public class ExpensePageResponse {

    private List<ExpenseResponse> data;
    private int page;
    private int size;
    private long totalElements;
    private int totalPages;

    public ExpensePageResponse(
            List<ExpenseResponse> data,
            int page,
            int size,
            long totalElements,
            int totalPages
    ) {
        this.data = data;
        this.page = page;
        this.size = size;
        this.totalElements = totalElements;
        this.totalPages = totalPages;
    }

    public List<ExpenseResponse> getData() {
        return data;
    }

    public int getPage() {
        return page;
    }

    public int getSize() {
        return size;
    }

    public long getTotalElements() {
        return totalElements;
    }

    public int getTotalPages() {
        return totalPages;
    }
}