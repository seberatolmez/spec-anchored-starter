# AI Evaluations (`evals/`)

This directory provides a zero-dependency baseline harness for testing AI/LLM behaviors against golden cases.

## Structure

- `datasets/smoke.jsonl` — JSONL evaluation cases (`id`, `input`, `must_include`, `must_not_include`, `rubric`).
- `run.mjs` — Minimal runner supporting `--mock` (deterministic CI smoke mode) and a pluggable `runTarget(evalCase)` adapter for your real model/API.
- `reports/` — Timestamped JSON eval reports (gitignored by default).

## Commands

```bash
# Deterministic smoke run (no external API keys required)
node evals/run.mjs --mock

# Run against a custom dataset
node evals/run.mjs --mock --dataset evals/datasets/smoke.jsonl
```

## Wiring Your Real Model or Agent

Edit `runTarget(evalCase)` in `evals/run.mjs` (or pass `--adapter <path-to-module.mjs>` exporting `async function evaluateCase(evalCase)`) so live runs invoke your actual endpoint/prompt pipeline and return the response string.
