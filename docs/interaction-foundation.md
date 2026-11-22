# Interaction foundation — IxDF rules made checkable

Canonical requirement set: `openspec/specs/interaction-foundation/spec.md`.
This file is the readable view; the spec is the contract. A rule here with no
test or build assertion in the ledger is aspirational and does not ship.

| IxDF heuristic | Checkable rule | Where enforced |
|---|---|---|
| Visibility of system status | five named states per async surface; no fake spinners | component tests in `apps/web` + mobile viewmodels |
| Match with user language | chrome strings are nouns/values/≤2-word commands | chrome audit + `DESIGN.md` voice law |
| User control and freedom | data-affecting actions explicit and reversible | component test for delete confirmation |
| Consistency and standards | one token source; parity in both appearances | token parity test + `scripts/check-structure.mjs` |
| Error prevention | invalid states unrepresentable in types | strict `tsc`, discriminated unions |
| Recognition over recall | every icon has its noun; controls show values | accessible-name test |
| Aesthetic minimalist | token-only chrome, 60/30/10, no metrics in generator | token audit + grading contract test |
| Recognise/diagnose/recover errors | cause + one recovery action, never a bare code | error-state test |
| Accessibility | 44px targets, visible focus, keyboard, reduced motion | web build assertions + component tests |

## State vocabulary

`idle · loading · empty · error · success`

A surface renders exactly one. `loading` means work is in flight; it is never
the fallback for missing data. `empty` means the absence is known and honest.
`error` names the cause and offers one recovery action.

## Product law (unchanged)

Distance, duration and pace appear only during an active run. Grading badges
are the one exception — they render measured truth, never rounded success.
