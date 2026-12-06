import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { applyStarter } from '../scripts/apply.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const APPLY_SCRIPT = path.join(ROOT_DIR, 'scripts', 'apply.mjs');

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function cleanupDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
}

test('dry-run reports planned files without modifying disk', () => {
  const tempRoot = makeTempDir('sas-dry-');
  const target = path.join(tempRoot, 'new-app');
  try {
    const result = applyStarter({
      target,
      presets: ['ts-nextjs'],
      dryRun: true,
    });

    assert.equal(result.mode, 'greenfield');
    assert.equal(fs.existsSync(target), false);
    assert.ok(result.created.includes('AGENTS.md'));
    assert.ok(result.created.includes(path.join('openspec', 'config.yaml')));
    assert.ok(result.created.includes(path.join('docs', 'architecture', 'frontend-standards.md')));
    assert.equal(result.created.some((f) => f.endsWith('preset.json')), false);
  } finally {
    cleanupDir(tempRoot);
  }
});

test('greenfield apply renders placeholders cleanly and omits preset.json', () => {
  const tempRoot = makeTempDir('sas-green-');
  const target = path.join(tempRoot, 'garbi-v1');
  try {
    const result = applyStarter({
      target,
      presets: ['ts-nextjs', 'ai-evals'],
      projectName: 'garbi-v1',
    });

    assert.equal(result.mode, 'greenfield');
    assert.equal(fs.existsSync(path.join(target, 'preset.json')), false);
    assert.ok(fs.existsSync(path.join(target, '.github', 'workflows', 'spec-gate.yml')));
    assert.ok(fs.existsSync(path.join(target, 'evals', 'run.mjs')));

    const renderedFiles = [
      path.join(target, 'AGENTS.md'),
      path.join(target, 'openspec', 'config.yaml'),
      path.join(target, 'docs', 'architecture', 'overview.md'),
    ];

    for (const filePath of renderedFiles) {
      const content = fs.readFileSync(filePath, 'utf8');
      assert.match(content, /garbi-v1/);
      assert.equal(/\{\{[A-Z0-9_]+\}\}/.test(content), false, `Unrendered placeholder in ${filePath}`);
    }

    const agents = fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8');
    assert.match(agents, /pnpm lint && pnpm typecheck/);
    assert.match(agents, /node evals\/run\.mjs --mock/);
  } finally {
    cleanupDir(tempRoot);
  }
});

test('brownfield overlay is non-destructive by default and respects --force', () => {
  const target = makeTempDir('sas-brown-');
  try {
    const existingAgents = path.join(target, 'AGENTS.md');
    fs.writeFileSync(existingAgents, '# Custom Existing Agents\n', 'utf8');

    const first = applyStarter({
      target,
      presets: ['java-spring'],
    });

    assert.equal(first.mode, 'brownfield');
    assert.ok(first.skipped.includes('AGENTS.md'));
    assert.equal(fs.readFileSync(existingAgents, 'utf8'), '# Custom Existing Agents\n');
    assert.ok(fs.existsSync(path.join(target, 'openspec', 'config.yaml')));
    assert.ok(fs.existsSync(path.join(target, 'docs', 'architecture', 'backend-standards.md')));

    const forced = applyStarter({
      target,
      presets: ['java-spring'],
      force: true,
    });

    assert.ok(forced.overwritten.includes('AGENTS.md'));
    assert.match(fs.readFileSync(existingAgents, 'utf8'), /mvn test/);
  } finally {
    cleanupDir(target);
  }
});

test('CLI execution merges multiple presets and evals/run.mjs --mock passes', () => {
  const tempRoot = makeTempDir('sas-cli-');
  const target = path.join(tempRoot, 'demo-ai-app');
  try {
    execFileSync(
      process.execPath,
      [APPLY_SCRIPT, '--target', target, '--preset', 'ts-nextjs,ai-evals', '--project-name', 'demo-ai-app'],
      { stdio: 'pipe' }
    );

    const evalOutput = execFileSync(process.execPath, [path.join('evals', 'run.mjs'), '--mock'], {
      cwd: target,
      encoding: 'utf8',
    });

    assert.match(evalOutput, /Eval complete \(mock\): 3\/3 passed/);
    const reportPath = path.join(target, 'evals', 'reports', 'latest.json');
    assert.ok(fs.existsSync(reportPath));
    const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
    assert.equal(report.total, 3);
    assert.equal(report.passed, 3);
    assert.equal(report.failed, 0);
  } finally {
    cleanupDir(tempRoot);
  }
});
