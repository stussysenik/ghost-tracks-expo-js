#!/usr/bin/env node
/**
 * Enforce the load-bearing root-hoist invariant from CLAUDE.md §12.
 * npm nests identical peer versions; Tamagui needs ONE runtime instance and
 * Metro's transformer needs babel-preset-expo at the project root.
 * Run after every install (postinstall) and asserted by verify.sh.
 */
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const nm = join(root, 'node_modules');
const skip = new Set(['.bin', '.git', '.expo', '.flowdeck', 'ios', 'android', 'dist', 'build']);

function findPackageDirs(pkg) {
  const parts = pkg.split('/');
  const leaf = parts.at(-1);
  const found = [];
  const walk = (dir) => {
    let entries;
    try {
      entries = readdirSync(dir);
    } catch {
      return;
    }
    for (const name of entries) {
      const path = join(dir, name);
      if (skip.has(name) || !lstatSync(path).isDirectory()) continue;
      if (name === leaf) {
        const parent = basename(dir);
        const grandparent = basename(dirname(dir));
        const matches =
          parts.length === 1
            ? parent === 'node_modules'
            : parent === parts[0] && grandparent === 'node_modules';
        if (matches) found.push(path);
      }
      walk(path);
    }
  };
  walk(nm);
  return found;
}

function hoist(pkg) {
  const dirs = findPackageDirs(pkg);
  const atRoot = join(nm, pkg);
  if (!existsSync(atRoot)) {
    if (!dirs.length) throw new Error(`hoist: ${pkg} not found anywhere`);
    mkdirSync(dirname(atRoot), { recursive: true });
    cpSync(dirs[0], atRoot, { recursive: true });
  }
  for (const dir of dirs) {
    if (resolve(dir) !== resolve(atRoot)) rmSync(dir, { recursive: true, force: true });
  }
  console.log(`hoist: ${pkg} → single root instance`);
}

for (const pkg of ['@tamagui/web', 'babel-preset-expo']) hoist(pkg);
