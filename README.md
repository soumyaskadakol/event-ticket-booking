# EventPass — Event Ticket Booking System

A full-stack, TDD-built Event Ticket Booking System designed with **Clean Architecture**, **concurrency-safe atomic seat locking**, and a **React + Tailwind CSS** interface.

## Standout Engineering Highlights
- **Zero-Oversell Concurrency Protection:** Seat deductions use an atomic conditional update inside `prisma.$transaction`, verified by an automated 10-user parallel race-condition test (`tests/integration/concurrency.test.ts`).
- **True Red-Green-Refactor Git History:** Domain rules, Auth, Events, and Bookings were built test-first with descriptive commits.
- **Clean Architecture & ADRs:** Pure domain logic in `backend/src/domain/` decoupled from Express/Prisma, documented in `docs/adr/`.
- **Digital Ticket Stubs & Seat Visualizer:** Pass-style booking cards with locked-in booking-time pricing and an interactive venue seat-capacity grid.

## Tech Stack
- **Backend:** Node.js, TypeScript, Express, Prisma ORM (SQLite), Zod, JWT, bcryptjs, Jest + Supertest
- **Frontend:** React 18, TypeScript, Tailwind CSS v3, Webpack 5, Lucide Icons

## Local Setup

### 1. Backend
```bash
cd backend
npm install
npx prisma migrate dev
npm run seed
npm run dev
```
API runs on `http://localhost:4000`.

### 2. Frontend
```bash
cd frontend
npm install
npm start
```
App opens on `http://localhost:3000` (or `npx webpack serve --mode development --open --port 3001` if port 3000 is busy). Use **Fill Demo User** (`user@eventpass.dev` / `User123!`) or **Fill Demo Admin** (`admin@eventpass.dev` / `Admin123!`) on the login screen.

## Test Report
Run the full backend test suite with coverage:
```bash
cd backend
npm test -- --coverage
```
- **5 Test Suites Passed (18/18 Tests):**
  - `tests/unit/booking.rules.test.ts` — Ticket bounds, past-event guard, price calculation
  - `tests/integration/auth.test.ts` — Registration, duplicate email 409, login, JWT
  - `tests/integration/events.test.ts` — Admin RBAC, unique `eventCode`, multi-filter search, CRUD
  - `tests/integration/bookings.test.ts` — Booking flow, price snapshot, owner-only cancellation, add-seats
  - `tests/integration/concurrency.test.ts` — 10 concurrent requests for 3 seats (3 succeed, 7 return 409, 0 oversold)

## Screenshots
- `docs/screenshots/auth.png`
- `docs/screenshots/dashboard.png`
- `docs/screenshots/my-bookings.png`
- `docs/screenshots/admin.png`

## My AI Usage
- **AI Tools Used:** Gemini
- **How I Used Them:**
  - Brainstormed the clean layered architecture (`domain` / `application` / `infrastructure`) and atomic transaction pattern to prevent seat overselling.
  - Drafted initial Red-Green-Refactor test cases, Prisma schema, Express route boilerplate, and React + Tailwind UI components.
  - Troubleshot Windows PowerShell, Node.js, Jest, and Zod v4 environment issues step by step.
- **Reflection:** Using AI accelerated boilerplate and test scaffolding, while keeping me focused on verifying every business rule, inspecting test failures in a strict Red-Green rhythm, and ensuring concurrency safety. Raw, unedited session logs are stored in `prompts/`.
