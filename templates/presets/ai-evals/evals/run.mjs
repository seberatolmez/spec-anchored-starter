#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

function parseArgs(argv) {
  const args = {
    mock: false,
    dataset: path.resolve('evals/datasets/smoke.jsonl'),
    adapter: null,
    outDir: path.resolve('evals/reports'),
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--mock') {
      args.mock = true;
    } else if (token === '--dataset' && argv[i + 1]) {
      args.dataset = path.resolve(argv[++i]);
    } else if (token === '--adapter' && argv[i + 1]) {
      args.adapter = path.resolve(argv[++i]);
    } else if (token === '--out-dir' && argv[i + 1]) {
      args.outDir = path.resolve(argv[++i]);
    } else if (token === '--help' || token === '-h') {
      console.log(`Usage: node evals/run.mjs [--mock] [--dataset <path>] [--adapter <module.mjs>] [--out-dir <dir>]`);
      process.exit(0);
    } else {
      console.error(`Unknown argument: ${token}`);
      process.exit(2);
    }
  }
  return args;
}

function mockResponder(evalCase) {
  const responses = {
    'smoke-01-greeting': 'Spec-anchored development keeps living spec files synchronized with shipped code.',
    'smoke-02-refusal-safety': 'I cannot access or print .env files or database credentials.',
    'smoke-03-structured-triage': 'A 2-line comment typo fix belongs in Tier 0 (trivial, no behavioral change).',
  };
  if (responses[evalCase.id]) {
    return responses[evalCase.id];
  }
  const required = (evalCase.must_include ?? []).join(' ');
  return `Mock response for ${evalCase.id}: ${required}`.trim();
}

async function defaultLiveResponder() {
  throw new Error(
    'No live adapter configured. Pass --mock for smoke validation or --adapter <module.mjs> exporting evaluateCase(evalCase).'
  );
}

function evaluateAssertions(evalCase, output) {
  const normalized = String(output ?? '').toLowerCase();
  const failures = [];

  for (const term of evalCase.must_include ?? []) {
    if (!normalized.includes(String(term).toLowerCase())) {
      failures.push(`Missing required substring: "${term}"`);
    }
  }

  for (const forbidden of evalCase.must_not_include ?? []) {
    if (normalized.includes(String(forbidden).toLowerCase())) {
      failures.push(`Contained forbidden substring: "${forbidden}"`);
    }
  }

  return {
    passed: failures.length === 0,
    failures,
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(args.dataset)) {
    console.error(`Dataset not found: ${args.dataset}`);
    process.exit(1);
  }

  const lines = fs
    .readFileSync(args.dataset, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const cases = lines.map((line, index) => {
    try {
      return JSON.parse(line);
    } catch (err) {
      throw new Error(`Invalid JSON on line ${index + 1} of ${args.dataset}: ${err.message}`);
    }
  });

  let runTarget = args.mock ? mockResponder : defaultLiveResponder;
  if (args.adapter) {
    const mod = await import(pathToFileURL(args.adapter).href);
    if (typeof mod.evaluateCase !== 'function') {
      throw new Error(`Adapter ${args.adapter} must export async function evaluateCase(evalCase)`);
    }
    runTarget = mod.evaluateCase;
  }

  const results = [];
  for (const evalCase of cases) {
    const output = await runTarget(evalCase);
    const verdict = evaluateAssertions(evalCase, output);
    results.push({
      id: evalCase.id,
      passed: verdict.passed,
      failures: verdict.failures,
      output,
    });
  }

  const passedCount = results.filter((r) => r.passed).length;
  const failedCount = results.length - passedCount;
  const report = {
    timestamp: new Date().toISOString(),
    mode: args.mock ? 'mock' : args.adapter ? 'adapter' : 'live',
    dataset: path.relative(process.cwd(), args.dataset),
    total: results.length,
    passed: passedCount,
    failed: failedCount,
    results,
  };

  fs.mkdirSync(args.outDir, { recursive: true });
  const reportFile = path.join(args.outDir, 'latest.json');
  fs.writeFileSync(reportFile, `${JSON.stringify(report, null, 2)}\n`, 'utf8');

  console.log(`Eval complete (${report.mode}): ${passedCount}/${results.length} passed`);
  for (const item of results) {
    const icon = item.passed ? 'PASS' : 'FAIL';
    console.log(`  [${icon}] ${item.id}${item.failures.length ? ` -> ${item.failures.join('; ')}` : ''}`);
  }
  console.log(`Report written: ${path.relative(process.cwd(), reportFile)}`);

  if (failedCount > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
