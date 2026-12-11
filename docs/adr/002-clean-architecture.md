# ADR 002: Clean Layered Architecture

## Context
Business rules (ticket bounds, past-event guards, price-at-booking calculation) should be testable without booting Express or touching SQLite.

## Decision
Separate `src/domain/` (pure functions & error classes), `src/application/` (use-case services), and `src/infrastructure/` (Express routes, middleware, Prisma client).

## Consequences
- Domain unit tests run in milliseconds with zero mocks.
- Express or database layers can be swapped without rewriting core rules.
