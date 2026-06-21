import { v } from 'convex/values';
import { query } from './_generated/server';

export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) =>
    ctx.db
      .query('neighborhoods')
      .withIndex('by_slug', (q) => q.eq('slug', slug))
      .unique(),
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query('neighborhoods').collect();
    return rows.sort((a, b) => a.label.localeCompare(b.label));
  },
});

export const listTemplates = query({
  args: {},
  handler: async (ctx) => ctx.db.query('shapeTemplates').collect(),
});
