# Employee Directory

A small full-stack app to view, search, add, edit and deactivate employees.

- **Backend:** NestJS + TypeORM, PostgreSQL
- **Frontend:** React (Vite, TypeScript) with TanStack Query for the API calls
- **Layout:** one repo, two folders: `backend/` and `frontend/`

## Prerequisites

- Node.js 20 or newer
- PostgreSQL running locally

## Setup

### 1. Database

Create an empty database:

```bash
createdb employee_directory
```

The tables are not created by the app itself. Step 2 does that with `npm run db:init`.

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env     # then set DATABASE_URL to match your Postgres user/password
npm run db:init          # creates the table and loads sample data
npm run start:dev        # http://localhost:3000
```

`DATABASE_URL` has the form `postgres://USER:PASSWORD@localhost:5432/employee_directory`. If your local Postgres has no password, leave it out: `postgres://USER@localhost:5432/employee_directory`.

`npm run db:init` runs `db/schema.sql` and `db/seed.sql`. It is safe to run again; it won't duplicate rows. To look at the data:

```bash
psql -d employee_directory -c "select employee_id, first_name, department, status from employees"
```

### 3. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev              # http://localhost:5173
```

Open http://localhost:5173. The Vite dev server forwards `/api` requests to the backend on port 3000.

## Tests

```bash
cd backend
npm test
```

The tests cover input validation (required fields, email, dates, status) and the service rules (duplicate Employee ID / email, deactivation).

## API

All routes are under `/api`.

| Method | Path | What it does |
| ------ | ---- | ------------ |
| GET | `/employees?search=&department=` | List employees. `search` matches name or email, `department` is an exact match |
| GET | `/employees/departments` | Distinct department names, used by the filter |
| GET | `/employees/:id` | One employee |
| POST | `/employees` | Create |
| PATCH | `/employees/:id` | Update |
| PATCH | `/employees/:id/deactivate` | Set status to `INACTIVE` (record is kept) |

Error responses:

- `400` for invalid input: `{ "message": "Validation failed", "errors": { "email": "Enter a valid email address" } }`
- `409` for a duplicate Employee ID or email, same shape
- `404` when the employee doesn't exist

## Technology choices

- **NestJS** – gives a clear controller / service / DTO split with little setup.
- **PostgreSQL** – relational, and unique constraints enforce the uniqueness rules.
- **TypeORM** – entity mapping and query builder; the schema itself is plain SQL in `backend/db/schema.sql` rather than generated.
- **class-validator** – validation rules sit on the DTOs and run on every request.
- **TanStack Query** – handles loading, error and refetch states for the list.
- **Plain CSS** – the UI is small, so no component library.

## Assumptions

- Deactivation sets `status` to `INACTIVE`; nothing is ever deleted. An inactive employee can be set back to Active from the edit form.
- Emails are stored in lowercase, so `A@x.com` and `a@x.com` count as the same email.
- Employee ID allows letters, numbers and hyphens, up to 20 characters. It can be edited, and stays unique.
- Department is free text. The form suggests existing departments, and the filter lists the departments already in use.
- No login, as the assignment doesn't ask for one.
- Uniqueness is checked in the service for a clear message, and the database constraints catch any race between two requests.
