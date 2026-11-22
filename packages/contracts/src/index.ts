/** The one wire contract. Api, web and mobile all import these types. */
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
  control_points: readonly Coordinate[];
  target_area: string;
}

export interface GenerateResponse {
  ideas: readonly ShapeIdea[];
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
