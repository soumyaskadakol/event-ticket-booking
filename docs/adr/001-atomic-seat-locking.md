# ADR 001: Atomic Seat Locking for Concurrency Safety

## Context
Standard read-then-write seat checks (`if (seats >= tickets) decrement`) suffer from race conditions when multiple users book the final seats simultaneously, causing overselling.

## Decision
Use a Prisma `$transaction` combined with an atomic conditional update:
`updateMany({ where: { id, seatsAvailable: { gte: tickets } }, data: { seatsAvailable: { decrement: tickets } } })`.

## Consequences
- Zero overselling under concurrent load (verified by `concurrency.test.ts` with 10 simultaneous requests for 3 seats).
- Conflicts fail cleanly with HTTP `409 Conflict`.
