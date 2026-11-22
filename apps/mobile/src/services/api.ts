/**
 * Typed FastAPI client — the single backend seam.
 *
 * Every backend interaction goes through here. When `EXPO_PUBLIC_BACKEND_URL`
 * is unset the module returns seeded/demo values so the generate→draw→export
 * loop runs with zero secrets (see backend-integration + demo-mode specs).
 */
import type { BoundingBox as GeoBoundingBox } from '@ghost/core/models/geo';
import type { GhostRoute } from '@ghost/core/models';
import type { Sport } from '@ghost/core/models/shape';
import { SPORT_PROFILES } from '@ghost/core/models/shape';
import { generateForSport } from '@ghost/core/lib/shape/generate';
import { fitExprToGhostRoute } from '@ghost/core/lib/shape/fit';
import { snapRoute } from './routing';

export interface Coordinate {
  lng: number;
  lat: number;
}

export interface BoundingBox {
  min_lng: number;
  min_lat: number;
  max_lng: number;
  max_lat: number;
}

export interface ShapeIdea {
  name: string;
  description: string;
  emoji: string;
  estimated_distance_km: number;
  difficulty: 'easy' | 'moderate' | 'hard';
  control_points: Coordinate[];
  target_area: string;
}

export interface GenerateResponse {
  ideas: ShapeIdea[];
  neighborhood: string;
  bbox: BoundingBox;
}

export interface DescribeResponse {
  shape: ShapeIdea;
  neighborhood: string;
  bbox: BoundingBox;
  similarity_score: number;
  routed_coordinates: number[][];
  distance_km: number;
  duration_minutes: number;
  target_distance_km: number | null;
  best_effort: boolean;
  repeat_ratio: number;
  is_loop: boolean;
  shape_is_closed: boolean;
}

export interface AreaCheckResponse {
  ok: boolean;
  bbox: BoundingBox;
  way_count: number | null;
  message: string;
}

export interface BillingStatus {
  licensed: boolean;
  remaining: number;
}

export interface CheckoutResult {
  session_url: string;
  session_id: string;
}

const BASE = process.env.EXPO_PUBLIC_BACKEND_URL;

export const backendEnabled = Boolean(BASE);

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`${path} failed (${res.status}): ${detail}`);
  }
  return (await res.json()) as T;
}

/* ----------------------------- Demo seeds ----------------------------- */

const DEMO_BBOX: BoundingBox = {
  min_lng: 14.42,
  min_lat: 50.085,
  max_lng: 14.45,
  max_lat: 50.1,
};

const DEMO_IDEAS: ShapeIdea[] = [
  {
    name: 'Ghost',
    description: 'A running ghost outline',
    emoji: '👻',
    estimated_distance_km: 4.2,
    difficulty: 'moderate',
    control_points: [
      { lng: 14.43, lat: 50.088 },
      { lng: 14.438, lat: 50.091 },
      { lng: 14.428, lat: 50.094 },
    ],
    target_area: 'demo',
  },
  {
    name: 'Star Loop',
    description: 'A five-pointed loop',
    emoji: '⭐',
    estimated_distance_km: 5.0,
    difficulty: 'easy',
    control_points: [
      { lng: 14.435, lat: 50.087 },
      { lng: 14.44, lat: 50.093 },
      { lng: 14.43, lat: 50.096 },
    ],
    target_area: 'demo',
  },
];

