#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const CORE_DIR = path.join(ROOT_DIR, 'templates', 'core');
const PRESETS_DIR = path.join(ROOT_DIR, 'templates', 'presets');

const VALID_MODES = new Set(['greenfield', 'brownfield']);
const TEXT_RENDER_TARGETS = new Set([
  'AGENTS.md',
  path.join('openspec', 'config.yaml'),
  path.join('docs', 'architecture', 'overview.md'),
]);

export function listAvailablePresets() {
  if (!fs.existsSync(PRESETS_DIR)) {
    return [];
  }
  return fs
    .readdirSync(PRESETS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

export function printHelp() {
  const presets = listAvailablePresets().join(', ');
  console.log(`spec-anchored-starter — apply OpenSpec + AGENTS.md + CI spec gate to a repository

Usage:
  node scripts/apply.mjs --target <dir> [options]

Options:
  --target <dir>          Target project directory (required)
  --mode <mode>           "greenfield" or "brownfield" (auto-detected if omitted)
  --preset <list>         Comma-separated or repeatable presets: ${presets}, none
  --project-name <name>   Project name (defaults to target folder name)
  --dry-run               Show planned creates/skips/overwrites without writing files
  --force                 Overwrite existing files instead of skipping them
  -h, --help              Show this help message
`);
}

export function parseArgs(argv) {
  const options = {
    target: null,
    mode: null,
    presets: [],
    projectName: null,
    dryRun: false,
    force: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else if (arg === '--dry-run') {
      options.dryRun = true;
    } else if (arg === '--force') {
      options.force = true;
    } else if (arg === '--target' && argv[i + 1]) {
      options.target = argv[++i];
    } else if (arg.startsWith('--target=')) {
      options.target = arg.slice('--target='.length);
    } else if (arg === '--mode' && argv[i + 1]) {
      options.mode = argv[++i];
    } else if (arg.startsWith('--mode=')) {
      options.mode = arg.slice('--mode='.length);
    } else if (arg === '--preset' && argv[i + 1]) {
      options.presets.push(...argv[++i].split(',').map((s) => s.trim()).filter(Boolean));
    } else if (arg.startsWith('--preset=')) {
      options.presets.push(...arg.slice('--preset='.length).split(',').map((s) => s.trim()).filter(Boolean));
    } else if (arg === '--project-name' && argv[i + 1]) {
      options.projectName = argv[++i];
    } else if (arg.startsWith('--project-name=')) {
      options.projectName = arg.slice('--project-name='.length);
    } else {
      throw new Error(`Unknown or incomplete argument: ${arg}`);
    }
  }

  return options;
}

function detectMode(targetDir, explicitMode) {
  if (explicitMode) {
    if (!VALID_MODES.has(explicitMode)) {
      throw new Error(`Invalid --mode "${explicitMode}". Expected "greenfield" or "brownfield".`);
    }
    return explicitMode;
  }
  if (!fs.existsSync(targetDir)) {
    return 'greenfield';
  }
  const entries = fs.readdirSync(targetDir);
  return entries.length > 0 ? 'brownfield' : 'greenfield';
}

function resolvePresets(rawPresets) {
  const available = listAvailablePresets();
  const normalized = [];
  for (const item of rawPresets) {
    if (item === 'none') {
      continue;
    }
    if (!available.includes(item)) {
      throw new Error(`Unknown preset "${item}". Available presets: ${available.join(', ')}, none`);
    }
    if (!normalized.includes(item)) {
      normalized.push(item);
    }
  }
  return normalized;
}

function walkFiles(baseDir, currentDir = baseDir) {
  const results = [];
  if (!fs.existsSync(currentDir)) {
    return results;
  }
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(baseDir, fullPath));
    } else if (entry.isFile()) {
      results.push({
        fullPath,
        relPath: path.relative(baseDir, fullPath),
      });
    }
  }
  return results;
}

function loadPresetMetadata(presetNames) {
  const commands = [];
  const contextLines = [];

  for (const name of presetNames) {
    const metaPath = path.join(PRESETS_DIR, name, 'preset.json');
    if (!fs.existsSync(metaPath)) {
      continue;
    }
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    if (Array.isArray(meta.commands)) {
      commands.push(...meta.commands);
    }
    if (Array.isArray(meta.contextLines)) {
      contextLines.push(...meta.contextLines);
    }
  }

  return { commands, contextLines };
}

