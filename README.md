# Expense Tracker

**Disclaimer**
This project was made for my own tracking of expenses, I used excel with some random colors, tags and numbers, but I wanted something better to filter out expenses and graph it. Probably would be easier to google and do it on Excel but whatever.

Also used AI (no agents) by manually reading, copying and then pasting the code (Miss stackoverflow(?))

**END**

REST API for managing personal expenses, built with Spring Boot, Java, PostgreSQL and JWT authentication.

## Tech Stack

- Java 21
- Spring Boot 4.1.0
- Spring Data JPA / Hibernate
- PostgreSQL
- Spring Security
- JWT with JJWT
- BCrypt
- Bean Validation
- OpenAPI / Swagger UI
- Maven Wrapper
- Docker
- Docker Compose

## Features

- User registration
- BCrypt password hashing
- User authentication with JWT
- JWT-protected endpoints
- User-specific expense isolation
- Expense CRUD
- Category filtering
- Date range filtering
- Pagination
- Sorting
- Request validation
- Global exception handling
- Business-specific exceptions
- PostgreSQL constraints
- OpenAPI / Swagger documentation
- Dockerized backend and database

## Project Structure

```text
src/
├── main/
│ │  ├── java/
│ │  │   └── expensetracker/
│ │  │       ├── config/
│ │  │       ├── controller/
│ │  │       ├── dto/
│ │  │       ├── exception/
│ │  │       ├── model/
│ │  │       ├── repository/
│ │  │       └── service/
│ │  │
│ │  └── resources/
│ │      └── application.yaml
│ │
│ └── test/
│   └── java/
│
├── Dockerfile
├── .dockerignore
├── docker-compose.yml
├── pom.xml
├── mvnw
├── mvnw.cmd
└── README.md
```

The application currently follows a conventional Controller → Service → Repository architecture.

The project is intentionally kept simple while maintaining boundaries that can later be reorganized into a modular monolith.

## Local development

- Java 21
- PostgreSQL
- Git

## Docker

- Docker Desktop
- Docker Compose

No global Maven installation is required because the project includes the Maven Wrapper.

## Environment Variables

Create a `.env` file in the project root:

```env
DB_URL=jdbc:postgresql://localhost:5432/expense_tracker
DB_USERNAME=postgres
DB_PASSWORD=your_database_password

JWT_SECRET=your_long_random_secret_key
JWT_EXPIRATION=3600000
```

`JWT_SECRET` must be a sufficiently long random secret suitable for HMAC JWT signing.

`JWT_EXPIRATION` is expressed in milliseconds.

The `.env` file must not be committed to Git.

## Database

The application uses a PostgreSQL database named:

```text
expense_tracker
```

The current development configuration uses:

```yaml
spring:
  jpa:
    hibernate:
      ddl-auto: update
```

This allows Hibernate to update the database schema during development.

## Running LOCALLY

From the project root:

```powershell
cd backend
.\mvnw.cmd compile
```

To start the backend:

```powershell
cd backend
.\mvnw.cmd "-Dmaven.test.skip=true" spring-boot:run
```

The API will be available at:

```text
http://localhost:8080
```

## Running with Docker Compose

Docker is the recommended way to run the complete backend stack.

### 1. Build the backend image

From the project root:

```powershell
docker compose up --build
```

### 2. Start PostgreSQL and Spring Boot

```powershell
docker compose up -d
```

This starts:

```text
PostgreSQL
    ↓
Spring Boot
```

Check the containers:

```powershell
docker compose ps
```

View logs:

```powershell
docker compose logs -f
```

The backend will be available at:

```text
http://localhost:8080
```

PostgreSQL is exposed to the host on:

```text
localhost:5433
```

Inside Docker Compose, the backend connects to PostgreSQL using:

```text
jdbc:postgresql://postgres:5432/expense_tracker
```

The hostname `postgres` is the Docker Compose service name.

### 3. Stop the stack

```powershell
docker compose down
```

