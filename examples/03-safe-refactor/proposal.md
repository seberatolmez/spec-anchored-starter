# Proposal

## Why

Billing logic is currently coupled directly to a single payment provider SDK inside checkout controllers, making provider upgrades risky and unit testing slow.

## What Changes

- Extract a `BillingGateway` port/adapter boundary behind existing checkout services.
- Establish characterization test invariants to guarantee zero observable behavior changes during refactoring.

## Capabilities

### New Capabilities

### Modified Capabilities

- `billing`: Codify existing checkout charge, idempotency key, and refund error-mapping invariants before extracting the `BillingGateway` adapter.

## Impact

- Checkout controller and `BillingService`
- New `BillingGateway` interface and provider adapter implementation
- Characterization test suite covering existing charge and refund behaviors
