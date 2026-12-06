# Spec Delta

## ADDED Requirements

### Requirement: Behavior preservation during BillingGateway extraction
The refactored `BillingService` delegating through `BillingGateway` SHALL preserve identical HTTP response codes, idempotency key forwarding, and domain error mappings established by the pre-refactor characterization suite.

#### Scenario: Card declined maps to existing 402 domain error
- **WHEN** `BillingGateway.charge` reports a declined-card error during checkout
- **THEN** `BillingService` maps it to the existing `PAYMENT_DECLINED` error code and HTTP `402` response without recording a paid order

#### Scenario: Idempotency key is forwarded unchanged
- **WHEN** checkout is invoked with an explicit `idempotencyKey`
- **THEN** the adapter forwards the exact key to the underlying provider call and prevents duplicate charges on retry
