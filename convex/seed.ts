import { mutation } from './_generated/server';

type NP = { x: number; y: number };
const pts = (arr: [number, number][]): NP[] => arr.map(([x, y]) => ({ x, y }));

const NEIGHBORHOODS = [
  {
    slug: 'stare-mesto',
    label: 'Staré Město',
    icon: '🏛️',
    center: [14.42, 50.087],
    bbox: [14.412, 50.083, 14.43, 50.092],
    seedCity: 'Prague',
  },
  {
    slug: 'vinohrady',
    label: 'Vinohrady',
    icon: '🍇',
    center: [14.45, 50.075],
    bbox: [14.435, 50.065, 14.47, 50.085],
    seedCity: 'Prague',
  },
  {
    slug: 'zizkov',
    label: 'Žižkov',
    icon: '📺',
    center: [14.45, 50.087],
    bbox: [14.438, 50.08, 14.47, 50.095],
    seedCity: 'Prague',
  },
  {
    slug: 'karlin',
    label: 'Karlín',
    icon: '🏭',
    center: [14.445, 50.093],
    bbox: [14.43, 50.088, 14.465, 50.098],
    seedCity: 'Prague',
  },
  {
    slug: 'holesovice',
    label: 'Holešovice',
    icon: '🎡',
    center: [14.435, 50.103],
    bbox: [14.42, 50.095, 14.455, 50.11],
    seedCity: 'Prague',
  },
  {
    slug: 'smichov',
    label: 'Smíchov',
    icon: '🍺',
    center: [14.403, 50.073],
    bbox: [14.388, 50.063, 14.415, 50.083],
    seedCity: 'Prague',
  },
] as const;

const TEMPLATES = [
  {
    name: 'Heart',
    emoji: '❤️',
    category: 'geometric' as const,
    tags: ['love', 'classic'],
    controlPoints: pts([
      [0.5, 0.3], [0.35, 0.12], [0.15, 0.2], [0.1, 0.42], [0.3, 0.65],
      [0.5, 0.85], [0.7, 0.65], [0.9, 0.42], [0.85, 0.2], [0.65, 0.12], [0.5, 0.3],
    ]),
  },
  {
    name: 'Star',
    emoji: '⭐',
    category: 'geometric' as const,
    tags: ['five-point'],
    controlPoints: pts([
      [0.5, 0.05], [0.61, 0.35], [0.95, 0.38], [0.68, 0.57], [0.79, 0.9],
      [0.5, 0.7], [0.21, 0.9], [0.32, 0.57], [0.05, 0.38], [0.39, 0.35], [0.5, 0.05],
    ]),
  },
  {
    name: 'Letter A',
    emoji: '🔤',
    category: 'letter' as const,
    tags: ['initial'],
    controlPoints: pts([
      [0.5, 0.05], [0.2, 0.95], [0.32, 0.95], [0.39, 0.62],
      [0.61, 0.62], [0.68, 0.95], [0.8, 0.95], [0.5, 0.05],
    ]),
  },
  {
    name: 'Fox',
    emoji: '🦊',
    category: 'creature' as const,
    tags: ['animal'],
    controlPoints: pts([
      [0.2, 0.3], [0.3, 0.05], [0.4, 0.3], [0.6, 0.3], [0.7, 0.05],
      [0.8, 0.3], [0.75, 0.6], [0.5, 0.85], [0.25, 0.6], [0.2, 0.3],
    ]),
  },
  {
    name: 'Cat',
    emoji: '🐱',
    category: 'creature' as const,
    tags: ['animal'],
    controlPoints: pts([
      [0.25, 0.25], [0.32, 0.05], [0.45, 0.25], [0.55, 0.25], [0.68, 0.05],
      [0.75, 0.25], [0.8, 0.55], [0.5, 0.8], [0.2, 0.55], [0.25, 0.25],
    ]),
  },
  {
    name: 'Loop',
    emoji: '🔵',
    category: 'geometric' as const,
    tags: ['ring'],
    controlPoints: pts([
      [0.5, 0.05], [0.82, 0.18], [0.95, 0.5], [0.82, 0.82],
      [0.5, 0.95], [0.18, 0.82], [0.05, 0.5], [0.18, 0.18], [0.5, 0.05],
    ]),
  },
];

/** Idempotently seed neighborhoods + shape templates. Safe to re-run. */
export const run = mutation({
  args: {},
  handler: async (ctx) => {
    for (const n of NEIGHBORHOODS) {
      const existing = await ctx.db
        .query('neighborhoods')
        .withIndex('by_slug', (q) => q.eq('slug', n.slug))
        .unique();
      if (!existing) await ctx.db.insert('neighborhoods', n as any);
    }
    const existingTemplates = await ctx.db.query('shapeTemplates').collect();
    const known = new Set(existingTemplates.map((t) => t.name));
    for (const t of TEMPLATES) {
      if (!known.has(t.name)) await ctx.db.insert('shapeTemplates', t);
    }
    return { neighborhoods: NEIGHBORHOODS.length, templates: TEMPLATES.length };
  },
});
