import { afterEach, describe, expect, it, vi } from 'vitest';
import type { LngLat } from '@ghost/core/models/geo';
import type { GhostRoute } from '@ghost/core/models/route';
import { RoutingError, snapRoute, snapToStreets } from './routing';

function osrmOk(coordinates: LngLat[]): unknown {
  return {
    ok: true,
    status: 200,
    json: async () => ({ code: 'Ok', routes: [{ geometry: { coordinates } }] }),
  };
}

function osrmFail(): unknown {
  return {
    ok: true,
    status: 200,
    json: async () => ({ code: 'NoSegment' }),
  };
}

afterEach(() => vi.unstubAllGlobals());

describe('snapToStreets', () => {
  it('returns the provider polyline for a single leg', async () => {
    const line: LngLat[] = [
      [14.42, 50.08],
      [14.421, 50.081],
      [14.422, 50.082],
    ];
    const fetchMock = vi.fn().mockResolvedValue(osrmOk(line));
    vi.stubGlobal('fetch', fetchMock);

    const out = await snapToStreets(
      [
        [14.42, 50.08],
        [14.422, 50.082],
      ],
      'running',
    );
    expect(out).toEqual(line);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toContain('/routed-foot/route/v1/foot/');
  });

  it('uses the bike profile for cycling', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(osrmOk([[0, 0], [1, 1]])));
    await snapToStreets([[0, 0], [1, 1]], 'cycling');
    expect(String(vi.mocked(fetch).mock.calls[0][0])).toContain('/routed-bike/route/v1/bike/');
  });

  it('chunks past the waypoint ceiling and joins without duplicate junctions', async () => {
    // 26 control points → two legs sharing one junction point.
    const points: LngLat[] = Array.from({ length: 26 }, (_, i) => [i, i] as LngLat);
    const legA: LngLat[] = [[0, 0], [5, 5], [10, 10]];
    const legB: LngLat[] = [[10, 10], [15, 15], [25, 25]];
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(osrmOk(legA))
      .mockResolvedValueOnce(osrmOk(legB));
    vi.stubGlobal('fetch', fetchMock);

    const out = await snapToStreets(points, 'running');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(out).toEqual([...legA, ...legB.slice(1)]);
  });

  it('throws a typed RoutingError naming the failing segment', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(osrmFail()));
    await expect(snapToStreets([[0, 0], [1, 1]], 'running')).rejects.toBeInstanceOf(RoutingError);
  });

  it('throws RoutingError when the network is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    await expect(snapToStreets([[0, 0], [1, 1]], 'running')).rejects.toBeInstanceOf(RoutingError);
  });
});

describe('snapRoute', () => {
  const fitted: GhostRoute = {
    idea: {
      name: 'Star',
      emoji: '⭐',
      category: 'creature',
      controlPoints: [[14.42, 50.08], [14.422, 50.082]],
      neighborhoodSlug: 'demo',
    },
    coordinates: [[14.42, 50.08], [14.422, 50.082]],
    bbox: [14.42, 50.08, 14.422, 50.082],
    distanceMeters: 100,
    grading: {
      distanceKm: 0.1,
      durationMinutes: 1,
      targetDistanceKm: null,
      bestEffort: false,
      repeatRatio: 0.2,
      isLoop: true,
      shapeIsClosed: true,
    },
  };

  it('rebuilds geometry and measured grading from the snapped polyline', async () => {
    const streetLine: LngLat[] = [
      [14.42, 50.08],
      [14.4205, 50.0804],
      [14.422, 50.082],
    ];
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(osrmOk(streetLine)));

    const out = await snapRoute(fitted, 'running');
    expect(out.coordinates).toEqual(streetLine);
    expect(out.idea).toBe(fitted.idea);
    expect(out.distanceMeters).toBeGreaterThan(0);
    // Endpoints differ → not measured as a loop anymore (honest re-grading).
    expect(out.grading.isLoop).toBe(false);
  });
});
