# Tasks

## 1. Characterization & Retry Classification

- [ ] 1.1 Add characterization tests pinning existing HMAC header format and `200`/`400` dispatch behavior.
- [ ] 1.2 Implement retryable status classification (`429`, `5xx`, network/timeout) and exponential backoff schedule.

## 2. Dead-Letter Persistence & Verification

- [ ] 2.1 Persist exhausted deliveries to `webhook_dead_letters` without blocking healthy webhook deliveries.
- [ ] 2.2 Run integration test suite simulating `503 -> 200`, `400`, and `4x 502` outcomes.
