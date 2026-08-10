# Tasks: Ghost Tracks 1.0.0

## 0. Harness + conventions
- [ ] 0.1 Port valoric software-factory harness (factory/modes/protocol) into `tasks/`
  - Verify: `node --experimental-strip-types tasks/factory.ts . close ghost-tracks-1.0.0 "harness"`
- [ ] 0.2 Add `xstate` dependency; keep the reducer's transition tests green
  - Verify: `npm test`

## 1. Backend integration (core)
- [ ] 1.1 Create `src/services/api.ts`: typed FastAPI client (`generateIdeas`, `describe`, `checkArea`, `grade`, `claimCredit`, `polarStatus`)
  - Verify: `npx tsc --noEmit`
- [ ] 1.2 Mirror `ghost-tracks/backend` `DescribeResponse` grading signals onto `GhostRoute` (`src/models/route.ts`)
  - Verify: `npx tsc --noEmit`
- [ ] 1.3 Remove `src/services/convex.ts`; replace Convex client with the API client everywhere it is referenced
  - Verify: `npx tsc --noEmit`

## 2. Honest grading (core)
- [ ] 2.1 Create `src/lib/grading/contract.ts`: canonical runnable-route badges (loop/distance/repeat), shared rule
  - Verify: `npx tsc --noEmit`
- [ ] 2.2 Unit test the grading rule across all tone branches (closed/open, on-target/best-effort, repeat thresholds)
  - Verify: `npm test`
- [ ] 2.3 `Grades` component: render badges from backend signals, never rounded
  - Verify: `npx tsc --noEmit`

## 3. State machine (core)
- [ ] 3.1 Replace `genReducer` with an XState machine preserving the same states/transitions (`idle→selecting→generating→success|failure`)
  - Verify: `npm test`
- [ ] 3.2 `useGeneration` calls `api.*` instead of Convex actions; keep the same returned surface
  - Verify: `npm test`

## 4. Local library (services)
- [ ] 4.1 `useRouteLibrary` backed by AsyncStorage + deviceId instead of Convex; keep list/save/delete surface
  - Verify: `npm test`
- [ ] 4.2 Remove `convex/` backend, `convex-env.d.ts`, ConvexProvider wiring, and the `convex` dependency
  - Verify: `npx tsc --noEmit`

## 5. Billing (core + surface) — the loss function (Stripe)
- [x] 5.1 Backend Stripe seam: credit ledger (grant-only via webhook, atomic consume, never negative), `/billing` router (Checkout Session, signature-verified webhook, status, consume), schemas, tests
  - Verify: `pytest tests/test_credits.py` (8 passed)
- [x] 5.2 App export gate: `consumeCredit` before GPX share; zero-balance surfaces `BuyCreditsPrompt` (Stripe Checkout) and exports nothing; `useCredits` viewmodel + `licenseKey` service + billing api client
  - Verify: `npx vitest run src/services/exportGate.test.ts` (3 passed)
- [x] 5.3 Discrete `CreditIndicator` (remaining credits, no nav metrics) in `RouteActionBar` trailing slot
  - Verify: `npx tsc --noEmit`

## 6. Surface (UI)
- [ ] 6.1 Wire `Grades` badges into the success panel on `DiscoverScreen`
  - Verify: `npx tsc --noEmit`
- [ ] 6.2 Pin-drop / "use my location" via `expo-location` as the area source (global pin-drop, not Prague-only)
  - Verify: `npx tsc --noEmit`
- [ ] 6.3 `account` tab stub (deviceId, license key entry, credits); keep discrete, no metrics chrome
  - Verify: `npx tsc --noEmit`

## 7. Verification
- [ ] 7.1 Full green: `npm run lint`, `npm run typecheck`, `npm test`
  - Verify: `npm run lint && npm run typecheck && npm test`
- [ ] 7.2 Demo mode preserved: app runs with no backend keys (seeded ideas, local library)
  - Verify: `npx tsc --noEmit`
- [ ] 7.3 Honest-badges regression guard: a best-effort miss renders "off target", not the target rounded into place
  - Verify: `npm test`
