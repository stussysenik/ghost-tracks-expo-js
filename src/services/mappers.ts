import type { BoundingBox, GhostRoute, LngLat, SavedRoute, ShapeCategory } from '@/models';

/** Shape of the value returned by the generate/describe Convex actions. */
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
}

const toLngLat = (a: number[]): LngLat => [a[0], a[1]];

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
