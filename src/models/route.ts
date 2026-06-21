import type { BoundingBox, LngLat } from './geo';
import type { ShapeCategory, ShapeIdea } from './shape';

/**
 * A shape idea snapped onto the real street network.
 * `distanceMeters` exists ONLY for GPX export — it must never be rendered.
 */
export interface GhostRoute {
  idea: ShapeIdea;
  coordinates: LngLat[];
  bbox: BoundingBox;
  /** Internal-only. Not surfaced in any View. */
  distanceMeters: number;
}

/** A route persisted to a user's library (anonymous device id). */
export interface SavedRoute {
  id: string;
  deviceId: string;
  name: string;
  emoji: string;
  category: ShapeCategory;
  neighborhoodSlug: string;
  coordinates: LngLat[];
  bbox: BoundingBox;
  /** Internal-only. Not surfaced in any View. */
  distanceMeters: number;
  createdAt: number;
}
