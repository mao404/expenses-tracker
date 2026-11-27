package expensetracker.controller;

import expensetracker.dto.CategoryStatisticResponse;
import expensetracker.dto.DateStatisticResponse;
import expensetracker.dto.StatisticsGroupBy;
import expensetracker.dto.StatisticsSummaryResponse;
import expensetracker.exception.ErrorResponse;
import expensetracker.service.StatisticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/statistics")
@Tag(
        name = "Statistics",
        description = "Expense statistics for the authenticated user"
)
@SecurityRequirement(name = "bearerAuth")
public class StatisticsController {

    private final StatisticsService statisticsService;

    public StatisticsController(StatisticsService statisticsService) {
        this.statisticsService = statisticsService;
    }

    @Operation(
            summary = "Get expense summary statistics",
            description = "Returns total spent, transaction count, and average per transaction for the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Summary statistics retrieved successfully",
                    content = @Content(
                            schema = @Schema(implementation = StatisticsSummaryResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid date range or parameter format",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "Authentication required"
            )
    })
    @GetMapping("/summary")
    public StatisticsSummaryResponse getSummary(
            @Parameter(description = "Start date (inclusive)", example = "2026-11-01")
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate from,

            @Parameter(description = "End date (inclusive)", example = "2026-11-30")
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate to
    ) {
        return statisticsService.getSummary(from, to);
    }

    @Operation(
            summary = "Get expense statistics by category",
            description = "Returns total amount, transaction count, and percentage per category for the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Category statistics retrieved successfully",
                    content = @Content(
                            array = @ArraySchema(
                                    schema = @Schema(implementation = CategoryStatisticResponse.class)
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid date range or parameter format",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "Authentication required"
            )
    })
    @GetMapping("/by-category")
    public List<CategoryStatisticResponse> getByCategory(
            @Parameter(description = "Start date (inclusive)", example = "2026-11-01")
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate from,

            @Parameter(description = "End date (inclusive)", example = "2026-11-30")
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate to
    ) {
        return statisticsService.getByCategory(from, to);
    }

    @Operation(
            summary = "Get expense statistics by date",
            description = "Returns expense totals grouped by day, week, or month for the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Date statistics retrieved successfully",
                    content = @Content(
                            array = @ArraySchema(
                                    schema = @Schema(implementation = DateStatisticResponse.class)
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid date range or parameter format",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "Authentication required"
            )
    })
    @GetMapping("/by-date")
    public List<DateStatisticResponse> getByDate(
            @Parameter(description = "Start date (inclusive)", example = "2026-11-01")
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate from,

            @Parameter(description = "End date (inclusive)", example = "2026-11-30")
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate to,

            @Parameter(description = "Grouping period (DAY, WEEK, MONTH). Auto-selected if omitted.", example = "DAY")
            @RequestParam(required = false)
            StatisticsGroupBy groupBy
    ) {
        return statisticsService.getByDate(from, to, groupBy);
    }
}
