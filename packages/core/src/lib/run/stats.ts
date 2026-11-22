/**
 * Pure run statistics — the measured truth behind the on-wrist readback.
 *
 * Given a breadcrumb of timestamped GPS points it derives elapsed time,
 * distance, and pace. No I/O, no Date, no device: every input is an argument,
 * so it is fully unit-testable. The watch shell (useRunTracking) feeds it real
 * fixes; the Run screen renders what it returns.
 *
 * Per Law 2 these values are the *only* place measured distance/pace are
 * allowed to surface, and only during an active run — never in the generator.
 */
import type { LngLat } from '../../models/geo';
import { haversineMeters, pathLengthMeters } from '../../models/geo';

/** A single GPS fix: where and when. */
export interface RunFix {
  position: LngLat;
  /** Epoch milliseconds of the fix. */
  timestamp: number;
}

const toMinPerKm = (meters: number, seconds: number): number | null => {
  if (seconds <= 0 || meters <= 0) return null;
  const km = meters / 1000;
  return (seconds / 60) / km;
};

/** Total elapsed seconds between the first and last fix (0 for <2 fixes). */
export function elapsedSeconds(fixes: readonly RunFix[]): number {
  if (fixes.length < 2) return 0;
  const first = fixes[0].timestamp;
  const last = fixes[fixes.length - 1].timestamp;
  return Math.max(0, (last - first) / 1000);
}

/** Total distance in meters along the breadcrumb. */
export function totalDistanceMeters(fixes: readonly RunFix[]): number {
  if (fixes.length < 2) return 0;
  return pathLengthMeters(fixes.map((f) => f.position));
}

/**
 * Current pace over the most recent `windowMeters` of the breadcrumb, in
 * min/km — the number a runner actually cares about. Null until there is
 * enough movement to measure. A rolling window smooths GPS jitter.
 */
export function currentPaceMinPerKm(
  fixes: readonly RunFix[],
  windowMeters = 200,
): number | null {
  if (fixes.length < 2) return null;
  let remaining = windowMeters;
  let seconds = 0;
  let covered = 0;
  for (let i = fixes.length - 1; i > 0; i--) {
    const seg = haversineMeters(fixes[i - 1].position, fixes[i].position);
    const dt = (fixes[i].timestamp - fixes[i - 1].timestamp) / 1000;
    if (seg >= remaining) {
      const frac = remaining / seg;
      seconds += dt * frac;
      covered += remaining;
      break;
    }
    seconds += dt;
    covered += seg;
    remaining -= seg;
  }
  if (covered <= 0) return null;
  return toMinPerKm(covered, seconds);
}

/** Average pace over the whole run, in min/km. Null until moving. */
export function averagePaceMinPerKm(fixes: readonly RunFix[]): number | null {
  return toMinPerKm(totalDistanceMeters(fixes), elapsedSeconds(fixes));
}

/** Current speed in m/s — useful for live readback and pause detection. */
export function currentSpeedMps(fixes: readonly RunFix[]): number {
  if (fixes.length < 2) return 0;
  const last = fixes[fixes.length - 1];
  const prev = fixes[fixes.length - 2];
  const dt = (last.timestamp - prev.timestamp) / 1000;
  if (dt <= 0) return 0;
  return haversineMeters(prev.position, last.position) / dt;
}

/** Meters above the run's starting point (cumulative climb). */
export function totalClimbMeters(): number {
  // Altitude is often null/unreliable; this is a placeholder that stays honest
  // (reports 0) rather than fabricating a number. Elevation can be layered in
  // from a backend DEM later without changing the surface.
  return 0;
}

/** The full derived readback for the screen, from one source of truth. */
export interface RunStats {
  elapsedSeconds: number;
  distanceMeters: number;
  averagePaceMinPerKm: number | null;
  currentPaceMinPerKm: number | null;
  speedMps: number;
  fixCount: number;
}

export function computeRunStats(fixes: readonly RunFix[]): RunStats {
  return {
    elapsedSeconds: elapsedSeconds(fixes),
    distanceMeters: totalDistanceMeters(fixes),
    averagePaceMinPerKm: averagePaceMinPerKm(fixes),
    currentPaceMinPerKm: currentPaceMinPerKm(fixes),
    speedMps: currentSpeedMps(fixes),
    fixCount: fixes.length,
  };
}

/** Format seconds as MM:SS (or H:MM:SS past an hour) for display. */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(sec).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${m}:${ss}`;
}

/** Format a min/km pace as M:SS/km, or "--" when not yet measurable. */
export function formatPace(pace: number | null): string {
  if (pace === null || !Number.isFinite(pace)) return '--:--';
  const m = Math.floor(pace);
  const s = Math.round((pace - m) * 60);
  return `${m}:${String(s).padStart(2, '0')}/km`;
}
