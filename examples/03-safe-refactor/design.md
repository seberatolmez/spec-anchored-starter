# Design

## Context

Checkout handlers currently instantiate the vendor SDK directly. We want to introduce an internal `BillingGateway` interface without altering HTTP payloads, status codes, idempotency keys, or ledger rows.

## Goals / Non-Goals

**Goals:**
- Isolate all vendor SDK imports inside a single `VendorBillingAdapter` module.
- Enable fast in-memory unit tests for `BillingService` via a fake `BillingGateway`.
- Prove zero behavioral regression with characterization tests written before moving code.

**Non-Goals:**
- Adding a second payment provider in this change.
- Changing checkout request/response schemas or webhook event formats.

## Decisions

- **Port & Adapter Boundary:** Define a minimal `BillingGateway` interface (`charge`, `refund`) owned by the billing domain rather than mirroring vendor SDK types.
- **Strangler Step:** Wire `VendorBillingAdapter` behind `BillingGateway` while keeping existing public service signatures intact.

## Risks / Trade-offs

- **Risk:** Subtle error-code mapping drift when wrapping vendor exceptions.
  - **Mitigation:** Characterization tests explicitly assert HTTP status and error codes for card declined, timeout, and duplicate idempotency key cases before and after extraction.
