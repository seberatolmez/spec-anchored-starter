# Proposal

## Why

An early-stage SaaS landing page needs a reliable waitlist intake endpoint to validate demand and capture early-access signups before building full user authentication.

## What Changes

- Add a `waitlist` capability supporting validated email signups with idempotent duplicate handling and referral attribution.
- Keep onboarding intentionally minimal (no password accounts, no email verification flow in v1).

## Capabilities

### New Capabilities

- `waitlist`: Public waitlist email registration with validation, duplicate-safe handling, and optional referral code tracking.

### Modified Capabilities

## Impact

- New API route `POST /api/waitlist`
- New database table or storage adapter `waitlist_subscribers`
- Landing page signup form component
