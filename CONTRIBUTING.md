# Contributing to Ghost Tracks

The house ideology, in one place. `CLAUDE.md` is the law; this file is the
habit.

## Trunk-based on main

- `main` is sacred and always gate-green (`bash verify.sh`).
- No long-lived branches, no feature branches parked in the main checkout.
- Every change lands as one merged PR from a linked worktree.

## One issue, one worktree, one PR

Work never happens in the main checkout. Each issue gets a linked worktree
branch, worked, gated, and merged:

```sh
# 1. The issue exists first — nothing load-bearing lives in chat (CLAUDE.md §6)
gh issue create --title "feat: ..." --body "The falsifiable claim..."

# 2. A worktree per issue, branch named <type>/<issue>-<slug>
git worktree add ../gt-<issue>-<slug> -b feat/<issue>-<slug>

# 3. Work in the worktree: red before green, gate, push, PR that closes the issue
cd ../gt-<issue>-<slug>
gh pr create --fill --title "feat(<slug>): ..." # "Closes #<issue>" in the body

# 4. After merge, prune
git worktree remove ../gt-<issue>-<slug>
git branch -D feat/<issue>-<slug>
```

Never build on the main checkout. `main` is for reads, verify, and release.

## Conventional commits (enforced)

commitlint enforces the format at commit time (husky `commit-msg` hook).
Types and their release meaning:

| Type | Release | Example |
|---|---|---|
| `feat` | minor | `feat(services): FastAPI describe client with grading signals` |
| `fix` | patch | `fix(grading): best-effort miss reports delta, not target` |
| `BREAKING CHANGE` / `!` | major | `feat(api)!: billing moves from Polar to Stripe` |
| `docs`, `chore`, `refactor`, `test`, `ci`, `build` | none | `docs(DESIGN): Apple HIG interaction law` |

A release is derived, never authored: semantic-release reads the commits on
`main` and emits the version, `CHANGELOG.md`, and a GitHub Release. `chore`
commits never release. `feat`/`fix` on `main` always do — one issue, one PR,
one release entry.

## The message itself

A commit is the release note and the history. It says what was worked, not
how. One slice per commit: one issue, one worktree, one PR, one message.

**Subject — `type(scope): what was worked`**

- Say what was worked as the outcome, not the mechanics: `feat(viewmodels):
  generation machine, mode guard and reset`, never `feat(viewmodels): add
  switch case, refactor reducer`.
- The scope is the layer that changed: `models`, `services`, `viewmodels`,
  `components`, `app`, `gate`, `specs` ... — a name the next session can find.
- One slice. Two ideas in a subject is two commits or a too-big scope.
- ≤ 72 characters, lowercase after the colon, no trailing period. commitlint
  enforces all three.

**Body — only when the subject is not enough**

- The why: the falsifiable claim the commit makes true. `NOT PROVEN` lines ride
  in the body beside the green claim.
- Mechanics, file lists, and diff recaps are not content. The diff is the
  diff. If the subject covers the slice, the body is empty.
- Blank line before the body, wrapped at 72 — commitlint enforces both.

## Issues

- **Bug**: repro-first (issue template). The failing repro ships with the
  report; red before green.
- **Change**: spec-first. The OpenSpec change (`openspec/changes/<name>/`) is
  the contract; the issue states the falsifiable claim and its derivation.
- PRs close their issue with `Closes #n` — the release notes inherit the issue.

## Agents

- Agents commit their finished work automatically: a closed phase whose gates
  are green on a settled tree is committed by the agent — one phase, one
  commit. In-flight churn and red gates are never committed.
- A claim a gate did not run is printed `NOT PROVEN` in the same breath.
- One slice per session: failing repro, smallest fix, same repro green,
  cumulative gate, done.

## Releases

Every push to `main` runs `verify.sh`, then `semantic-release` (GitHub
Actions, `.github/workflows/release.yml`). Local equivalent:

```sh
npm run release:dry   # what would release, without touching GitHub
```
