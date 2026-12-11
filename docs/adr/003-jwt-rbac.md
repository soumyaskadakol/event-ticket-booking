# ADR 003: Stateless JWT & Role-Based Access Control

## Context
The API must protect all event and booking routes and restrict event/seat management to `ADMIN` users.

## Decision
Issue signed JWTs (`sub`, `email`, `role`) on `/api/auth/register` and `/api/auth/login`, enforced by `requireAuth` and `requireAdmin` middleware.
