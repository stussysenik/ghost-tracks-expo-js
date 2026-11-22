/**
 * Demo neighborhoods — the places a new user can summon a route in.
 *
 * Seeded so the picker is never empty (a brand-new user hits a real list, not
 * a blank slate). Each carries the bbox its generated shapes are fitted into.
 * The backend would replace this list; the surface — Neighborhood[] — is the
 * same contract NeighborhoodPicker already consumes.
 */
import type { Neighborhood } from './neighborhood';

export const DEMO_NEIGHBORHOODS: readonly Neighborhood[] = [
  {
    slug: 'prague-vinohrady',
    label: 'Vinohrady',
    icon: '🏛️',
    center: [14.437, 50.075] as Neighborhood['center'],
    bbox: [14.418, 50.065, 14.456, 50.086] as Neighborhood['bbox'],
    seedCity: 'Prague',
  },
  {
    slug: 'prague-old-town',
    label: 'Old Town',
    icon: '🏰',
    center: [14.42, 50.087] as Neighborhood['center'],
    bbox: [14.409, 50.08, 14.431, 50.094] as Neighborhood['bbox'],
    seedCity: 'Prague',
  },
  {
    slug: 'prague-vysehrad',
    label: 'Vyšehrad',
    icon: '🌳',
    center: [14.416, 50.063] as Neighborhood['center'],
    bbox: [14.404, 50.057, 14.428, 50.07] as Neighborhood['bbox'],
    seedCity: 'Prague',
  },
];
