# Secure Student Management System

A runnable full-stack starter using React + Vite + Tailwind, Express, MySQL, JWT in HttpOnly cookies, role-based authorization, CRUD, search, pagination, Jest/Supertest and k6.

## Requirements
- Node.js 20+ and npm
- MySQL 8+
- VS Code (optional)
- Postman (optional)

## 1. Database
Open MySQL Workbench, run `database/schema.sql`. This creates the database and tables.

Create an admin account only after registering a normal account through the UI/API:
```sql
USE student_management;
UPDATE users SET role = 'admin' WHERE email = 'your-admin-email@example.com';
```
Log out and log in again to receive a token with the updated role.

## 2. Backend
Open CMD in `backend`:
```cmd
copy .env.example .env
```
Edit `.env` with your MySQL password and a long random JWT secret. Then:
```cmd
npm install
npm run dev
```
API health check: http://localhost:5000/api/health

## 3. Frontend
Open a second VS Code terminal in `frontend`:
```cmd
npm install
npm run dev
```
Open http://localhost:5173

Register a student account. Promote it to admin using the SQL above, then log out and log in again to access admin CRUD.

## 4. API routes
- POST `/api/auth/register`
- POST `/api/auth/login`
- POST `/api/auth/logout`
- GET `/api/auth/me`
- GET `/api/students?page=1&limit=10&search=IT&department=IT&year=4` (admin)
- GET `/api/students/stats` (admin)
- POST `/api/students` (admin)
- PUT `/api/students/:id` (admin)
- DELETE `/api/students/:id` (admin)

All protected endpoints use the HttpOnly JWT cookie. For local development, frontend and backend run on the same machine and the backend CORS origin is configured in `.env`.

## 5. Tests
Backend unit/integration tests:
```cmd
cd backend
npm test
```
The tests use an isolated mocked database layer for controller-independent health/auth middleware checks. For full database integration tests, use a dedicated test database and add integration fixtures before running them.

## 6. k6 load test
Install k6, start the backend, then from the project root:
```cmd
k6 run testing/k6/students-load.js
```
The script expects an admin cookie. Set `BASE_URL` and `AUTH_COOKIE` as environment variables. Example CMD:
```cmd
set BASE_URL=http://localhost:5000
set AUTH_COOKIE=token=YOUR_ADMIN_JWT
k6 run testing/k6/students-load.js
```
Do not use production credentials in test scripts.

## 7. Postman
Import `testing/postman/Student-Management.postman_collection.json`. Set collection variable `baseUrl` to `http://localhost:5000`. Postman automatically stores the cookie in its cookie jar after login/register when cookie handling is enabled.

## 8. Security notes before production
This is a strong educational starter, not a security-audited production release. Before public deployment:
- Use HTTPS and secure cookies.
- Configure exact CORS origins and CSRF protection for cookie-authenticated state-changing requests (this starter uses SameSite=Lax; deployment topology may require a synchronizer/double-submit CSRF token).
- Add email verification, password reset, audit logs and account lockout/monitoring.
- Use least-privilege MySQL credentials, backups, migrations and secret management.
- Review ZAP findings manually; do not run active scans against systems you do not own.
- Use database migrations and integration tests against a dedicated test database.
- For large datasets, evaluate query plans and consider FULLTEXT indexes or a search service for substring search.
- Configure Vercel frontend and backend hosting separately. Set `VITE_API_URL` to the deployed backend URL and configure cookie/CORS/SameSite settings for the actual domains.

## 9. Architecture
- `backend/src/config`: MySQL connection pool
- `backend/src/controllers`: request handling
- `backend/src/middleware`: auth, validation and errors
- `backend/src/routes`: REST routes
- `frontend/src`: React pages and API client
- `database/schema.sql`: relational schema and indexes
