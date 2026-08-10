/**
 * The factory: turns a change's tasks.md checklist into an executable gate.
 *
 * Each `- [ ]` task may carry a `Verify: \`command\`` line. Closing a task runs
 * that command; the task only checks off if it exits 0, and the run is recorded
 * in tasks/state.json + session.log. This is the rung-based gating discipline:
 * nothing ships on faith — a closed task is a task whose proof ran green.
 *
 * Ported from valoric-typescript. Adapted so the Verify command runs in the
 * project root and the persisted state is a flat per-factory record (this repo
 * has one factory, not valoric's multi-change swarm).
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

export type FactoryTask = { line: number; label: string; checked: boolean };

export function listTasks(markdown: string): FactoryTask[] {
  return [...markdown.matchAll(/^- \[([ xX])\] (.+)$/gm)].map((match) => ({
    line: markdown.slice(0, match.index ?? 0).split('\n').length,
    label: match[2] ?? '',
    checked: (match[1] ?? '').toLowerCase() === 'x'
  }));
}

export function resolveTask(markdown: string, selector: string): FactoryTask {
  const needle = selector.trim().toLowerCase();
  const matches = listTasks(markdown).filter((t) => t.label.toLowerCase().includes(needle));
  if (matches.length !== 1) {
    throw new Error(matches.length === 0 ? `task not found: ${selector}` : `task selector ambiguous: ${selector}`);
  }
  const task = matches[0];
  if (task === undefined) throw new Error(`task not found: ${selector}`);
  if (task.checked) throw new Error(`task already closed: ${selector}`);
  return task;
}

export function closeTask(markdown: string, task: FactoryTask): string {
  const lines = markdown.split('\n');
  const line = lines[task.line - 1];
  if (line === undefined) throw new Error(`task line missing: ${task.line}`);
  lines[task.line - 1] = line.replace('- [ ]', '- [x]');
  return lines.join('\n');
}

/** A task's `Verify:` command may sit up to ten lines below the task line. */
export function declaredGate(markdown: string, task: FactoryTask): string {
  const lines = markdown.split('\n').slice(task.line, task.line + 10);
  const verify = lines.find((l) => /^\s*-?\s*Verify:\s*`[^`]+`/.test(l));
  const command = verify?.match(/`([^`]+)`/)?.[1];
  if (command === undefined) throw new Error(`task has no nearby Verify command: ${task.label}`);
  return command;
}

type GateRecord = { date: string; unit: string; exit: number; ran: string[] };
type FactoryState = { gates: Record<string, GateRecord> };

function recordGate(root: string, task: FactoryTask, command: string, exit: number): void {
  const path = resolve(root, 'tasks/state.json');
  let state: FactoryState = { gates: {} };
  try {
    state = JSON.parse(readFileSync(path, 'utf8')) as FactoryState;
  } catch {
    // first run — start clean
  }
  state.gates.factory = {
    date: new Date().toISOString().slice(0, 10),
    unit: task.label,
    exit,
    ran: [command]
  };
  writeFileSync(path, `${JSON.stringify(state, null, 2)}\n`);
}

export function closeChange(root: string, change: string, selector: string): void {
  const taskPath = resolve(root, 'openspec/changes', change, 'tasks.md');
  const original = readFileSync(taskPath, 'utf8');
  const task = resolveTask(original, selector);
  const command = declaredGate(original, task);
  const result = spawnSync('bash', ['-lc', command], { cwd: root, encoding: 'utf8', stdio: 'inherit' });
  const exit = result.status ?? 1;
  if (exit !== 0) throw new Error(`gate failed: ${command}`);
  recordGate(root, task, command, exit);
  writeFileSync(taskPath, closeTask(original, task));
  appendFileSync(
    resolve(root, 'tasks/session.log'),
    `${new Date().toISOString()} factory ${change} — closed: ${task.label}; gate: ${command}\n`
  );
}

/** Validate a change's task packets: every task declares a runnable Verify gate. */
export function validatePackets(root: string, change: string): void {
  const taskPath = resolve(root, 'openspec/changes', change, 'tasks.md');
  const markdown = readFileSync(taskPath, 'utf8');
  const tasks = listTasks(markdown);
  if (tasks.length === 0) throw new Error(`no tasks in ${change}/tasks.md`);
  const bad: string[] = [];
  for (const task of tasks) {
    try {
      declaredGate(markdown, task);
    } catch {
      bad.push(task.label);
    }
  }
  if (bad.length > 0) {
    throw new Error(`tasks missing a Verify gate:\n  - ${bad.join('\n  - ')}`);
  }
  console.log(`factory: ${tasks.length} task packet(s) in ${change} all declare a gate`);
}

function main(): void {
  const [, , root, action, change, selector] = process.argv;
  if (!root || !change) {
    console.error('usage: factory <root> close <change> <task-selector>');
    console.error('       factory <root> validate <change>');
    process.exit(2);
  }
  if (action === 'validate') {
    validatePackets(root, change);
    return;
  }
  if (action === 'close' && selector) {
    closeChange(root, change, selector);
    return;
  }
  console.error('usage: factory <root> close <change> <task-selector>');
  console.error('       factory <root> validate <change>');
  process.exit(2);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
