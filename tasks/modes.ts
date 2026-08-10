/**
 * Loss-function-driven working stances, ported from valoric-typescript.
 *
 * Every non-trivial pass runs in a named mode that declares what it is trying
 * to prevent (loss), what it is allowed to write, and when it must stop. This
 * keeps a fast build from drifting into "while we're in here" work: the write
 * policy and stop condition are a contract the agent signs before acting.
 *
 * Modes here are trimmed to the ones the 1.0.0 product actually uses
 * (plan/build/verify/ralph); valoric's autoresearch/parallel/concurrent are
 * research-factory stances that don't earn their weight in a mobile product.
 */
export const MODE_NAMES = ['plan', 'build', 'verify', 'ralph'] as const;
export type ModeName = (typeof MODE_NAMES)[number];

export type ModeProfile = Readonly<{
  name: ModeName;
  purpose: string;
  loss: readonly string[];
  writes: string;
  stop: string;
}>;

const PROFILES: Readonly<Record<ModeName, ModeProfile>> = {
  plan: {
    name: 'plan',
    purpose: 'turn intent into one falsifiable vertical slice',
    loss: ['wrong problem', 'scope drift', 'unmeasurable success'],
    writes: 'specs and plan only',
    stop: 'the slice has an owner, gate, refusal cases, and dependency order'
  },
  build: {
    name: 'build',
    purpose: 'ship one smallest correct slice',
    loss: ['regression', 'unnamed refusal', 'unverified behavior'],
    writes: 'owned implementation paths only',
    stop: 'the declared gate is green or the slice is explicitly refused'
  },
  verify: {
    name: 'verify',
    purpose: 'prove a slice against its contract before it ships',
    loss: ['false pass', 'untested refusal', 'badge that lies'],
    writes: 'tests and evidence only',
    stop: 'the gate is green and the honest badges match the measured route'
  },
  ralph: {
    name: 'ralph',
    purpose: 'repeat bounded build loops against the next loss',
    loss: ['repeating failure', 'context drift', 'infinite work'],
    writes: 'one checkpointed slice per iteration',
    stop: 'gate green, blocker, or iteration budget exhausted'
  }
};

export function modeProfile(name: string): ModeProfile {
  const profile = PROFILES[name as ModeName];
  if (!profile) throw new Error(`unknown mode: ${name}; choose ${MODE_NAMES.join(', ')}`);
  return profile;
}

export function renderModePrompt(name: string, request: string): string {
  const p = modeProfile(name);
  return [
    `MODE: ${p.name}`,
    `PURPOSE: ${p.purpose}`,
    `REQUEST: ${request.trim() || '(missing; infer only from the repository, do not invent a user)'}`,
    'DISTILL: user, desired outcome, current pain, constraints, artifact, approval boundary, return trigger.',
    `LOSS FUNCTIONS: ${p.loss.join('; ')}`,
    `WRITE POLICY: ${p.writes}`,
    'EXECUTE: strongest objection -> falsifiable hypothesis -> red repro/gate -> smallest action -> verify.',
    `STOP: ${p.stop}`,
    'REPORT: VERDICT | USER OUTCOME | ACTIONS | EVIDENCE | NOT PROVEN | NEXT'
  ].join('\n');
}
