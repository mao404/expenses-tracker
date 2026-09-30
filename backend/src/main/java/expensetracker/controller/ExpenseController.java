package expensetracker.controller;

import expensetracker.dto.CreateExpenseRequest;
import expensetracker.dto.ExpensePageResponse;
import expensetracker.dto.ExpenseResponse;
import expensetracker.exception.ErrorResponse;
import expensetracker.model.ExpenseCategory;
import expensetracker.service.ExpenseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/expenses")
@Tag(
        name = "Expenses",
        description = "Operations for managing authenticated user's expenses"
)
@SecurityRequirement(name = "bearerAuth")
public class ExpenseController {

    private final ExpenseService expenseService;

    public ExpenseController(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    @Operation(
            summary = "Get expenses",
            description = """
                    Returns the authenticated user's expenses with optional
                    category and date filters. Pagination and sorting are supported.
                    """
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Expenses retrieved successfully",
                    content = @Content(
                            schema = @Schema(implementation = ExpensePageResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid date range"
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "Authentication required"
            )
    })
    @GetMapping
    public ExpensePageResponse getExpenses(
            @Parameter(
                    description = "Filter by expense category",
                    example = "FOOD"
            )
            @RequestParam(required = false)
            ExpenseCategory category,

            @Parameter(
                    description = "Start date for the expense date range",
                    example = "2026-09-01"
            )
            @RequestParam(required = false)
            LocalDate from,

            @Parameter(
                    description = "End date for the expense date range",
                    example = "2026-09-30"
            )
            @RequestParam(required = false)
            LocalDate to,

            @ParameterObject
            Pageable pageable
    ) {
        return expenseService.getExpenses(
                category,
                from,
                to,
                pageable
        );
    }

    @Operation(
            summary = "Get expense by ID",
            description = "Returns an expense belonging to the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Expense found",
                    content = @Content(
                            schema = @Schema(implementation = ExpenseResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "Authentication required"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Expense does not exist or does not belong to the authenticated user",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            )
    })
    @GetMapping("/{id}")
    public ExpenseResponse getExpenseById(
            @Parameter(
                    description = "Expense ID",
                    example = "1"
            )
            @PathVariable Long id
    ) {
        return expenseService.getExpenseById(id);
    }

    @Operation(
            summary = "Create expense",
            description = """
                    Creates an expense for the authenticated user.
                    The user is obtained from the JWT and must not be sent in the request body.
                    """
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Expense created successfully",
                    content = @Content(
                            schema = @Schema(implementation = ExpenseResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid request data",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "Authentication required"
            )
    })
    @PostMapping
    public ExpenseResponse createExpense(
            @Valid @RequestBody CreateExpenseRequest request
    ) {
        return expenseService.createExpense(request);
    }

    @Operation(
            summary = "Update expense",
            description = "Updates an expense belonging to the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Expense updated successfully",
                    content = @Content(
                            schema = @Schema(implementation = ExpenseResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid request data",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "Authentication required"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Expense does not exist or does not belong to the authenticated user",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            )
    })
    @PutMapping("/{id}")
    public ExpenseResponse updateExpense(
            @Parameter(
                    description = "Expense ID",
                    example = "1"
            )
            @PathVariable Long id,

            @Valid @RequestBody CreateExpenseRequest request
    ) {
        return expenseService.updateExpense(id, request);
    }

    @Operation(
            summary = "Delete expense",
            description = "Deletes an expense belonging to the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "204",
                    description = "Expense deleted successfully"
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "Authentication required"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Expense does not exist or does not belong to the authenticated user",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            )
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteExpense(
            @Parameter(
                    description = "Expense ID",
                    example = "1"
            )
            @PathVariable Long id
    ) {
        expenseService.deleteExpense(id);

        return ResponseEntity
                .noContent()
                .build();
    }
}