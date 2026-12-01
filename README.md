# Expense Tracker

**Disclaimer**
This project was made for my own tracking of expenses, I used excel with some random colors, tags and numbers, but I wanted something better to filter out expenses and graph it. Probably would be easier to google and do it on Excel but whatever.

Also used AI (no agents) by manually reading, copying and then pasting the code (Miss stackoverflow(?))

**END**

## REST API for managing personal expenses, built with Spring Boot, Java, PostgreSQL and JWT authentication.

## Tech Stack

### Backend

| Technology                  | Version |
| --------------------------- | ------- |
| Java                        | 21      |
| Spring Boot                 | 4.1.0   |
| Spring Security             | —       |
| Spring Data JPA / Hibernate | —       |
| PostgreSQL                  | 18      |
| JWT (jjwt)                  | 0.12.6  |
| BCrypt                      | —       |
| Bean Validation             | —       |
| OpenAPI / Swagger UI        | —       |
| Maven Wrapper               | —       |

### Frontend

| Technology            | Version |
| --------------------- | ------- |
| React                 | 19      |
| TypeScript            | 6       |
| Vite                  | 8       |
| Tailwind CSS          | 4       |
| Recharts              | 3       |
| Bun (package manager) | —       |

### Infrastructure

- Docker + Docker Compose
- PostgreSQL volume for data persistence

---

## Features

- User registration and login
- BCrypt password hashing
- Stateless JWT authentication
- User-scoped data isolation (users can only access their own expenses)
- Expense CRUD (create, read, update, delete)
- Filtering by category and date range
- Pagination and sorting
- Statistics: total spent, transaction count, average per transaction
- Statistics: breakdown by category with percentages
- Statistics: spending trend over time (grouped by day, week, or month)
- Global error handling and request validation
- OpenAPI / Swagger UI documentation
- Light and dark theme with system preference detection
- Responsive layout (mobile, tablet, desktop)
- Dockerized backend and database

---

## Project Structure

```text
expense-tracker/
├── backend/                        # Spring Boot API
│   ├── src/
│   │   └── main/
│   │       ├── java/expensetracker/
│   │       │   ├── config/         # Security, OpenAPI, JWT filter
│   │       │   ├── controller/     # AuthController, ExpenseController, StatisticsController
│   │       │   ├── dto/            # Request/response DTOs and projections
│   │       │   ├── exception/      # GlobalExceptionHandler, custom exceptions
│   │       │   ├── model/          # User, Expense entities
│   │       │   ├── repository/     # JPA repositories with custom queries
│   │       │   └── service/        # AuthService, ExpenseService, StatisticsService
│   │       └── resources/
│   │           └── application.yaml
│   ├── Dockerfile
│   └── pom.xml
│
├── frontend/                       # React + TypeScript SPA
│   ├── src/
│   │   ├── components/             # Layout, common, dashboard, expenses components
│   │   ├── context/                # ThemeContext, ToastContext
│   │   ├── pages/                  # DashboardPage, ExpensesPage, StatisticsPage, LoginPage
│   │   ├── services/               # api.ts — Axios-based API client
│   │   ├── types/                  # TypeScript interfaces and enums
│   │   └── utils/                  # formatters (currency, date)
│   └── vite.config.ts
│
├── docker-compose.yml              # PostgreSQL + backend
├── .env.example                    # Environment variable template
├── .gitignore
└── README.md
```

The backend follows a **Controller → Service → Repository** architecture, intentionally kept simple while maintaining clear boundaries.

---

## Prerequisites

### Running locally

- Java 21
- Bun (or Node.js with npm) for the frontend
- PostgreSQL 15+ running locally
- Git

### Running with Docker

- Docker Desktop
- Docker Compose

No global Maven installation is required — the project includes the Maven Wrapper (`mvnw` / `mvnw.cmd`).

---

## Environment Variables

Create a `.env` file in the **project root** (next to `docker-compose.yml`):

```env
DB_URL=jdbc:postgresql://localhost:5432/expense_tracker
DB_USERNAME=postgres
DB_PASSWORD=your_database_password

JWT_SECRET=your_long_random_secret_key_at_least_256_bits
JWT_EXPIRATION=3600000
```

A template is provided at [`.env.example`](.env.example).

| Variable         | Description                        | Example                                            |
| ---------------- | ---------------------------------- | -------------------------------------------------- |
| `DB_URL`         | JDBC connection URL                | `jdbc:postgresql://localhost:5432/expense_tracker` |
| `DB_USERNAME`    | PostgreSQL username                | `postgres`                                         |
| `DB_PASSWORD`    | PostgreSQL password                | _(your password)_                                  |
| `JWT_SECRET`     | HMAC-SHA secret for signing JWTs   | _(random base64 string, min 32 chars)_             |
| `JWT_EXPIRATION` | Token lifetime in **milliseconds** | `3600000` (1 hour)                                 |

