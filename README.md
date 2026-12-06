# spec-anchored-starter

A lightweight, **non-destructive** starter and overlay toolkit for **Spec-Anchored AI Engineering** powered by [OpenSpec](https://github.com/Fission-AI/OpenSpec), tiered change triage, runnable quality gates, and stack presets.

Designed to work cleanly across **greenfield MVPs**, **active brownfield repositories**, **safe refactors**, and **fast hotfixes** — without polluting shared company repositories with personal agent skill files.

---

## Why Spec-Anchored Development?

Most AI coding setups fall into one of two traps:
1. **Prompt-only chaos:** Agents generate code from ephemeral chat prompts; architecture and edge cases drift after week two.
2. **Process bloat:** Heavy PRD/spec ceremony applied blindly to every 3-line bugfix until the team abandons the workflow.

**Spec-Anchored Development** solves both:
- **Living specs over stale docs:** OpenSpec merges completed delta specs into `openspec/specs/` on archive, keeping specs aligned with shipped code.
- **Tiered triage (`Tier 0 / 1 / 2`):** Trivial fixes skip spec ceremony; behavior changes get lean delta specs; refactors get characterization safety nets.
- **Overlay-first:** Apply to an empty folder *or* an existing production repo without overwriting existing files.
- **Deterministic CI gates:** Pull requests validate OpenSpec structure with `openspec validate --all --strict`.

---

## Change Triage Matrix (4 Modes)

| Mode / Tier | When to use | Workflow |
| :--- | :--- | :--- |
| **Tier 0 — Hotfix / Trivial** | Typo, config tweak, localized bugfix with zero contract/behavior change | Regression test -> fix -> verify -> PR (no OpenSpec) |
| **Tier 1 — Small Feature / Behavior Bugfix** | New endpoint/UI slice or bugfix that changes observable behavior | `propose` -> `apply` -> `verify-change` -> `archive` |
| **Tier 2 — Greenfield MVP / Major Feature** | New capability, multi-module change, or cross-repo API boundary | `explore` -> `propose` -> `design` -> `tasks` -> `apply` -> `verify-change` -> `archive` + ADR |
| **Tier 2 — Safe Refactor** | Internal restructuring (`BillingGateway` extraction, legacy cleanup) | Characterization tests -> `propose` + `design` -> incremental refactor -> `verify-change` -> `archive` |

---

## Quickstart

### Prerequisites
- Node.js `>= 20`
- OpenSpec CLI:
  ```bash
  npm install -g @fission-ai/openspec@latest
  ```

### 0. Run Directly Without Cloning (npx)
```bash
npx github:seberatolmez/spec-anchored-starter --target ../my-app --preset ts-nextjs
```

### 1. New Greenfield Project
```bash
node scripts/apply.mjs --target ../my-new-app --mode greenfield --preset ts-nextjs,ai-evals
```

### 2. Overlay onto an Existing (Brownfield) Repository
Default behavior is **strictly non-destructive** — existing files (like an existing `AGENTS.md` or `.github/PULL_REQUEST_TEMPLATE.md`) are skipped unless `--force` is passed.

```bash
# Preview changes without touching disk
node scripts/apply.mjs --target ../existing-service --preset java-spring --dry-run

# Apply non-destructively
node scripts/apply.mjs --target ../existing-service --preset java-spring
```

### CLI Options
| Flag | Description |
| :--- | :--- |
| `--target <dir>` | Target repository directory (required) |
| `--mode <greenfield\|brownfield>` | Adoption mode (auto-detected from target directory if omitted) |
| `--preset <list>` | Comma-separated or repeatable: `ts-nextjs`, `java-spring`, `ai-evals`, `none` |
| `--project-name <name>` | Override project name (defaults to target folder name) |
| `--dry-run` | Print planned creates/skips/overwrites without writing files |
| `--force` | Overwrite existing files |

---

## Global vs. Project-Scoped Skills

To avoid cluttering shared or company repositories with tool-specific skill folders, keep engineering skills installed **globally** at the user level (`~/.agents/skills/`) and commit only agent-agnostic project artifacts (`AGENTS.md`, `openspec/`, `docs/`, `.github/`):

```bash
# Enable OpenSpec workflows globally (select "verify" alongside core workflows)
openspec config profile
openspec init --tools antigravity,agents --scope global

# Install curated engineering skills globally (example using skills CLI)
npx skills add addyosmani/agent-skills -g -y \
  -s test-driven-development incremental-implementation debugging-and-error-recovery \
     doubt-driven-development code-review-and-quality security-and-hardening \
     idea-refine interview-me
```

If an entire team standardizes on the same workflow, run `openspec init --scope project` to commit skill definitions inside the repository.

---

## Stack Presets

- **`ts-nextjs`** — Adds `pnpm` lint/typecheck/test/build commands and `docs/architecture/frontend-standards.md` (Server/Client boundaries, Zod validation).
- **`java-spring`** — Adds Maven test/verify commands, JDK toolchain guidance, and `docs/architecture/backend-standards.md` (upstream-fork & contract stability guardrails).
- **`ai-evals`** — Adds a zero-dependency runnable eval harness (`evals/run.mjs` + `evals/datasets/smoke.jsonl`) supporting deterministic CI `--mock` runs and pluggable live model adapters.

---

## CI Spec Gate

Every generated project includes `.github/workflows/spec-gate.yml`, which runs:
```bash
openspec validate --all --strict
```
on pull requests and pushes to `main`/`master`, catching malformed delta headers, missing `WHEN/THEN` scenarios, or incomplete spec artifacts before merge.

---

## Worked Examples (`examples/`)

- [`examples/01-greenfield-mvp`](examples/01-greenfield-mvp) — `waitlist` capability proposal, spec delta, and vertical-slice tasks.
- [`examples/02-brownfield-feature`](examples/02-brownfield-feature) — `webhooks` retry & dead-letter delta (`MODIFIED` + `ADDED` requirements).
- [`examples/03-safe-refactor`](examples/03-safe-refactor) — `billing` adapter extraction with design rationale and characterization test invariants.

---

## Repository Tests

```bash
node --test tests/*.test.mjs
```

## License

[MIT](LICENSE)
