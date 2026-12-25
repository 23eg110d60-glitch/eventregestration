# EventHub — Online Event Registration System

Full-stack event registration platform with a React (Vite) frontend, Node.js/Express API gateway, and Spring Boot backend.

## Project Structure

- `frontend/` — React + Vite SPA (`http://localhost:5173`)
- `middleware/` — Express API gateway, rate limiter, JWT verification, and proxy (`http://localhost:3001`)
- `backend/` — Spring Boot 3 REST API with Spring Security, JWT, H2 (dev) / PostgreSQL (prod) (`http://localhost:8080`)

## Running Locally

1. **Backend (`backend/`)**
   ```bash
   cd backend
   mvn spring-boot:run
   ```
   Default seeded accounts:
   - Admin: `admin@events.com` / `admin123`
   - User: `user@events.com` / `user123`

2. **Middleware (`middleware/`)**
   Copy `middleware/.env.example` to `middleware/.env`, ensure `JWT_SECRET` matches `app.jwt.secret` in `backend/src/main/resources/application.properties`, then run:
   ```bash
   cd middleware
   npm install
   npm run dev
   ```

3. **Frontend (`frontend/`)**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Deployment Notes

- **Backend (Render / Docker):** Use `backend/Dockerfile` (`Root Directory: backend`). Configure `APP_JWT_SECRET`, `APP_CORS_ALLOWED_ORIGINS`, and optional `SPRING_DATASOURCE_*` (PostgreSQL) environment variables.
- **Middleware (Render / Node):** `Root Directory: middleware`, build `npm install`, start `npm start`. Set `SPRING_BOOT_URL`, `JWT_SECRET`, and `ALLOWED_ORIGINS`.
- **Frontend (Vercel):** `Root Directory: frontend`, framework `Vite`. Set `VITE_API_URL` to `<middleware-url>/api`.
