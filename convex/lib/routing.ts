/**
 * Snap ordered control points to the street network. MVP impl: Google
 * Directions API (walking mode). Behind a RoutingService interface so the
 * provider can be swapped (OSRM/Valhalla/Mapbox) without touching callers.
 */
import { decodePolyline, type LngLat } from './geo';

export interface RoutingService {
  /** Returns an ordered street-following polyline through the control points. */
  snap(controlPoints: LngLat[]): Promise<LngLat[]>;
}

export class RoutingFailure extends Error {
  constructor(message: string, readonly segmentIndex?: number) {
    super(message);
    this.name = 'RoutingFailure';
  }
}

const MAX_WAYPOINTS = 23; // Directions free tier: 25 waypoints incl. via points.

function chunk(points: LngLat[], size: number): LngLat[][] {
  if (points.length <= size + 2) return [points];
  const segments: LngLat[][] = [];
  let i = 0;
  while (i < points.length - 1) {
    const end = Math.min(i + size + 1, points.length - 1);
    segments.push(points.slice(i, end + 1));
    i = end; // overlap by 1 so segments share a junction
  }
  return segments;
}

export class GoogleDirectionsRouting implements RoutingService {
  constructor(private readonly apiKey: string) {}

  async snap(controlPoints: LngLat[]): Promise<LngLat[]> {
    if (controlPoints.length < 2) {
      throw new RoutingFailure('need at least 2 control points');
    }
    const segments = chunk(controlPoints, MAX_WAYPOINTS);
    const out: LngLat[] = [];
    for (let s = 0; s < segments.length; s++) {
      const coords = await this.routeSegment(segments[s], s);
      for (const c of coords) {
        const last = out[out.length - 1];
        if (last && last[0] === c[0] && last[1] === c[1]) continue;
        out.push(c);
      }
    }
    if (out.length === 0) throw new RoutingFailure('empty route');
    return out;
  }

  private async routeSegment(seg: LngLat[], segmentIndex: number): Promise<LngLat[]> {
    const origin = seg[0];
    const destination = seg[seg.length - 1];
    const vias = seg.slice(1, -1);
    const fmt = (p: LngLat) => `${p[1]},${p[0]}`; // Google wants lat,lng
    const params = new URLSearchParams({
      origin: fmt(origin),
      destination: fmt(destination),
      mode: 'walking',
      key: this.apiKey,
    });
    if (vias.length) {
      params.set('waypoints', vias.map((p) => `via:${fmt(p)}`).join('|'));
    }
    const res = await fetch(`https://maps.googleapis.com/maps/api/directions/json?${params}`);
    if (!res.ok) {
      throw new RoutingFailure(`Directions HTTP ${res.status}`, segmentIndex);
    }
    const data = (await res.json()) as any;
    if (data.status !== 'OK' || !data.routes?.length) {
      throw new RoutingFailure(`Directions status ${data.status}`, segmentIndex);
    }
    // Concatenate per-step polylines for higher fidelity than overview_polyline.
    const route = data.routes[0];
    const coords: LngLat[] = [];
    for (const leg of route.legs ?? []) {
      for (const step of leg.steps ?? []) {
        const pts = decodePolyline(step.polyline?.points ?? '');
        for (const c of pts) {
          const last = coords[coords.length - 1];
          if (last && last[0] === c[0] && last[1] === c[1]) continue;
          coords.push(c);
        }
      }
    }
    if (coords.length === 0) {
      throw new RoutingFailure('segment produced no geometry', segmentIndex);
    }
    return coords;
  }
}
