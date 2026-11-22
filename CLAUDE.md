# CLAUDE.md — the law

The house ideology, in one place. `CONTRIBUTING.md` is the habit; this file is
the law. The model is a replaceable builder — the documents are the source of
truth, the gates are the quality enforcement.

## 1. Code is a sacred liability

- LOC is debt to be minimized, not an asset to grow. Keep diffs minimal, readable, essential.
- **Atomic batching target (<100 LOC):** a target, not code-golf pressure. If a task needs more, that is a signal to decompose into smaller verifiable steps — never compress logic to save lines.
- **Surgical strike.** Touch only what is necessary. No drive-by refactors. Match existing style with obsessive precision.
- **Thinking > acting.** Spend the budget on research: grep context and list impacted files before a single edit.

## 2. The MVC contract

`models → services → viewmodels → components`, `app/` screens. Inner layers
never import outer. `models` has zero deps (pure data + pure functions).

| Layer | May import | Responsibility |
|---|---|---|
| `models` | nothing outside itself | types, pure transforms, the grading contract |
| `services` | `models` | the backend seam (`api.ts`), storage, device id |
| `viewmodels` | `models`, `services` | generation machine, library state |
| `components` | `models`, `services`, `viewmodels` | dumb rendering, dispatch intents |
| `app/` | everything below it | screens, navigation |

A component that routes, grades, or bills is a defect. A model that calls the
network is a defect.

## 3. Immutability / explicit state

- State is immutable; UI is a pure function of state. Return new copies; never mutate in place.
- Model complex flows as finite state machines (see `xstate-machine` spec) to eliminate impossible states.
- `readonly` everywhere in the component and model API.

## 4. The product law — no metrics in the generator

Distance, duration, and pace MUST NOT appear in the generator or the route
library. They appear only during an active run, on-wrist, after a route is
chosen. Grading badges are the one honest exception — they render measured
truth, never rounded success (see `honest-grading` spec). A distance value in
the generator UI is a defect.

## 5. Binary truth — confidence 0/1

- No success claim without terminal-verified proof.
- For bug fixes, prefer red/green: a failing repro first (exit 1), the smallest
  precise fix, then the same repro green (exit 0).
- Run the relevant build, typecheck, lint, and tests before handoff. If
  validation fails, stop, inspect `stderr`, backtrack, repair before presenting.
- **Verify cheap first:** unit tests (vitest) + lint (oxlint) + typecheck
  (tsc). Do NOT reflexively reach for browser/E2E verification to prove a
  change — spend that budget on cheap, high-quality unit tests. The user drives
  real-device testing in a dedicated session.

## 6. Nothing load-bearing lives in chat

Any direction, verdict, or open question a future session would need goes to
disk the same session, dated — a spec, a memory file, a DESIGN.md note — or it
does not exist. Conversation history is assumed lost between sessions; disk is
the only memory. A settled question is re-read, never re-derived.

## 7. The cumulative gate — `verify.sh`

`bash verify.sh` is the cumulative gate. It runs lint, typecheck, tests, factory
packet validation, and the openspec contract — and prints what it did **NOT**
prove (`NOT PROVEN`). A green run is a bounded claim bounded by that list.

- `main` is sacred and always gate-green.
- `feat`/`fix` commits are release-bearing; `docs`/`chore`/`refactor`/`test`/`ci` are not.
- semantic-release derives the version from the commits on `main` — never authored.

## 8. Conventional commits (enforced)

commitlint enforces the format at commit time (husky `commit-msg` hook). Subject:
`type(scope): what was worked` (≤ 72 chars, lowercase after the colon, no
trailing period). The scope is the layer that changed: `models`, `services`,
`viewmodels`, `components`, `app`, `gate`, `specs` ... — a name the next session
can find. Body only when the subject is not enough: the why, the falsifiable
claim, the `NOT PROVEN` lines. Mechanics, file lists, and diff recaps are not
content — the diff is the diff.

## 9. One issue, one worktree, one PR

Work never happens in the main checkout. Each issue gets a linked worktree
branch, worked, gated, and merged. `main` is for reads, verify, and release.

## 10. Honest grading of the build

A claim a gate did not run is printed `NOT PROVEN` in the same breath. Never use
generated LOC, agent activity, or green internal tests as a substitute for user
value, trust, payment, or artifact quality. The loss function is charging — a
settled Stripe credit behind every export — and the honest grade behind every
route.

## 11. Session environment — auto-compact, context budget

- Token budget ≤200k per session (150k soft / 200k hard). Watch the budget as you
  work: by ~150k, stop opening new fronts and start landing what you have —
  commit the verified work, tick the ledger, and write the handoff. Ending a
  session cleanly mid-plan is correct; running past the ceiling to "finish" is not.