The PostgreSQL data is stored in the named Docker volume:

```text
postgres_data
```

To remove the containers and the database volume:

```powershell
docker compose down -v
```

## Docker Architecture

The backend uses a multi-stage Docker build.

```text
Maven + JDK 21
      ↓
   build JAR
      ↓
JRE 21 Alpine
      ↓
Spring Boot container
```

The final runtime image does not contain Maven or the project source code.

The Docker build also skips test compilation:

```text
-Dmaven.test.skip=true
```

because the current project is intentionally proceeding without relying on the problematic local test execution environment.

## Swagger / OpenAPI

Swagger UI:

```text
http://localhost:8080/swagger-ui.html
```

OpenAPI JSON:

```text
http://localhost:8080/v3/api-docs
```

Swagger provides an `Authorize` button for the JWT Bearer authentication scheme.

### Authentication flow

1. Call `POST /api/auth/login`.
2. Copy the returned JWT token.
3. Click `Authorize` in Swagger.
4. Enter the JWT token.
5. Execute the protected endpoints.

Protected endpoints require:

```http
Authorization: Bearer <JWT>
```

## API Endpoints

### Authentication

#### POST `/api/auth/login`

Authenticates a user and returns a JWT.

Example request:

```json
{
  "email": "user@example.com",
  "password": "your_password"
}
```

Example response:

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9..."
}
```

### Users

#### POST `/api/users`

Creates a new user.

Example request:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "your_password"
}
```

The password is stored using BCrypt hashing.

### Expenses

All expense endpoints require JWT authentication.

#### GET `/api/expenses`

Returns expenses belonging to the authenticated user.

Optional filters:

```text
category
from
to
page
size
sort
```

Example:

```text
GET /api/expenses?category=FOOD&from=2026-09-01&to=2026-09-30&page=0&size=10&sort=amount,desc
```

#### GET `/api/expenses/{id}`

Returns a specific expense belonging to the authenticated user.

#### POST `/api/expenses`

Creates an expense.

The user is obtained from the JWT. `userId` must not be sent in the request body.

Example:

```json
{
  "description": "Wendys",
  "amount": 20000,
  "category": "FOOD",
  "expenseDate": "2026-09-07"
}
```

#### PUT `/api/expenses/{id}`

Updates an existing expense belonging to the authenticated user.

Example:

```json
{
  "description": "Wendys updated",
  "amount": 25000,
  "category": "FOOD",
  "expenseDate": "2026-09-07"
}
```

#### DELETE `/api/expenses/{id}`

Deletes an expense belonging to the authenticated user.

Returns:

```text
204 No Content
```

## Authentication and Authorization

The application uses stateless JWT authentication.

The authentication flow is:

```text
POST /api/auth/login
        ↓
User credentials validated
        ↓
JWT generated
        ↓
Client sends Bearer token
        ↓
JwtAuthenticationFilter
        ↓
SecurityContext
        ↓
Protected endpoint
```

Expenses are always queried using the authenticated user's ID. A user cannot access another user's expenses by changing the expense ID.

## Error Handling

The API uses a centralized `GlobalExceptionHandler`.

Examples of supported errors include:

```text
400 Bad Request
401 Unauthorized
404 Not Found
409 Conflict
```

Validation errors return a structured error response.

Invalid or missing JWT tokens return:

```json
{
  "status": 401,
  "message": "Unauthorized"
}
```

## Development Status

### Completed

- Spring Boot backend
- PostgreSQL persistence
- Expense CRUD
- User registration
- BCrypt authentication
- JWT authentication
- User-scoped expenses
- Validation
- Exception handling
- Pagination and filtering
- Database constraints
- OpenAPI / Swagger
- Dockerfile
- Docker Compose with PostgreSQL

### Next Steps

1. Create a minimal React frontend.
2. Dockerize the frontend.
3. Complete the full Docker Compose stack.
4. Create an equivalent ASP.NET Core implementation using the same requirements.

## License

This project is whatever.
