# Tasks

## 1. Waitlist Validation & Storage

- [ ] 1.1 Define Zod schema for waitlist payload (`email`, optional `referralCode`) with trim and lowercase normalization.
- [ ] 1.2 Implement repository insert with unique email constraint and idempotent duplicate detection.
- [ ] 1.3 Verify unit tests cover valid, invalid, and duplicate email inputs (`pnpm test`).

## 2. API Route & Landing Form

- [ ] 2.1 Implement `POST /api/waitlist` returning `201`, `200`, or `400` without leaking internal errors.
- [ ] 2.2 Connect landing page waitlist form with loading, success, and validation feedback states.
- [ ] 2.3 Verify with `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build`.
