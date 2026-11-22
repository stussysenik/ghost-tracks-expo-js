import type {
  AreaCheckResponse,
  BillingStatus,
  CheckoutResult,
  DescribeResponse,
  GenerateResponse,
  ShapeIdea,
} from '@ghost/contracts';
import { Hono } from 'hono';
import { createLedger } from './credits';

const DEMO_BBOX = {
  min_lng: 14.42,
  min_lat: 50.085,
  max_lng: 14.45,
  max_lat: 50.1,
};

const IDEAS: ShapeIdea[] = [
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
];

const ledger = createLedger();

/** One Hono app. Next mounts it; the standalone server exposes the same routes. */
export const app = new Hono()
  .get('/health', (c) => c.json({ ok: true }))

  .post('/generate', (c) =>
    c.json({ ideas: IDEAS, neighborhood: 'demo', bbox: DEMO_BBOX } satisfies GenerateResponse),
  )

  .post('/describe', (c) => {
    const shape = IDEAS[0];
    return c.json({
      shape,
      neighborhood: 'demo',
      bbox: DEMO_BBOX,
      similarity_score: 0.82,
      routed_coordinates: shape.control_points.map((point) => [point.lng, point.lat]),
      distance_km: shape.estimated_distance_km,
      duration_minutes: Math.round(shape.estimated_distance_km * 12),
      target_distance_km: null,
      best_effort: false,
      repeat_ratio: 0.12,
      is_loop: true,
      shape_is_closed: true,
    } satisfies DescribeResponse);
  })

  .post('/area/check', (c) =>
    c.json({
      ok: true,
      bbox: DEMO_BBOX,
      way_count: null,
      message: 'demo',
    } satisfies AreaCheckResponse),
  )

  .post('/billing/claim', async (c) => {
    const { license_key } = await c.req.json<{ license_key: string }>();
    return c.json(ledger.claim(license_key) satisfies BillingStatus);
  })

  .get('/billing/status', (c) => {
    const key = c.req.query('license_key') ?? '';
    return c.json(ledger.status(key) satisfies BillingStatus);
  })

  .post('/billing/consume', async (c) => {
    const { license_key } = await c.req.json<{ license_key: string }>();
    return c.json(ledger.consume(license_key) satisfies BillingStatus);
  })

  .post('/billing/checkout', (c) =>
    c.json({ session_url: '', session_id: 'demo' } satisfies CheckoutResult),
  );

export type AppType = typeof app;