- Read only the lines that matter, grep narrowly, filter noisy command output,
  and delegate broad fan-out reads to subagents so their dumps stay out of the
  main context. If a task genuinely needs more than 200k, decompose it into
  smaller verifiable steps — never keep piling context into one run.

## 12. The visual is the deliverable — run loop & invariants

A spinner is not a product. The task is not "done" when Metro serves a bundle —
it is done when the **functional UI is visible and interactive on the simulator**.
The build/run/verify loop is a FlowDeck loop (`CLAUDE.md` global: flowdeck is the
default for all simulator and Xcode operations — never `xcrun simctl`):

1. `flowdeck run` — build + install + launch on the saved simulator
   ("Diamond Automation 18.6", iOS 18.6). This is a long native build on the
   first run; subsequent runs are incremental.
2. Metro must be serving on `localhost:8081` (`npx expo start --dev-client`).
   The app fetches `.expo/.virtual-metro-entry.bundle`. Black screen or
   "Loading the magic..." forever = a JS bundle crash, not a native failure.
3. Open a UI session and **look**: `flowdeck ui simulator session start -S
   "Diamond Automation 18.6" --json`, read `latest.jpg`. If it shows the home
   screen, tap the "Ghost Tracks" icon. If a location prompt appears, allow it.
   The working state is: map rendering, mode switcher, describe input, the neon
   "Summon a ghost route" button, and grade badges.
4. Drive it: tap "Library" tab, switch modes, tap Summon. A surface that does
   not respond to touch is a defect.

### Load-bearing dependency invariants (break these and the bundle crashes)

These were earned by debugging a black-screen-to-live recovery. They are not
opinions — violating them silently ships a non-rendering app:

- **`@tamagui/web` MUST be a single hoisted instance.** 37 nested copies (the
  default npm layout) create multiple runtime theme contexts → Tamagui crashes
  with "Can't find Tamagui configuration." After any `npm install`, verify:
  `find node_modules -path '*/@tamagui/web/package.json' | wc -l` must be `1`,
  and that one must be at `node_modules/@tamagui/web` (not nested). If not,
  hoist a copy to root and delete the nested duplicates. The version must match
  tamagui's (currently 1.144.4).
- **`babel-preset-expo` must resolve at the root.** Metro's transformer worker
  resolves it from the project root; if it's only nested under
  `node_modules/expo/node_modules/`, the worker crashes with "Cannot find module
  'babel-preset-expo'" and `_transformer` stays undefined → every bundle 500s.
  Hoist it to `node_modules/babel-preset-expo` if missing.
- **`react-native-worklets` must be present.** Native side (New Architecture)
  needs it; a pruned tree breaks the native build.
- **Plain `npm install`** (no `--legacy-peer-deps`, no `npm ci` against a stale
  lockfile). `--legacy-peer-deps` prunes transitive deps the app needs; a stale
  lockfile makes `npm ci` fail. If `node_modules` is corrupted, `rm -rf
  node_modules package-lock.json && npm install` is the reset.

### Demo mode needs zero secrets

The app runs the full generate→draw→export loop on seeded data when
`EXPO_PUBLIC_BACKEND_URL` is unset. `CEREBRAS_API_KEY` in `.env.local` is a
**backend** secret — it is NOT bundled into the client. Do not block the visual
on backend keys; demo mode proves the product without them.

## 13. Monorepo deltas (2026-11-22)

- Layout is `apps/{mobile,web}` + `packages/{config,core,contracts,db,api,ui}`.
  No source folder at the repo root. `scripts/check-structure.mjs` enforces it.
- Root scripts delegate to Turborepo. `bash verify.sh` is the cumulative gate:
  lint, typecheck, tests, web build, factory, openspec, structure, hoist.
- `@ghost/core` is pure and uses only relative imports inside the package.
  `@ghost/contracts` is the one wire contract; api, web and mobile import it.
- `@ghost/ui/src/tokens.ts` is the only colour source. Tamagui and Uno CSS
  derive from it; a test asserts parity. No raw hex/px in components.
- Interaction contract: `openspec/specs/interaction-foundation/spec.md`, readable
  view at `docs/interaction-foundation.md`. Five states, no fake spinners.
- npm `postinstall` runs `scripts/hoist-deps.mjs`; never use `--legacy-peer-deps`.
  Root `@tamagui/web` count must be 1.
- Expo env lives in `apps/mobile/.env.local`. Owner notes `IDEA.md` and
  `RESEARCH.md` are gitignored and hands-off.