> **Never commit `.env` to Git.** It is already listed in `.gitignore`.
>
> To generate a secure `JWT_SECRET`:
>
> ```powershell
> [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
> ```

---

## Running Locally

### 1. Start PostgreSQL

Ensure a PostgreSQL instance is running and a database named `expense_tracker` exists:

```sql
CREATE DATABASE expense_tracker;
```

### 2. Start the backend

From the project root:

```powershell
cd backend
.\mvnw.cmd "-Dmaven.test.skip=true" spring-boot:run
```

The API starts at `http://localhost:8080`.

### 3. Start the frontend

```powershell
cd frontend
bun install
bun run dev
```

The frontend dev server starts at `http://localhost:5173`.

The frontend proxies `/api` requests to `http://localhost:8080` via Vite's dev proxy.

---

## Running with Docker Compose

Docker Compose is the recommended way to run the full backend stack (PostgreSQL + Spring Boot).

### Start

```powershell
docker compose up --build -d
```

This builds the backend image and starts:

```
PostgreSQL (port 5433 on host)
    ↓ healthcheck
Spring Boot (port 8080 on host)
```

### Useful commands

```powershell
# Check container status
docker compose ps

# Follow logs
docker compose logs -f

# Stop and remove containers (data volume is preserved)
docker compose down

# Stop and remove containers AND the data volume
docker compose down -v
```

### Ports

| Service         | Host port | Container port |
| --------------- | --------- | -------------- |
| Spring Boot API | 8080      | 8080           |
| PostgreSQL      | 5433      | 5432           |

Inside Docker Compose, the backend connects to PostgreSQL using the service hostname:

```
jdbc:postgresql://postgres:5432/expense_tracker
```

PostgreSQL data is persisted in the named Docker volume `postgres_data`.

---

## API Reference

All protected endpoints require a JWT Bearer token:

```http
Authorization: Bearer <token>
```

### Authentication

#### `POST /api/auth/login`

Authenticates a user and returns a JWT.

**Request body:**

```json
{
  "email": "user@example.com",
  "password": "your_password"
}
```

**Response `200`:**

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9..."
}
```

**Errors:**

- `401` — invalid credentials

---

### Users

#### `POST /api/users`

Registers a new user. Passwords are stored with BCrypt.

**Request body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "your_password"
}
```

**Response `201`:** user object (without password)

**Errors:**

- `400` — missing or invalid fields
- `409` — email already registered

---

### Expenses

All expense endpoints require JWT authentication. Users can only access their own expenses.

#### `GET /api/expenses`

Returns a paginated list of expenses for the authenticated user.

**Query parameters:**

| Parameter  | Type   | Description                         | Example       |
| ---------- | ------ | ----------------------------------- | ------------- |
| `category` | string | Filter by category                  | `FOOD`        |
| `from`     | date   | Start date inclusive (`yyyy-MM-dd`) | `2026-11-01`  |
| `to`       | date   | End date inclusive (`yyyy-MM-dd`)   | `2026-11-30`  |
| `page`     | int    | Page number (0-based)               | `0`           |
| `size`     | int    | Page size                           | `10`          |
| `sort`     | string | Sort field and direction            | `amount,desc` |

**Example:**

```
GET /api/expenses?category=FOOD&from=2026-11-01&to=2026-11-30&page=0&size=10&sort=expenseDate,desc
```

**Response `200`:** paginated object with `content`, `totalElements`, `totalPages`, `number`, `size`.

#### `GET /api/expenses/{id}`

Returns a single expense belonging to the authenticated user.

**Errors:**

- `404` — expense not found or belongs to another user

#### `POST /api/expenses`

Creates a new expense. The user is determined from the JWT — do not send `userId` in the body.

**Request body:**

```json
{
  "description": "Lunch at Wendy's",
  "amount": 20000,
  "category": "FOOD",
  "expenseDate": "2026-11-15"
}
```

**Valid categories:** `FOOD`, `TRANSPORT`, `ENTERTAINMENT`, `BILLS`, `HEALTH`, `SHOPPING`, `OTHER`

**Response `201`:** created expense object

**Errors:**

- `400` — missing/invalid fields

#### `PUT /api/expenses/{id}`

Updates an existing expense belonging to the authenticated user.

**Request body:** same fields as `POST /api/expenses`

