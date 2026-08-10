import type {
  BoundingBox,
  GhostRoute,
  GradingSignals,
  LngLat,
  SavedRoute,
  ShapeCategory,
} from '@/models';
import type { BoundingBox as ApiBoundingBox, Coordinate, DescribeResponse } from './api';

/** Raw routed result returned by the describe flow (backend or demo). */
export interface RouteActionResult {
  idea: {
    name: string;
    emoji: string;
    category: ShapeCategory;
    controlPoints: number[][];
    neighborhoodSlug: string;
  };
  coordinates: number[][];
  bbox: number[];
  distanceMeters: number;
  neighborhoodSlug: string;
  grading: GradingSignals;
}

const toLngLat = (a: number[]): LngLat => [a[0], a[1]];

const toCoord = (c: Coordinate): LngLat => [c.lng, c.lat];

export function describeToGhostRoute(r: DescribeResponse, neighborhoodSlug: string): GhostRoute {
  return {
    idea: {
      name: r.shape.name,
      emoji: r.shape.emoji,
      category: 'geometric',
      controlPoints: r.shape.control_points.map(toCoord),
      neighborhoodSlug,
    },
    coordinates: r.routed_coordinates.map(toLngLat),
    bbox: [r.bbox.min_lng, r.bbox.min_lat, r.bbox.max_lng, r.bbox.max_lat] as BoundingBox,
    distanceMeters: r.distance_km * 1000,
    grading: {
      distanceKm: r.distance_km,
      durationMinutes: r.duration_minutes,
      targetDistanceKm: r.target_distance_km,
      bestEffort: r.best_effort,
      repeatRatio: r.repeat_ratio,
      isLoop: r.is_loop,
      shapeIsClosed: r.shape_is_closed,
    },
  };
}

/** Keep the legacy name working for any caller still shaped on Convex output. */
export function toGhostRoute(r: RouteActionResult): GhostRoute {
  return {
    idea: {
      name: r.idea.name,
      emoji: r.idea.emoji,
      category: r.idea.category,
      controlPoints: r.idea.controlPoints.map(toLngLat),
      neighborhoodSlug: r.idea.neighborhoodSlug,
    },
    coordinates: r.coordinates.map(toLngLat),
    bbox: r.bbox as unknown as BoundingBox,
    distanceMeters: r.distanceMeters,
    grading: r.grading,
  };
}

/** A saved-route document from Convex (`savedRoutes` table). */
export interface SavedRouteDoc {
  _id: string;
  deviceId: string;
  name: string;
  emoji: string;
  category: ShapeCategory;
  neighborhoodSlug: string;
  coordinates: number[][];
  bbox: number[];
  distanceMeters: number;
  createdAt: number;
}

export function toSavedRoute(d: SavedRouteDoc): SavedRoute {
  return {
    id: d._id,
    deviceId: d.deviceId,
    name: d.name,
    emoji: d.emoji,
    category: d.category,
    neighborhoodSlug: d.neighborhoodSlug,
    coordinates: d.coordinates.map(toLngLat),
    bbox: d.bbox as unknown as BoundingBox,
    distanceMeters: d.distanceMeters,
    createdAt: d.createdAt,
  };
}

/** Adapt a persisted SavedRoute back into a GhostRoute for export/preview. */
export function savedRouteToGhost(s: SavedRoute): GhostRoute {
  return {
    idea: {
      name: s.name,
      emoji: s.emoji,
      category: s.category,
      controlPoints: [],
      neighborhoodSlug: s.neighborhoodSlug,
    },
    coordinates: s.coordinates,
    bbox: s.bbox,
    distanceMeters: s.distanceMeters,
    grading: {
      distanceKm: s.distanceMeters / 1000,
      durationMinutes: Math.round((s.distanceMeters / 1000) * 12),
      targetDistanceKm: null,
      bestEffort: false,
      repeatRatio: 0,
      isLoop: false,
      shapeIsClosed: false,
    },
  };
}

/** Convert a GhostRoute into the args expected by `routes.save`. */
export function toSaveArgs(route: GhostRoute, deviceId: string) {
  return {
    deviceId,
    name: route.idea.name,
    emoji: route.idea.emoji,
    category: route.idea.category,
    neighborhoodSlug: route.idea.neighborhoodSlug,
    coordinates: route.coordinates.map((c) => [c[0], c[1]]),
    bbox: [...route.bbox],
    distanceMeters: route.distanceMeters,
  };
}
