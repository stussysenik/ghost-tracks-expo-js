/**
 * Geo primitives. Pure math, no I/O.
 * Coordinate order is GeoJSON convention: [lng, lat].
 */

export type LngLat = readonly [number, number];

/** [minLng, minLat, maxLng, maxLat] */
export type BoundingBox = readonly [number, number, number, number];

/** A point in normalized 0..1 shape space (origin top-left, y down). */
export interface NormalizedPoint {
  x: number;
  y: number;
}

export function isLngLat(p: unknown): p is LngLat {
  return (
    Array.isArray(p) &&
    p.length === 2 &&
    Number.isFinite(p[0]) &&
    Number.isFinite(p[1])
  );
}

/** Compute the bounding box enclosing all coordinates. */
export function bboxOf(coords: readonly LngLat[]): BoundingBox {
  if (coords.length === 0) {
    throw new Error('bboxOf: empty coordinate list');
  }
  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;
  for (const [lng, lat] of coords) {
    if (lng < minLng) minLng = lng;
    if (lat < minLat) minLat = lat;
    if (lng > maxLng) maxLng = lng;
    if (lat > maxLat) maxLat = lat;
  }
  return [minLng, minLat, maxLng, maxLat];
}

/** Grow a bbox outward by a fraction of its own span (for camera padding). */
export function padBbox(bbox: BoundingBox, fraction = 0.15): BoundingBox {
  const [minLng, minLat, maxLng, maxLat] = bbox;
  const dLng = (maxLng - minLng) * fraction || 0.002;
  const dLat = (maxLat - minLat) * fraction || 0.002;
  return [minLng - dLng, minLat - dLat, maxLng + dLng, maxLat + dLat];
}

/**
 * Map a normalized 0..1 point into a bounding box.
 * y is flipped so that y=0 (top of shape) maps to the north edge.
 */
export function normalizedToLngLat(
  p: NormalizedPoint,
  bbox: BoundingBox,
): LngLat {
  const [minLng, minLat, maxLng, maxLat] = bbox;
  const lng = minLng + clamp01(p.x) * (maxLng - minLng);
  const lat = maxLat - clamp01(p.y) * (maxLat - minLat);
  return [lng, lat];
}

function clamp01(n: number): number {
  return n < 0 ? 0 : n > 1 ? 1 : n;
}

/** Center of a bounding box as [lng, lat]. */
export function bboxCenter(bbox: BoundingBox): LngLat {
  const [minLng, minLat, maxLng, maxLat] = bbox;
  return [(minLng + maxLng) / 2, (minLat + maxLat) / 2];
}

/**
 * Cap a bbox's span at `maxSpanKm`, shrinking it to a centered window. A
 * city-wide search hit ("Berlin") must become a runnable summon area, not a
 * 60 km monster — small bboxes pass through untouched.
 */
export function clampBboxSpanKm(bbox: BoundingBox, maxSpanKm: number): BoundingBox {
  const [minLng, minLat, maxLng, maxLat] = bbox;
  const centerLng = (minLng + maxLng) / 2;
  const centerLat = (minLat + maxLat) / 2;
  const kmPerDegLng = (111.32 * Math.cos((centerLat * Math.PI) / 180)) || 1e-9;
  const halfLat = Math.min((maxLat - minLat) / 2, maxSpanKm / 2 / 111.32);
  const halfLng = Math.min((maxLng - minLng) / 2, maxSpanKm / 2 / kmPerDegLng);
  return [centerLng - halfLng, centerLat - halfLat, centerLng + halfLng, centerLat + halfLat];
}

const toRad = (d: number) => (d * Math.PI) / 180;

/** Haversine distance in meters between two [lng, lat] points. */
export function haversineMeters(a: LngLat, b: LngLat): number {
  const R = 6_371_000;
  const dLat = toRad(b[1] - a[1]);
  const dLng = toRad(b[0] - a[0]);
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Total path length in meters along an ordered coordinate list. */
export function pathLengthMeters(coords: readonly LngLat[]): number {
  let total = 0;
  for (let i = 1; i < coords.length; i++) {
    total += haversineMeters(coords[i - 1], coords[i]);
  }
  return total;
}
