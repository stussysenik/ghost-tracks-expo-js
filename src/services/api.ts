/**
 * Typed FastAPI client — the single backend seam.
 *
 * Every backend interaction goes through here. When `EXPO_PUBLIC_BACKEND_URL`
 * is unset the module returns seeded/demo values so the generate→draw→export
 * loop runs with zero secrets (see backend-integration + demo-mode specs).
 */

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
  remaining: number | null;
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

export async function claimCredit(licenseKey: string): Promise<BillingStatus> {
  if (!backendEnabled) return { licensed: true, remaining: 3 };
  return post<BillingStatus>('/billing/claim', { license_key: licenseKey });
}

export async function polarStatus(licenseKey: string): Promise<BillingStatus> {
  if (!backendEnabled) return { licensed: true, remaining: 3 };
  return post<BillingStatus>('/billing/status', { license_key: licenseKey });
}

/** Namespace form for callers that prefer `api.describe(...)`. */
export const api = {
  generateIdeas,
  describe,
  checkArea,
  claimCredit,
  polarStatus,
};
