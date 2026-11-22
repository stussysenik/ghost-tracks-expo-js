import type { BoundingBox, LngLat } from './geo';
import type { ShapeCategory, ShapeIdea } from './shape';

/**
 * Grading signals measured by the backend on the routed geometry. These feed
 * the honest-grading badges and the shared contract rule; they are truth, not
 * display copy.
 */
export interface GradingSignals {
  distanceKm: number;
  durationMinutes: number;
  targetDistanceKm: number | null;
  bestEffort: boolean;
  repeatRatio: number;
  isLoop: boolean;
  shapeIsClosed: boolean;
}

/**
 * A shape idea snapped onto the real street network.
 * `distanceMeters` exists ONLY for GPX export — it must never be rendered.
 * Grading signals are measured truth for badges; they are never rounded.
 */
export interface GhostRoute {
  idea: ShapeIdea;
  coordinates: LngLat[];
  bbox: BoundingBox;
  /** Internal-only. Not surfaced in any View. */
  distanceMeters: number;
  grading: GradingSignals;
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
