# Tasks

## 1. Characterization Safety Net

- [ ] 1.1 Write characterization tests for `BillingService` covering successful charge, declined card (`402`), provider timeout (`504`), and idempotency key forwarding.
- [ ] 1.2 Verify all characterization tests pass against the untouched pre-refactor implementation.

## 2. Extract Port & Adapter

- [ ] 2.1 Introduce `BillingGateway` interface and `VendorBillingAdapter` with explicit error translation.
- [ ] 2.2 Refactor `BillingService` and checkout controllers to depend only on `BillingGateway`.
- [ ] 2.3 Re-run characterization suite and full test/build verification with zero regressions.
