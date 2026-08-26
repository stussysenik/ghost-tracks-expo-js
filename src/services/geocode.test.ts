import { afterEach, describe, expect, it, vi } from 'vitest';
import { searchPlaces } from './geocode';

function hit(overrides: Record<string, unknown> = {}): unknown {
  return {
    place_id: 123,
    name: 'Vinohrady',
    display_name: 'Vinohrady, Prague, Czechia',
    lat: '50.075',
    lon: '14.437',
    boundingbox: ['50.065', '50.086', '14.418', '14.456'],
    address: { city: 'Prague', country: 'Czechia' },
    ...overrides,
  };
}

afterEach(() => vi.unstubAllGlobals());

describe('searchPlaces', () => {
  it('maps a Nominatim hit into a Neighborhood', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [hit()],
    }));

    const places = await searchPlaces('vinohrady');
    expect(places).toHaveLength(1);
    const p = places[0];
    expect(p.slug).toBe('osm-123');
    expect(p.label).toBe('Vinohrady');
    expect(p.seedCity).toBe('Prague');
    // Nominatim order [s,n,w,e] becomes model order [w,s,e,n].
    expect(p.bbox).toEqual([14.418, 50.065, 14.456, 50.086]);
    expect(p.center).toEqual([14.437, 50.075]);
  });

  it('returns [] for an empty query without fetching', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    expect(await searchPlaces('   ')).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('degrades to [] on network failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    expect(await searchPlaces('berlin')).toEqual([]);
  });

  it('clamps a city-wide hit to a runnable summon area', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        hit({ place_id: 789, name: 'Berlin', boundingbox: ['52.34', '52.66', '13.09', '13.75'] }),
      ],
    }));
    const [berlin] = await searchPlaces('berlin');
    const spanKm = (berlin.bbox[3] - berlin.bbox[1]) * 111.32;
    expect(spanKm).toBeLessThanOrEqual(5.01);
  });

  it('drops malformed hits instead of throwing', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        hit({ name: '', display_name: '' }),
        hit({ boundingbox: ['1', '0', '2', '3'] }),
        hit({ place_id: 456, name: 'Kreuzberg' }),
      ],
    }));
    const places = await searchPlaces('x');
    expect(places.map((p) => p.label)).toEqual(['Kreuzberg']);
  });
});
