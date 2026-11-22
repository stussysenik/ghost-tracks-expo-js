import { describe, it, expect } from 'vitest';
import {
  averagePaceMinPerKm,
  computeRunStats,
  currentPaceMinPerKm,
  currentSpeedMps,
  elapsedSeconds,
  formatClock,
  formatPace,
  totalDistanceMeters,
  type RunFix,
} from './stats';
import type { LngLat } from '../../models/geo';

// Two points ~173m apart (Prague-block scale), 60s apart → ~10.4 km/h.
const A: LngLat = [14.437, 50.075];
const B: LngLat = [14.439, 50.075];

function fix(pos: LngLat, t: number): RunFix {
  return { position: pos, timestamp: t };
}

describe('elapsedSeconds', () => {
  it('is 0 for fewer than 2 fixes', () => {
    expect(elapsedSeconds([])).toBe(0);
    expect(elapsedSeconds([fix(A, 1000)])).toBe(0);
  });

  it('measures first-to-last span', () => {
    expect(elapsedSeconds([fix(A, 1000), fix(B, 7000)])).toBe(6);
  });
});

describe('totalDistanceMeters', () => {
  it('is 0 for fewer than 2 fixes', () => {
    expect(totalDistanceMeters([])).toBe(0);
  });

  it('sums the breadcrumb', () => {
    const d = totalDistanceMeters([fix(A, 0), fix(B, 0), fix(A, 0)]);
    // A→B + B→A ≈ 143m * 2
    expect(d).toBeGreaterThan(280);
    expect(d).toBeLessThan(295);
  });
});

describe('averagePaceMinPerKm', () => {
  it('is null until moving', () => {
    expect(averagePaceMinPerKm([])).toBeNull();
    expect(averagePaceMinPerKm([fix(A, 0)])).toBeNull();
  });

  it('computes min/km over the whole run', () => {
    // ~143m in 60s → 0.143 km in 1 min → ~7.0 min/km
    const pace = averagePaceMinPerKm([fix(A, 0), fix(B, 60000)]);
    expect(pace).not.toBeNull();
    expect(pace as number).toBeGreaterThan(6.5);
    expect(pace as number).toBeLessThan(7.5);
  });
});

describe('currentPaceMinPerKm', () => {
  it('is null until moving', () => {
    expect(currentPaceMinPerKm([])).toBeNull();
  });

  it('reflects the recent window', () => {
    const pace = currentPaceMinPerKm([fix(A, 0), fix(B, 60000)]);
    expect(pace).not.toBeNull();
    expect(pace as number).toBeGreaterThan(5);
  });
});

describe('currentSpeedMps', () => {
  it('is 0 for fewer than 2 fixes', () => {
    expect(currentSpeedMps([])).toBe(0);
  });

  it('computes m/s between the last two fixes', () => {
    const v = currentSpeedMps([fix(A, 0), fix(B, 1000)]);
    expect(v).toBeGreaterThan(0);
  });
});

describe('computeRunStats', () => {
  it('reports a coherent readback', () => {
    const stats = computeRunStats([fix(A, 0), fix(B, 60000)]);
    expect(stats.fixCount).toBe(2);
    expect(stats.elapsedSeconds).toBe(60);
    expect(stats.distanceMeters).toBeGreaterThan(0);
    expect(stats.averagePaceMinPerKm).not.toBeNull();
  });
});

describe('formatClock', () => {
  it('formats MM:SS under an hour', () => {
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(65)).toBe('1:05');
    expect(formatClock(59)).toBe('0:59');
  });

  it('formats H:MM:SS past an hour', () => {
    expect(formatClock(3661)).toBe('1:01:01');
  });
});

describe('formatPace', () => {
  it('shows --:-- when null', () => {
    expect(formatPace(null)).toBe('--:--');
  });

  it('formats M:SS/km', () => {
    expect(formatPace(5.5)).toBe('5:30/km');
    expect(formatPace(10)).toBe('10:00/km');
  });
});
