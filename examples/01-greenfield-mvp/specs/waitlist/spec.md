# Spec Delta

## Purpose

Provide an idempotent, validated public waitlist registration flow for capturing early-access signups and optional referral attribution during MVP launch.

## ADDED Requirements

### Requirement: Email validation and normalization
The system SHALL validate submitted email addresses against standard syntax rules, trim surrounding whitespace, and normalize the address to lowercase before persistence.

#### Scenario: Valid mixed-case email is submitted
- **WHEN** a visitor submits `"  Founder@Example.COM  "`
- **THEN** the system stores `"founder@example.com"` and returns HTTP `201` with `{ "status": "subscribed" }`

#### Scenario: Invalid email format is rejected
- **WHEN** a visitor submits `"not-an-email"`
- **THEN** the system returns HTTP `400` with a structured validation error and stores no record

### Requirement: Idempotent duplicate registration
The system SHALL treat repeated submissions for an already-registered normalized email address as a safe no-op without exposing whether the address was previously registered in error payloads.

#### Scenario: Duplicate email resubmitted
- **WHEN** a visitor submits an email address that already exists in `waitlist_subscribers`
- **THEN** the system does not create a duplicate row and returns HTTP `200` with `{ "status": "already_subscribed" }`
