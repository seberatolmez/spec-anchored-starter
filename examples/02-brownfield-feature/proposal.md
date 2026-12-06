# Proposal

## Why

Existing webhook delivery fails permanently on transient 5xx responses or network timeouts from downstream customer endpoints, causing missed order sync events in production.

## What Changes

- Introduce bounded exponential backoff retries with dead-letter recording for non-2xx webhook responses.
- Preserve existing synchronous signature header generation and event payload schema.

## Capabilities

### New Capabilities

### Modified Capabilities

- `webhooks`: Add bounded retry schedule, retryable status classification, and dead-letter persistence while preserving HMAC signature headers.

## Impact

- Existing `WebhookDispatcher` service and scheduled retry worker
- New `webhook_dead_letters` table or queue destination
- Integration tests using simulated 5xx/4xx downstream endpoints
