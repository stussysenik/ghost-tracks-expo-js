import { describe, it, expect } from 'vitest';
import {
  bboxOf,
  padBbox,
  normalizedToLngLat,
  bboxCenter,
  clampBboxSpanKm,
  pathLengthMeters,
  type BoundingBox,
} from './geo';

describe('bboxOf', () => {
  it('encloses all coordinates', () => {
    expect(bboxOf([[1, 2], [3, 4], [-1, 0]])).toEqual([-1, 0, 3, 4]);
  });
  it('throws on empty input', () => {
    expect(() => bboxOf([])).toThrow();
  });
});

describe('normalizedToLngLat', () => {
  const bbox: BoundingBox = [10, 50, 20, 60];
  it('maps corners with y flipped (y=0 → north)', () => {
    expect(normalizedToLngLat({ x: 0, y: 0 }, bbox)).toEqual([10, 60]);
    expect(normalizedToLngLat({ x: 1, y: 1 }, bbox)).toEqual([20, 50]);
  });
  it('clamps out-of-range values', () => {
    expect(normalizedToLngLat({ x: -1, y: 2 }, bbox)).toEqual([10, 50]);
  });
});

describe('padBbox', () => {
  it('grows the box outward', () => {
    const [minLng, minLat, maxLng, maxLat] = padBbox([0, 0, 10, 10], 0.1);
    expect(minLng).toBeLessThan(0);
    expect(maxLng).toBeGreaterThan(10);
    expect(minLat).toBeLessThan(0);
    expect(maxLat).toBeGreaterThan(10);
  });
});

describe('bboxCenter', () => {
  it('returns the midpoint', () => {
    expect(bboxCenter([0, 0, 10, 20])).toEqual([5, 10]);
  });
});

describe('clampBboxSpanKm', () => {
  it('shrinks an oversized bbox to a centered window', () => {
    // ~1 degree of latitude ≈ 111km — far beyond a 5km cap.
    const [w, s, e, n] = clampBboxSpanKm([13.0, 52.0, 14.0, 53.0], 5);
    expect(n - s).toBeLessThan(0.05);
    expect(e - w).toBeLessThan(0.09);
    expect(bboxCenter([w, s, e, n])).toEqual([13.5, 52.5]);
  });
  it('leaves a small bbox untouched', () => {
    const box: [number, number, number, number] = [13.4, 52.5, 13.42, 52.515];
    expect(clampBboxSpanKm(box, 5)).toEqual(box);
  });
});

describe('pathLengthMeters', () => {
  it('is zero for a single point', () => {
    expect(pathLengthMeters([[0, 0]])).toBe(0);
  });
  it('is positive and roughly ~111km per degree of latitude', () => {
    const d = pathLengthMeters([[0, 0], [0, 1]]);
    expect(d).toBeGreaterThan(110_000);
    expect(d).toBeLessThan(112_000);
  });
});