function renderTemplate(content, vars) {
  return content
    .replaceAll('{{PROJECT_NAME}}', vars.projectName)
    .replaceAll('{{MODE}}', vars.mode)
    .replaceAll('{{PRESETS}}', vars.presetsLabel)
    .replaceAll('{{STACK_COMMANDS}}', vars.stackCommands)
    .replaceAll('{{STACK_CONTEXT}}', vars.stackContext);
}

export function applyStarter(rawOptions) {
  if (!rawOptions.target) {
    throw new Error('--target <dir> is required.');
  }

  const targetDir = path.resolve(rawOptions.target);
  const mode = detectMode(targetDir, rawOptions.mode);
  const presets = resolvePresets(rawOptions.presets ?? []);
  const projectName = rawOptions.projectName || path.basename(targetDir);
  const { commands, contextLines } = loadPresetMetadata(presets);

  const stackCommands =
    commands.length > 0
      ? commands.join('\n')
      : [
          '- Build: `<add your build command>`',
          '- Test: `<add your test command>`',
          '- Lint / Typecheck: `<add your lint/typecheck command>`',
        ].join('\n');

  const stackContext =
    contextLines.length > 0
      ? contextLines.map((line) => `  - ${line}`).join('\n')
      : '  - Add your project-specific tech stack and verification commands here.';

  const vars = {
    projectName,
    mode,
    presetsLabel: presets.length > 0 ? presets.join(', ') : 'core-only',
    stackCommands,
    stackContext,
  };

  // Collect files from core first, then overlay preset files (excluding preset.json).
  const fileMap = new Map();

  for (const file of walkFiles(CORE_DIR)) {
    fileMap.set(file.relPath, file.fullPath);
  }

  for (const preset of presets) {
    const presetDir = path.join(PRESETS_DIR, preset);
    for (const file of walkFiles(presetDir)) {
      if (file.relPath === 'preset.json') {
        continue;
      }
      fileMap.set(file.relPath, file.fullPath);
    }
  }

  const created = [];
  const overwritten = [];
  const skipped = [];

  for (const [relPath, srcPath] of fileMap.entries()) {
    const destPath = path.join(targetDir, relPath);
    const exists = fs.existsSync(destPath);

    if (exists && !rawOptions.force) {
      skipped.push(relPath);
      continue;
    }

    if (exists) {
      overwritten.push(relPath);
    } else {
      created.push(relPath);
    }

    if (!rawOptions.dryRun) {
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      if (TEXT_RENDER_TARGETS.has(relPath)) {
        const raw = fs.readFileSync(srcPath, 'utf8');
        const rendered = renderTemplate(raw, vars);
        fs.writeFileSync(destPath, rendered, 'utf8');
      } else {
        fs.copyFileSync(srcPath, destPath);
      }
    }
  }

  return {
    targetDir,
    projectName,
    mode,
    presets,
    dryRun: Boolean(rawOptions.dryRun),
    force: Boolean(rawOptions.force),
    created: created.sort(),
    overwritten: overwritten.sort(),
    skipped: skipped.sort(),
  };
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  const summary = applyStarter(options);
  const banner = summary.dryRun ? '[DRY RUN] ' : '';
  console.log(`${banner}Applied spec-anchored-starter to ${summary.targetDir}`);
  console.log(`  Project : ${summary.projectName}`);
  console.log(`  Mode    : ${summary.mode}`);
  console.log(`  Presets : ${summary.presets.length ? summary.presets.join(', ') : 'none (core only)'}`);
  console.log(`  Created : ${summary.created.length}`);
  for (const f of summary.created) console.log(`    + ${f}`);
  if (summary.overwritten.length > 0) {
    console.log(`  Overwritten (--force): ${summary.overwritten.length}`);
    for (const f of summary.overwritten) console.log(`    ~ ${f}`);
  }
  if (summary.skipped.length > 0) {
    console.log(`  Skipped (already exists): ${summary.skipped.length}`);
    for (const f of summary.skipped) console.log(`    = ${f}`);
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  try {
    main();
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
