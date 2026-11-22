import { describe, it, expect } from 'vitest';
import { toGpx, safeFileName } from './gpxSerialize';
import type { GhostRoute } from '@ghost/core/models';

const route: GhostRoute = {
  idea: {
    name: 'Fox & "Friends"',
    emoji: '🦊',
    category: 'creature',
    controlPoints: [],
    neighborhoodSlug: 'vinohrady',
  },
  coordinates: [
    [14.42, 50.08],
    [14.43, 50.09],
    [14.44, 50.08],
  ],
  bbox: [14.42, 50.08, 14.44, 50.09],
  distanceMeters: 2500,
  grading: {
    distanceKm: 2.5,
    durationMinutes: 30,
    targetDistanceKm: null,
    bestEffort: false,
    repeatRatio: 0.1,
    isLoop: true,
    shapeIsClosed: true,
  },
};

describe('toGpx', () => {
  const gpx = toGpx(route);
  it('is GPX 1.1 with the topografix namespace', () => {
    expect(gpx).toContain('version="1.1"');
    expect(gpx).toContain('http://www.topografix.com/GPX/1/1');
  });
  it('has one trkpt per coordinate, in order', () => {
    const pts = gpx.match(/<trkpt /g) ?? [];
    expect(pts.length).toBe(3);
    expect(gpx.indexOf('lat="50.08"')).toBeLessThan(gpx.indexOf('lat="50.09"'));
  });
  it('escapes XML-significant characters in the name', () => {
    expect(gpx).toContain('Fox &amp; &quot;Friends&quot;');
  });
});

describe('safeFileName', () => {
  it('slugifies', () => {
    expect(safeFileName('Fox & "Friends"')).toBe('fox-friends');
    expect(safeFileName('')).toBe('route');
  });
});
