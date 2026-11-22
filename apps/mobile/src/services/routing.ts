/**
 * RoutingService — snap a shape's control points onto real streets.
 *
 * Provider: OSRM over OpenStreetMap data (FOSSGIS public instances — free,
 * keyless, open data). Profile follows the sport (foot vs bike); the seam is
 * provider-agnostic per the route-snapping spec, so swapping the backend
 * graph changes nothing for callers.
 *
 * Offline-first: callers treat a thrown RoutingError as "keep the fitted
 * geometry" — the app never blocks the loop on the network.
 */
import type { LngLat } from '@ghost/core/models/geo';
import { pathLengthMeters } from '@ghost/core/models/geo';
import type { GhostRoute } from '@ghost/core/models/route';
import type { Sport } from '@ghost/core/models/shape';

export class RoutingError extends Error {
  constructor(
    message: string,
    readonly segmentIndex: number,
  ) {
    super(message);
    this.name = 'RoutingError';
  }
}

/** OSRM per-request waypoint ceiling (25 = origin + 23 vias + destination). */
const MAX_WAYPOINTS = 25;

const PROFILE_BASE = 'https://routing.openstreetmap.de';

function osrmPath(sport: Sport): string {
  return sport === 'cycling' ? 'routed-bike' : 'routed-foot';
}

function osrmProfile(sport: Sport): string {
  return sport === 'cycling' ? 'bike' : 'foot';
}

interface OsrmRoute {
  code: string;
  routes?: ReadonlyArray<{ geometry?: { coordinates?: LngLat[] } }>;
}

/**
 * Snap ordered control points into a street-following polyline. Requests
 * exceeding the waypoint ceiling are chunked into segments sharing one
 * junction point each, concatenated without duplicates.
 */
export async function snapToStreets(
  points: readonly LngLat[],
  sport: Sport,
): Promise<readonly LngLat[]> {
  if (points.length < 2) throw new RoutingError('need at least two control points', 0);
  const chunks: ReadonlyArray<LngLat>[] = [];
  for (let i = 0; i < points.length - 1; i += MAX_WAYPOINTS - 1) {
    chunks.push(points.slice(i, Math.min(i + MAX_WAYPOINTS, points.length)));
  }
  // Legs are independent requests joined by index; continuation legs drop
  // their first point — it duplicates the previous leg's junction.
  const legs = await Promise.all(chunks.map((c, i) => requestLeg(c, i * (MAX_WAYPOINTS - 1), sport)));
  const joined: LngLat[] = [];
  for (let i = 0; i < legs.length; i++) {
    const leg = i === 0 ? legs[i] : legs[i].slice(1);
    joined.push(...leg);
  }
  return joined;
}

async function requestLeg(
  chunk: readonly LngLat[],
  startIndex: number,
  sport: Sport,
): Promise<readonly LngLat[]> {
  const coordStr = chunk.map(([lng, lat]) => `${lng},${lat}`).join(';');
  const url = `${PROFILE_BASE}/${osrmPath(sport)}/route/v1/${osrmProfile(sport)}/${coordStr}?overview=full&geometries=geojson`;
  let res: Response;
  try {
    res = await fetch(url);
  } catch {
    throw new RoutingError(`network unreachable at segment ${startIndex}`, startIndex);
  }
  if (!res.ok) throw new RoutingError(`routing failed (${res.status}) at segment ${startIndex}`, startIndex);
  const data = (await res.json()) as OsrmRoute;
  const line = data.routes?.[0]?.geometry?.coordinates;
  if (data.code !== 'Ok' || !line?.length) {
    throw new RoutingError(`unroutable segment at index ${startIndex}`, startIndex);
  }
  return line;
}

/**
 * Re-draw a fitted GhostRoute along real streets. Returns a NEW immutable
 * route whose geometry, bbox, and measured grading come from the snapped
 * polyline; the idea (name, emoji, neighborhood) is untouched.
 */
export async function snapRoute(
  route: GhostRoute,
  sport: Sport,
): Promise<GhostRoute> {
  const snapped = await snapToStreets(route.idea.controlPoints, sport);
  const meters = pathLengthMeters(snapped);
  const [minLng, minLat] = snapped[0];
  const [endLng, endLat] = snapped[snapped.length - 1];
  return {
    ...route,
    coordinates: [...snapped],
    distanceMeters: meters,
    grading: {
      ...route.grading,
      distanceKm: meters / 1000,
      durationMinutes: Math.round((meters / 1000) * 12),
      isLoop: Math.hypot(endLng - minLng, endLat - minLat) < 0.0005,
    },
  };
}