function demoRouted(description: string): DescribeResponse {
  const idea = DEMO_IDEAS[Math.abs(hash(description)) % DEMO_IDEAS.length];
  return {
    shape: idea,
    neighborhood: 'demo',
    bbox: DEMO_BBOX,
    similarity_score: 0.82,
    routed_coordinates: idea.control_points.map((c) => [c.lng, c.lat]),
    distance_km: idea.estimated_distance_km,
    duration_minutes: Math.round(idea.estimated_distance_km * 12),
    target_distance_km: null,
    best_effort: false,
    repeat_ratio: 0.12,
    is_loop: true,
    shape_is_closed: true,
  };
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

/* ------------------------------- API ---------------------------------- */

export async function generateIdeas(input: {
  center?: Coordinate;
  target_distance_km?: number;
  neighborhood?: string;
  count?: number;
}): Promise<GenerateResponse> {
  if (!backendEnabled) {
    return { ideas: DEMO_IDEAS, neighborhood: 'demo', bbox: DEMO_BBOX };
  }
  return post<GenerateResponse>('/generate', {
    center: input.center,
    target_distance_km: input.target_distance_km ?? 5,
    neighborhood: input.neighborhood,
    count: input.count ?? 3,
  });
}

/**
 * Sport-aware generation — the "summon" seam.
 *
 * In demo mode it generates candidate shapes biased to the sport's natural
 * geometry (loops for running, open tours for hiking), scores each by sport fit
 * + the eval engine, and returns the best one fitted to `bbox`. The backend
 * branch would call `/generate` and route the winning idea; the surface — a
 * scored, drawable GhostRoute — is identical, so the viewmodel is unchanged.
 */
export async function generate(input: {
  sport: Sport;
  bbox: GeoBoundingBox;
  count?: number;
  seed?: number;
  neighborhoodSlug?: string;
}): Promise<GhostRoute> {
  if (!backendEnabled) {
    const seed = input.seed ?? (Date.now() & 0xffff);
    const candidates = generateForSport(input.sport, input.count ?? 3, seed);
    const best = candidates[0];
    const fitted = fitExprToGhostRoute(best.expr, input.bbox, {
      name: `${best.label}`,
      emoji: SPORT_PROFILES[input.sport].icon,
      neighborhoodSlug: input.neighborhoodSlug ?? 'demo',
    });
    // Open-data seam: snap the fitted shape onto real OSM streets. Offline
    // or unroutable → keep the fitted geometry; the loop never blocks.
    try {
      return await snapRoute(fitted, input.sport);
    } catch {
      return fitted;
    }
  }
  const ideas = await generateIdeas({
    target_distance_km: SPORT_PROFILES[input.sport].typicalDistanceKm[0],
    neighborhood: input.neighborhoodSlug,
    count: input.count,
  });
  const idea = ideas.ideas[0] ?? DEMO_IDEAS[0];
  const coordinates = idea.control_points.map((c) => [c.lng, c.lat] as const);
  return {
    idea: {
      name: idea.name,
      emoji: idea.emoji,
      category: 'creature',
      controlPoints: coordinates,
      neighborhoodSlug: input.neighborhoodSlug ?? 'demo',
    },
    coordinates,
    bbox: [ideas.bbox.min_lng, ideas.bbox.min_lat, ideas.bbox.max_lng, ideas.bbox.max_lat] as unknown as GeoBoundingBox,
    distanceMeters: idea.estimated_distance_km * 1000,
    grading: {
      distanceKm: idea.estimated_distance_km,
      durationMinutes: Math.round(idea.estimated_distance_km * 12),
      targetDistanceKm: null,
      bestEffort: false,
      repeatRatio: 0.12,
      isLoop: true,
      shapeIsClosed: true,
    },
  };
}

export async function describe(input: {
  description: string;
  center?: Coordinate;
  target_distance_km?: number;
  neighborhood?: string;
}): Promise<DescribeResponse> {
  if (!backendEnabled) return demoRouted(input.description);
  return post<DescribeResponse>('/describe', input);
}

export async function checkArea(input: {
  center: Coordinate;
  target_distance_km?: number;
}): Promise<AreaCheckResponse> {
  if (!backendEnabled) {
    return { ok: true, bbox: DEMO_BBOX, way_count: null, message: 'demo' };
  }
  return post<AreaCheckResponse>('/area/check', input);
}

/**
 * Billing seam — the loss function's client side.
 *
 * The app never holds the Stripe secret. It carries only an opaque license key
 * (see services/licenseKey.ts) and asks the server to grant/check/consume
 * credits. Every GPX export consumes one credit, validated server-side.
 *
 * In demo mode (no backend) the seam returns a seeded balance so the
 * generate→draw→export loop runs with zero secrets.
 */

export async function claimCredit(licenseKey: string): Promise<BillingStatus> {
  if (!backendEnabled) return { licensed: true, remaining: 3 };
  return post<BillingStatus>('/billing/claim', { license_key: licenseKey });
}

export async function billingStatus(licenseKey: string): Promise<BillingStatus> {
  if (!backendEnabled) return { licensed: true, remaining: 3 };
  const res = await fetch(`${BASE}/billing/status?license_key=${encodeURIComponent(licenseKey)}`);
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`/billing/status failed (${res.status}): ${detail}`);
  }
  return (await res.json()) as BillingStatus;
}

/** Consume one credit. Returns ok=false with remaining=0 when balance is zero. */
export async function consumeCredit(licenseKey: string): Promise<BillingStatus> {
  if (!backendEnabled) return { licensed: true, remaining: 2 };
  const res = await fetch(`${BASE}/billing/consume`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ license_key: licenseKey }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`/billing/consume failed (${res.status}): ${detail}`);
  }
  const data = (await res.json()) as { ok: boolean; remaining: number };
  return { licensed: data.ok, remaining: data.remaining };
}

/** Create a Stripe Checkout Session for `credits` exports. Returns the URL to open. */
export async function checkoutCredits(
  licenseKey: string,
  credits = 5,
): Promise<CheckoutResult> {
  if (!backendEnabled) return { session_url: '', session_id: 'demo' };
  return post<CheckoutResult>('/billing/checkout', { license_key: licenseKey, credits });
}

/** Namespace form for callers that prefer `api.describe(...)`. */
export const api = {
  generateIdeas,
  generate,
  describe,
  checkArea,
  claimCredit,
  billingStatus,
  consumeCredit,
  checkoutCredits,
};
