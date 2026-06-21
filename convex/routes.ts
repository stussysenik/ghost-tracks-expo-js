import { v } from 'convex/values';
import { mutation, query } from './_generated/server';

const lngLat = v.array(v.number());
const category = v.union(
  v.literal('creature'),
  v.literal('letter'),
  v.literal('geometric'),
);

export const listSaved = query({
  args: { deviceId: v.string() },
  handler: async (ctx, { deviceId }) => {
    return ctx.db
      .query('savedRoutes')
      .withIndex('by_device', (q) => q.eq('deviceId', deviceId))
      .order('desc')
      .collect();
  },
});

export const save = mutation({
  args: {
    deviceId: v.string(),
    name: v.string(),
    emoji: v.string(),
    category,
    neighborhoodSlug: v.string(),
    coordinates: v.array(lngLat),
    bbox: v.array(v.number()),
    distanceMeters: v.number(),
  },
  handler: async (ctx, args) => {
    return ctx.db.insert('savedRoutes', { ...args, createdAt: Date.now() });
  },
});

export const remove = mutation({
  args: { id: v.id('savedRoutes'), deviceId: v.string() },
  handler: async (ctx, { id, deviceId }) => {
    const row = await ctx.db.get(id);
    if (!row || row.deviceId !== deviceId) {
      throw new Error('Route not found');
    }
    await ctx.db.delete(id);
  },
});
