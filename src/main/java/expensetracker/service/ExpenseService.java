package expensetracker.service;

import expensetracker.dto.CreateExpenseRequest;
import expensetracker.exception.ExpenseNotFoundException;
import expensetracker.model.Expense;
import expensetracker.repository.ExpenseRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;

    public ExpenseService(ExpenseRepository expenseRepository) {
        this.expenseRepository = expenseRepository;
    }

    public List<Expense> getExpenses() {
        return expenseRepository.findAll();
    }

    public Expense createExpense(CreateExpenseRequest request) {

        Expense expense = new Expense();

        expense.setDescription(request.getDescription());
        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory());
        expense.setExpenseDate(request.getExpenseDate());

        return expenseRepository.save(expense);
    }

    public Expense getExpenseById(Long id) {

        return expenseRepository
                .findById(id)
                .orElseThrow(() -> new ExpenseNotFoundException(id));
    }

    public Expense updateExpense(
            Long id,
            CreateExpenseRequest request) {

        Expense expense = getExpenseById(id);

        expense.setDescription(request.getDescription());
        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory());
        expense.setExpenseDate(request.getExpenseDate());

        return expenseRepository.save(expense);
    }

    public void deleteExpense(Long id) {

        Expense expense = getExpenseById(id);

        expenseRepository.delete(expense);
    }
}