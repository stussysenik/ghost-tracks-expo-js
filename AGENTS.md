# AGENTS.md — the universal agent bootstrap

**Every model reads this file first.** None is the source of truth. The documents
are the source of truth. The gates are the quality enforcement. The model is a
replaceable builder.

## Boot sequence — in order, every session

1. **This file** — the shared bootstrap (you are here)
2. **`CLAUDE.md`** — the law; what must be true
3. **`openspec/project.md`** — what the product is, its stack and conventions
4. **`DESIGN.md`** — the face earns its tokens (for any UI work)
5. **`openspec/specs/`** — the canonical spec set (read the slice's spec)
6. **`tasks/state.json`** — where the build stands right now

Do not read broadly. Read the slice's spec and its source. Research is
2–3 targeted reads per question, not a full-repo scan.

## The document map — where each question is answered

| Question | File |
|---|---|
| What must be true? | `CLAUDE.md` |
| What is the product, stack, conventions? | `openspec/project.md` |
| What are the canonical specs? | `openspec/specs/<cap>/spec.md` |
| What did a change touch? | `openspec/changes/<id>/proposal.md` |
| What colors, sizes, spacing, type? | `DESIGN.md` + `tamagui.config.ts` |
| Where does the build stand? | `tasks/state.json` |
| What happened, in order? | `tasks/session.log` |
| How does a change get gated? | `tasks/factory.ts` |
| How do I commit / branch / release? | `CONTRIBUTING.md` |

A settled question is re-read, never re-derived.

## Before acting — the five gates

1. Translate the raw request from `-1 -> 0`: user, job, artifact, constraints,
   approval boundary, loss function, mode, and falsifiable gate.
2. Translate the brief from `0 -> 1`: relevant context, red repro, smallest
   vertical slice, focused verification, critic pass, and durable checkpoint.
3. State facts, inferences, hypotheses, and `NOT PROVEN` claims separately.
4. Ask only a blocking question. Otherwise choose a reversible default and act.
5. Never use generated LOC, agent activity, or green internal tests as a
   substitute for user value, trust, payment, or artifact quality.

## Design system discipline — every pixel, every session

The token set is closed (`DESIGN.md`, `tamagui.config.ts`). Every surface paints
`UI = f(theme, tokens)`. A hex literal, a px literal, or a color/spacing outside
the Tamagui token set is a defect. A new token is a decision, not a convenience.

## Operational rules

The repository law is `CLAUDE.md`. The model is a replaceable builder — the
documents are the source of truth, the gates are the quality enforcement. Agents
commit their finished work automatically: a closed phase whose gates are green on
a settled tree is committed by the agent — one closed slice, one commit — so the
next agent starts clean. In-flight churn and red gates are never committed.
