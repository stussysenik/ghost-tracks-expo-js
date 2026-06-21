import { v } from 'convex/values';
import { action } from './_generated/server';
import { api } from './_generated/api';
import { bboxOf, normalizedToLngLat, pathLengthMeters, type BBox, type LngLat } from './lib/geo';
import { NimIdeationProvider, type RawShapeIdea } from './lib/ideation';
import { GoogleDirectionsRouting, RoutingFailure, type RoutingService } from './lib/routing';

function ideationProvider(): NimIdeationProvider | null {
  const key = process.env.NIM_API_KEY;
  const baseUrl = process.env.NIM_BASE_URL ?? 'https://integrate.api.nvidia.com/v1';
  const model = process.env.NIM_MODEL ?? 'meta/llama-3.3-70b-instruct';
  return key ? new NimIdeationProvider(key, baseUrl, model) : null;
}

function routingService(): RoutingService | null {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  return key ? new GoogleDirectionsRouting(key) : null;
}

type Neighborhood = { slug: string; label: string; bbox: number[] };

/** Map a raw normalized idea onto the neighborhood, returning lng/lat anchors. */
function placeIdea(raw: RawShapeIdea, nb: Neighborhood) {
  const bbox = nb.bbox as unknown as BBox;
  const controlPoints: LngLat[] = raw.controlPoints.map((p) => normalizedToLngLat(p, bbox));
  return {
    name: raw.name,
    emoji: raw.emoji,
    category: raw.category,
    controlPoints,
    neighborhoodSlug: nb.slug,
  };
}

/** Snap control points to streets; fall back to the raw anchors if no key. */
async function snap(controlPoints: LngLat[], routing: RoutingService | null): Promise<LngLat[]> {
  if (!routing) return controlPoints; // demo mode: draw straight-line anchors
  return routing.snap(controlPoints);
}

async function pickTemplate(ctx: any, prompt?: string): Promise<RawShapeIdea> {
  const templates = await ctx.runQuery(api.neighborhoods.listTemplates, {});
  if (!templates.length) throw new Error('No shape templates seeded');
  const lc = (prompt ?? '').toLowerCase();
  const matched =
    templates.find((t: any) => lc && t.name.toLowerCase().includes(lc)) ??
    templates[Math.floor((prompt ? prompt.length : 0) % templates.length)] ??
    templates[0];
  return {
    name: matched.name,
    emoji: matched.emoji,
    category: matched.category,
    controlPoints: matched.controlPoints,
  };
}

async function buildRoute(ctx: any, raw: RawShapeIdea, nb: Neighborhood) {
  const idea = placeIdea(raw, nb);
  let coordinates: LngLat[];
  try {
    coordinates = await snap(idea.controlPoints, routingService());
  } catch (e) {
    if (e instanceof RoutingFailure) {
      throw new Error(`routing_failed:${e.segmentIndex ?? -1}:${e.message}`);
    }
    throw e;
  }
  const bbox = bboxOf(coordinates);
  return {
    idea,
    coordinates,
    bbox,
    distanceMeters: pathLengthMeters(coordinates),
    neighborhoodSlug: nb.slug,
  };
}

/** Generate mode: propose ideas for a neighborhood and route one. */
export const generateRoute = action({
  args: { neighborhoodSlug: v.string(), ideaIndex: v.optional(v.number()) },
  handler: async (ctx, { neighborhoodSlug, ideaIndex }) => {
    const nb = await ctx.runQuery(api.neighborhoods.getBySlug, { slug: neighborhoodSlug });
    if (!nb) throw new Error(`Unknown neighborhood: ${neighborhoodSlug}`);

    const provider = ideationProvider();
    let raw: RawShapeIdea;
    if (provider) {
      try {
        const ideas = await provider.generate(nb.label, 5);
        raw = ideas[Math.min(ideaIndex ?? 0, ideas.length - 1)];
      } catch {
        raw = await pickTemplate(ctx);
      }
    } else {
      raw = await pickTemplate(ctx);
    }
    return buildRoute(ctx, raw, nb);
  },
});

/** Describe mode: design one shape from text and route it. */
export const describeRoute = action({
  args: { prompt: v.string(), neighborhoodSlug: v.optional(v.string()) },
  handler: async (ctx, { prompt, neighborhoodSlug }) => {
    let nb = neighborhoodSlug
      ? await ctx.runQuery(api.neighborhoods.getBySlug, { slug: neighborhoodSlug })
      : null;
    if (!nb) {
      const all = await ctx.runQuery(api.neighborhoods.list, {});
      if (!all.length) throw new Error('No neighborhoods seeded');
      nb = all[Math.floor(prompt.length % all.length)];
    }

    const provider = ideationProvider();
    let raw: RawShapeIdea;
    if (provider) {
      try {
        raw = await provider.describe(prompt, nb.label);
      } catch {
        raw = await pickTemplate(ctx, prompt);
      }
    } else {
      raw = await pickTemplate(ctx, prompt);
    }
    return buildRoute(ctx, raw, nb);
  },
});
