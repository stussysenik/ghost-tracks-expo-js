import type { BoundingBox, LngLat } from './geo';

export interface Neighborhood {
  slug: string;
  label: string;
  icon: string;
  center: LngLat;
  bbox: BoundingBox;
  seedCity: string;
}
