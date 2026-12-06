# Backend Standards (`java-spring`)

## Brownfield & Upstream-Fork Guardrails

- **Upstream compatibility:** Keep customizations isolated in extension/adapter packages rather than editing upstream core classes when working in forked codebases (e.g., DSpace).
- **Contract stability:** Treat REST payloads, status codes, and database schemas as public contracts. Breaking changes require an explicit delta spec and migration plan.
- **Toolchain discipline:** Match the repository's target JDK (e.g., JDK 17 vs JDK 21) and Maven wrapper (`./mvnw` or `mvn`) consistently.

## Verification Checklist

- Unit & integration tests (`mvn test` / `mvn verify`) pass after the final edit.
- Database migrations (Flyway/Liquibase) are additive and reversible or explicitly documented.
- No hardcoded secrets, credentials, or environment-specific URLs in `application*.yml`.
- Transaction boundaries (`@Transactional`), auth checks, and tenant/institution scoping are covered by tests.
