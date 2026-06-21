import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

/** [lng, lat] stored as a 2-number array. */
const lngLat = v.array(v.number());
/** [minLng, minLat, maxLng, maxLat]. */
const bbox = v.array(v.number());
const category = v.union(
  v.literal('creature'),
  v.literal('letter'),
  v.literal('geometric'),
);

export default defineSchema({
  neighborhoods: defineTable({
    slug: v.string(),
    label: v.string(),
    icon: v.string(),
    center: lngLat,
    bbox,
    seedCity: v.string(),
  }).index('by_slug', ['slug']),

  shapeTemplates: defineTable({
    name: v.string(),
    emoji: v.string(),
    category,
    // Normalized 0..1 control points.
    controlPoints: v.array(v.object({ x: v.number(), y: v.number() })),
    tags: v.array(v.string()),
  }).index('by_category', ['category']),

  savedRoutes: defineTable({
    deviceId: v.string(),
    name: v.string(),
    emoji: v.string(),
    category,
    neighborhoodSlug: v.string(),
    coordinates: v.array(lngLat),
    bbox,
    // Internal-only; used solely for GPX export, never rendered.
    distanceMeters: v.number(),
    createdAt: v.number(),
  }).index('by_device', ['deviceId', 'createdAt']),
});
