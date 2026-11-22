/**
 * Place search — Nominatim over OpenStreetMap data (free, keyless).
 *
 * Turns a typed query ("Berlin", "Vinohrady") into selectable Neighborhoods,
 * so summoning is not confined to the seeded demo areas. Offline or empty
 * results resolve to [] — the seeded chips remain the offline floor.
 */
import type { Neighborhood } from '@ghost/core/models/neighborhood';
import { clampBboxSpanKm } from '@ghost/core/models/geo';

/** A summon area is a runnable window, never a whole city. */
const MAX_AREA_SPAN_KM = 5;

interface NominatimHit {
  place_id: number;
  name?: string;
  display_name?: string;
  lat: string;
  lon: string;
  boundingbox?: readonly string[];
  address?: Readonly<Record<string, string>>;
}

const NOMINATIM = 'https://nominatim.openstreetmap.org/search';

export async function searchPlaces(
  query: string,
  limit = 5,
): Promise<readonly Neighborhood[]> {
  const q = query.trim();
  if (!q) return [];
  const url = `${NOMINATIM}?q=${encodeURIComponent(q)}&format=jsonv2&limit=${limit}&addressdetails=1`;
  let res: Response;
  try {
    res = await fetch(url, { headers: { 'Accept-Language': 'en' } });
  } catch {
    return [];
  }
  if (!res.ok) return [];
  const hits = (await res.json()) as readonly NominatimHit[];
  return hits.map(toNeighborhood).filter((n): n is Neighborhood => n !== null);
}

function toNeighborhood(hit: NominatimHit): Neighborhood | null {
  const box = hit.boundingbox;
  const lat = Number(hit.lat);
  const lng = Number(hit.lon);
  if (!box || box.length !== 4 || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    return null;
  }
  // Nominatim boundingbox order is [south, north, west, east].
  const [south, north, west, east] = box.map(Number);
  const label = hit.name?.trim() || hit.display_name?.split(',')[0]?.trim();
  if (
    !label ||
    ![south, north, west, east].every(Number.isFinite) ||
    south >= north ||
    west >= east
  ) {
    return null;
  }
  const a = hit.address ?? {};
  return {
    slug: `osm-${hit.place_id}`,
    label,
    icon: '📍',
    center: [lng, lat],
    bbox: clampBboxSpanKm([west, south, east, north], MAX_AREA_SPAN_KM),
    seedCity: a.city ?? a.town ?? a.village ?? a.municipality ?? a.state ?? a.country ?? label,
  };
}
