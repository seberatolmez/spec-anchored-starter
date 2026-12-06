# Spec Delta

## MODIFIED Requirements

### Requirement: Downstream delivery reliability
The webhook dispatcher SHALL retry deliveries that fail with network errors, timeouts, or HTTP `5xx` / `429` responses up to 3 additional attempts using exponential backoff, while preserving existing `X-Signature-256` HMAC headers on every attempt.

#### Scenario: Transient 503 followed by 200 succeeds
- **WHEN** the downstream endpoint returns HTTP `503` on attempt 1 and HTTP `200` on attempt 2
- **THEN** the dispatcher schedules attempt 2 after the backoff interval, includes the identical `X-Signature-256` header, and marks the delivery as `delivered`

#### Scenario: Permanent 400 client error is not retried
- **WHEN** the downstream endpoint returns HTTP `400`
- **THEN** the dispatcher does not retry and records the event immediately as `failed_permanent`

## ADDED Requirements

### Requirement: Dead-letter persistence after exhausted retries
The system SHALL move a webhook event to the dead-letter store once all retry attempts are exhausted, capturing the final status code, attempt count, and timestamp without blocking subsequent queued events.

#### Scenario: All retries return 502 Bad Gateway
- **WHEN** the initial delivery and all 3 retry attempts fail with HTTP `502`
- **THEN** the event is recorded in `webhook_dead_letters` with `attempts = 4` and `lastStatus = 502`
