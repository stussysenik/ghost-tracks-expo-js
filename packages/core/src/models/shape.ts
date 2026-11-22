import type { LngLat, NormalizedPoint } from './geo';

export type ShapeCategory = 'creature' | 'letter' | 'geometric';

export const SHAPE_CATEGORIES: readonly ShapeCategory[] = [
  'creature',
  'letter',
  'geometric',
] as const;

/* ----------------------------- Shape DSL ----------------------------- *
 * A shape is described as a pure, composable expression tree — data, not
 * drawing. An expr compiles to normalized control points (see
 * lib/shape/compile) which are then fitted to a real bbox. The description
 * is what gets customized on the map; the points are just a rendering
 * artifact. This is the seam that makes "complex shapes", "all sports",
 * "design on the map", and "data evals" all possible. */

export type ShapeExpr =
  | { kind: 'loop'; radius: number; eccentricity: number; points: number }
  | { kind: 'arc'; startAngle: number; endAngle: number; radius: number }
  | { kind: 'line'; angle: number; length: number }
  | { kind: 'freeform'; points: NormalizedPoint[] }
  | { kind: 'repeat'; child: ShapeExpr; times: number; rotateBy: number }
  | { kind: 'compose'; parts: ShapeExpr[] }
  | { kind: 'transform'; child: ShapeExpr; rotate?: number; scale?: number; flipX?: boolean };

/** A closed path returns to its start (loops, composed loops). */
export function exprIsClosed(expr: ShapeExpr): boolean {
  switch (expr.kind) {
    case 'loop':
      return true;
    case 'compose':
      // Closed only if every part is closed (a tour of loops).
      return expr.parts.length > 0 && expr.parts.every(exprIsClosed);
    case 'repeat':
      return exprIsClosed(expr.child);
    case 'transform':
      return exprIsClosed(expr.child);
    case 'arc':
    case 'line':
    case 'freeform':
      return false;
  }
}

/** Coarse category an expression describes — drives badge + sport fit. */
export function exprCategory(expr: ShapeExpr): ShapeCategory {
  switch (expr.kind) {
    case 'freeform':
    case 'line':
      return 'geometric';
    case 'loop':
    case 'arc':
    case 'repeat':
    case 'transform':
    case 'compose':
      return 'creature';
    default:
      return 'geometric';
  }
}

/* ----------------------------- Sports model ----------------------------- *
 * Every generation is for a sport. The profile is metadata the generator
 * uses to pick/score shapes (loops suit running; point-to-point suits
 * hiking). Per Law 2 the profile never surfaces distance/pace in the UI. */

export type Sport = 'running' | 'cycling' | 'hiking' | 'trail' | 'walking';

export const SPORTS: readonly Sport[] = ['running', 'cycling', 'hiking', 'trail', 'walking'];

export interface SportProfile {
  sport: Sport;
  label: string;
  icon: string;
  /** Loops are the natural shape for this sport (running/cycling). */
  prefersLoop: boolean;
  /** Honest typical range in km — metadata only, never shown in the generator. */
  typicalDistanceKm: readonly [number, number];
}

export const SPORT_PROFILES: Record<Sport, SportProfile> = {
  running: { sport: 'running', label: 'Running', icon: '🏃', prefersLoop: true, typicalDistanceKm: [3, 21] },
  cycling: { sport: 'cycling', label: 'Cycling', icon: '🚴', prefersLoop: true, typicalDistanceKm: [15, 100] },
  hiking: { sport: 'hiking', label: 'Hiking', icon: '🥾', prefersLoop: false, typicalDistanceKm: [5, 30] },
  trail: { sport: 'trail', label: 'Trail', icon: '🌲', prefersLoop: true, typicalDistanceKm: [5, 25] },
  walking: { sport: 'walking', label: 'Walking', icon: '🚶', prefersLoop: false, typicalDistanceKm: [2, 10] },
};

export function isSport(v: unknown): v is Sport {
  return typeof v === 'string' && (SPORTS as readonly string[]).includes(v);
}

/**
 * 0..1 score describing how well an expression suits a sport's natural
 * geometry — closed loops score high for running, open tours for hiking.
 * Pure function of expr + profile; the data-eval layer weighs this.
 */
export function sportFitScore(expr: ShapeExpr, profile: SportProfile): number {
  const closed = exprIsClosed(expr);
  let score = 0.5;
  if (profile.prefersLoop && closed) score = 0.9;
  else if (!profile.prefersLoop && !closed) score = 0.85;
  else if (profile.prefersLoop && !closed) score = 0.4;
  else score = 0.55; // loop for a point-to-point sport — acceptable
  // Freeform is a deliberate human design; it fits any sport it's drawn for.
  if (expr.kind === 'freeform') score = Math.min(1, score + 0.1);
  return score;
}

/**
 * A reusable shape definition in normalized 0..1 space.
 * Seeded into Convex and used as a fallback / describe-mode anchor.
 */
export interface ShapeTemplate {
  name: string;
  emoji: string;
  category: ShapeCategory;
  controlPoints: NormalizedPoint[];
  tags: string[];
}

/**
 * A concrete shape idea fitted to a neighborhood: control points are
 * real-world [lng, lat] anchors ready to be snapped to streets.
 */
export interface ShapeIdea {
  name: string;
  emoji: string;
  category: ShapeCategory;
  controlPoints: LngLat[];
  neighborhoodSlug: string;
}

export function isShapeCategory(v: unknown): v is ShapeCategory {
  return typeof v === 'string' && (SHAPE_CATEGORIES as readonly string[]).includes(v);
}
