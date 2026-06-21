import type { LngLat, NormalizedPoint } from './geo';

export type ShapeCategory = 'creature' | 'letter' | 'geometric';

export const SHAPE_CATEGORIES: readonly ShapeCategory[] = [
  'creature',
  'letter',
  'geometric',
] as const;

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
