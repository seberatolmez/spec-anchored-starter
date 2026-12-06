# Architecture Overview — {{PROJECT_NAME}}

> Keep this document to one concise page. Capture *why* behind structural choices in `docs/decisions/`.

## System Purpose & Mode

- **Project:** {{PROJECT_NAME}}
- **Adoption Mode:** {{MODE}}
- **Active Presets:** {{PRESETS}}

## Core Boundaries & Modules

- _List main modules/packages and what each owns._
- _Explicitly mark any upstream/vendor/legacy paths that must not be modified directly._

## Critical Flows & External Dependencies

- _Primary entrypoints, data stores, external APIs, and contract boundaries._

## Key Invariants

- _Behaviors that must never break silently (auth, idempotency, tenant/institution isolation, backwards-compatible APIs)._