**Response `200`:** updated expense object

**Errors:**

- `400` — invalid fields
- `404` — expense not found or belongs to another user

#### `DELETE /api/expenses/{id}`

Deletes an expense belonging to the authenticated user.

**Response `204`:** no content

**Errors:**

- `404` — expense not found or belongs to another user

---

### Statistics

All statistics endpoints require JWT authentication. Results are always scoped to the authenticated user.

All parameters are optional. When omitted, results cover all recorded expenses.

#### `GET /api/statistics/summary`

Returns aggregate statistics for the given period.

**Query parameters:**

| Parameter | Type | Description                         | Example      |
| --------- | ---- | ----------------------------------- | ------------ |
| `from`    | date | Start date inclusive (`yyyy-MM-dd`) | `2026-11-01` |
| `to`      | date | End date inclusive (`yyyy-MM-dd`)   | `2026-11-30` |

**Response `200`:**

```json
{
  "totalAmount": 350000.0,
  "transactionCount": 14,
  "averageAmount": 25000.0
}
```

#### `GET /api/statistics/by-category`

Returns spending breakdown per category.

**Query parameters:** same as `/summary`

**Response `200`:**

```json
[
  {
    "category": "FOOD",
    "totalAmount": 180000.0,
    "transactionCount": 8,
    "percentage": 51.43
  },
  {
    "category": "TRANSPORT",
    "totalAmount": 170000.0,
    "transactionCount": 6,
    "percentage": 48.57
  }
]
```

#### `GET /api/statistics/by-date`

Returns spending totals grouped by period.

**Query parameters:**

| Parameter | Type | Description                                          | Example      |
| --------- | ---- | ---------------------------------------------------- | ------------ |
| `from`    | date | Start date inclusive                                 | `2026-11-01` |
| `to`      | date | End date inclusive                                   | `2026-11-30` |
| `groupBy` | enum | `DAY`, `WEEK`, or `MONTH`. Auto-selected if omitted. | `DAY`        |

Auto-selection logic when `groupBy` is omitted:

- Range ≤ 31 days → `DAY`
- Range ≤ 180 days → `WEEK`
- Range > 180 days → `MONTH`

**Response `200`:**

```json
[
  { "period": "2026-11-01", "totalAmount": 45000.0, "transactionCount": 2 },
  { "period": "2026-11-02", "totalAmount": 20000.0, "transactionCount": 1 }
]
```

---

## Swagger / OpenAPI

Interactive API documentation is available when the backend is running:

| Resource     | URL                                     |
| ------------ | --------------------------------------- |
| Swagger UI   | `http://localhost:8080/swagger-ui.html` |
| OpenAPI JSON | `http://localhost:8080/v3/api-docs`     |

**To test protected endpoints in Swagger:**

1. Call `POST /api/auth/login` and copy the returned token.
2. Click the **Authorize** button (top right).
3. Enter: `Bearer <your_token>`
4. Protected endpoints are now available.

---

## Error Responses

All errors follow a consistent JSON structure:

```json
{
  "status": 400,
  "message": "Description of what went wrong"
}
```

Validation errors (field-level) include an additional `errors` map:

```json
{
  "status": 400,
  "message": "Validation failed",
  "errors": {
    "amount": "must be greater than 0",
    "category": "must not be null"
  }
}
```

| Status | Meaning                                                                 |
| ------ | ----------------------------------------------------------------------- |
| `400`  | Invalid request body, field validation failure, or bad parameter format |
| `401`  | Missing, expired, or invalid JWT                                        |
| `404`  | Resource not found or owned by another user                             |
| `409`  | Conflict (e.g., email already registered)                               |

---

## Security Notes

- `.env` is listed in `.gitignore` and must never be committed.
- `local-notes/` is also excluded from version control.
- JWT tokens are validated on every request via `JwtAuthenticationFilter`.
- Expense ownership is enforced at the query level — filtering always includes the authenticated user's ID.
- Passwords are never returned in API responses.

---

## Development Status

| Phase                                                   | Status      |
| ------------------------------------------------------- | ----------- |
| Spring Boot backend (CRUD, auth, filters, pagination)   | ✅ Complete |
| React frontend (dashboard, expenses, theme, responsive) | ✅ Complete |
| Statistics endpoints (backend)                          | ✅ Complete |
| Statistics page (frontend)                              | ✅ Complete |
| Documentation                                           | ✅ Complete |
| Dockerize frontend + full Compose stack                 | 🔲 Pending  |
| ASP.NET Core equivalent backend                         | 🔲 Pending  |

---

## License

This project is whatever.
