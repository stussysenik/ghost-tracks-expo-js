#!/usr/bin/env node
/**
 * Structure is a contract, not a convention.
 * Checks invariants only — style stays with the formatter.
 */
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const failures = [];
const skip = new Set(['node_modules', '.git', '.expo', '.flowdeck', 'ios', 'android', 'dist', 'build']);

const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    if (skip.has(name)) continue;
    const path = join(dir, name);
    if (lstatSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
};

// 1. Fixed top-level roles. Source never lives at the root.
for (const forbidden of ['src', 'components', 'lib', 'models']) {
  if (existsSync(join(root, forbidden))) {
    failures.push(`forbidden top-level folder: ${forbidden}/`);
  }
}

// 2. Barrels contain exports only — never logic.
for (const file of walk(join(root, 'apps')).concat(walk(join(root, 'packages')))) {
  if (!file.endsWith('/index.ts')) continue;
  const body = readFileSync(file, 'utf8')
    .replace(/export\s+interface\s+\w+\s*\{[^}]*\}/gs, '')
    .replace(/export\s+enum\s+\w+\s*\{[^}]*\}/gs, '')
    .replace(/export\s+(type|declare)[^;]*;/gs, '')
    .replace(/export\s*\{[^}]*\}\s*from\s+['"][^'"]+['"]\s*;?/gs, '')
    .replace(/import\s*\{[^}]*\}\s*from\s+['"][^'"]+['"]\s*;?/gs, '')
    .replace(/export\s*\{[^}]*\}\s*;?/gs, '')
    .replace(/export\s+\*\s+from\s+['"][^'"]+['"]\s*;?/g, '')
    .replace(/import[^;]*;/gs, '')
    .replace(/\/\/[^\n]*/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '');
  const remaining = body.split('\n').map((line) => line.trim()).filter(Boolean);
  for (const line of remaining) {
    failures.push(`barrel has logic: ${file.replace(root + '/', '')} → ${line}`);
  }
}

// 3. Pure core files use lowercase filenames.
for (const file of walk(join(root, 'packages/core/src'))) {
  const name = file.split('/').pop();
  if (/[A-Z]/.test(name)) failures.push(`PascalCase in core: ${name}`);
}

// 4. One token source, one journal, one design contract.
for (const one of [
  'packages/ui/src/tokens.ts',
  'JOURNAL.md',
  'DESIGN.md',
]) {
  if (!existsSync(join(root, one))) failures.push(`missing canonical file: ${one}`);
}

if (failures.length) {
  console.error('structure: FAIL');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log('structure: PASS');
