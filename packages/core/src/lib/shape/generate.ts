/**
 * Sport-aware candidate generation — the "all sports, ranked by quality" seam.
 *
 * Pure and deterministic (seedable RNG) so it is unit-testable. Given a sport
 * it generates candidate shape expressions biased toward that sport's natural
 * geometry — closed loops for running/cycling/trail, open arcs for
 * hiking/walking — compiles each, scores it by sport fit + the eval engine,
 * and returns the ranked shortlist. The backend replaces this on-device demo
 * generator when `EXPO_PUBLIC_BACKEND_URL` is set; the surface stays the same.
 */
import {
  SPORT_PROFILES,
  sportFitScore,
  type ShapeExpr,
  type Sport,
} from '../../models/shape';
import { compile } from './compile';
import { scoreShape, type ShapeScore } from './eval';

/** A candidate with the signals the UI ranks and explains by. */
export interface ScoredCandidate {
  expr: ShapeExpr;
  /** 0..1 blend of sport fit + shape quality. */
  score: number;
  sportFit: number;
  shape: ShapeScore;
  /** Human-readable seed label, e.g. "Loop #3". */
  label: string;
}

/** Small, fast, seedable PRNG (mulberry32) — deterministic for tests. */
export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ri = (rng: () => number, min: number, max: number) => Math.floor(rng() * (max - min + 1)) + min;
const rf = (rng: () => number, min: number, max: number) => rng() * (max - min) + min;

/** Generate one raw candidate expression, biased toward the sport's geometry. */
export function generateCandidate(rng: () => number, prefersLoop: boolean): ShapeExpr {
  // Loop-biased sports get mostly loops/composed-loops; open-biased get arcs,
  // lines, and out-and-back tours. A little randomness keeps it playful.
  const roll = rng();
  if (prefersLoop) {
    if (roll < 0.7) {
      return { kind: 'loop', radius: rf(rng, 0.3, 0.5), eccentricity: rf(rng, 0.6, 1.2), points: ri(rng, 10, 24) };
    }
    if (roll < 0.85) {
      return {
        kind: 'repeat',
        child: { kind: 'loop', radius: rf(rng, 0.2, 0.35), eccentricity: rf(rng, 0.7, 1), points: ri(rng, 8, 14) },
        times: ri(rng, 2, 3),
        rotateBy: rf(rng, 0.4, 1.1),
      };
    }
    return {
      kind: 'compose',
      parts: Array.from({ length: ri(rng, 2, 3) }, () => ({
        kind: 'loop' as const,
        radius: rf(rng, 0.15, 0.3),
        eccentricity: rf(rng, 0.7, 1.1),
        points: ri(rng, 8, 14),
      })),
    };
  }

  // Open-tour sports: arcs and lines, sometimes composed into a tour.
  if (roll < 0.6) {
    const start = rf(rng, 0, Math.PI);
    return { kind: 'arc', startAngle: start, endAngle: start + rf(rng, 1.2, 2.5), radius: rf(rng, 0.3, 0.5) };
  }
  if (roll < 0.8) {
    return { kind: 'line', angle: rf(rng, 0, Math.PI * 2), length: rf(rng, 0.3, 0.6) };
  }
  return {
    kind: 'compose',
    parts: Array.from({ length: ri(rng, 2, 3) }, () => {
      const start2 = rf(rng, 0, Math.PI);
      return { kind: 'arc', startAngle: start2, endAngle: start2 + rf(rng, 0.8, 2), radius: rf(rng, 0.2, 0.4) };
    }),
  };
}

/**
 * Curated route names — "the ideation should feel human and playful."
 * Picked deterministically from the seed so a summon is reproducible.
 */
const GHOST_NAMES: readonly string[] = [
  'Midnight Fox', 'Paper Crane', 'Amber Hare', 'Quiet Comet', 'Neon Sparrow',
  'Velvet Wolf', 'Glass Koi', 'Cinder Moth', 'Lantern Owl', 'Marble Hare',
  'Echo Hound', 'Fog Swan', 'Ember Lynx', 'Willow Wisp', 'Copper Raven',
  'Silent Orca', 'Dune Cat', 'Plume Heron', 'Sable Stag', 'Drift Jelly',
];

/**
 * Generate and rank `count` candidates for a sport. Returns the top slice,
 * highest blended score first. The blend weights shape quality and sport fit
 * equally — a beautiful loop for running beats a tangled one, and beats an
 * open arc for the same sport.
 */
export function generateForSport(
  sport: Sport,
  count = 3,
  seed = 1,
): ScoredCandidate[] {
  const profile = SPORT_PROFILES[sport];
  const rng = makeRng(seed);

  const candidates: ScoredCandidate[] = [];
  for (let i = 0; i < count * 4; i++) {
    const expr = generateCandidate(rng, profile.prefersLoop);
    const shape = scoreShape(compile(expr));
    const sportFit = sportFitScore(expr, profile);
    const score = 0.5 * shape.quality + 0.5 * sportFit;
    candidates.push({
      expr,
      score,
      sportFit,
      shape,
      label: GHOST_NAMES[(seed + i) % GHOST_NAMES.length],
    });
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates.slice(0, count);
}
