/**
 * Canonical grading rule — the single source of truth for route quality.
 *
 * The app's badges and the backend's eval scoreboard MUST produce identical
 * tones from the same inputs, so a runner never sees a truth the scoreboard
 * contradicts. See honest-grading spec.
 */

export type GradeTone = 'good' | 'warn' | 'bad' | 'neutral';

export interface LoopGrade {
  label: string;
  tone: GradeTone;
}

export interface DistanceGrade {
  label: string;
  tone: GradeTone;
  /** Closest achievable distance, used as the honest title on best-effort. */
  achievedKm: number;
  targetKm: number | null;
}

export interface RepeatGrade {
  label: string;
  tone: GradeTone;
}

export interface RouteGrades {
  loop: LoopGrade;
  distance: DistanceGrade;
  repeat: RepeatGrade;
}

/** Loop badge: closed shapes grade by whether they actually looped. */
export function gradeLoop(isLoop: boolean, shapeIsClosed: boolean): LoopGrade {
  if (!shapeIsClosed) return { label: 'Point to point', tone: 'neutral' };
  return isLoop
    ? { label: 'Loop ✓', tone: 'good' }
    : { label: 'Loop ✗', tone: 'bad' };
}

/** Distance badge: best-effort is reported honestly, never as target reached. */
export function gradeDistance(
  distanceKm: number,
  targetKm: number | null,
  bestEffort: boolean,
): DistanceGrade {
  if (targetKm == null) {
    return { label: `${distanceKm.toFixed(1)} km`, tone: 'neutral', achievedKm: distanceKm, targetKm };
  }
  if (!bestEffort && Math.abs(distanceKm - targetKm) < 0.05) {
    return {
      label: `${targetKm.toFixed(1)} km target ✓`,
      tone: 'good',
      achievedKm: distanceKm,
      targetKm,
    };
  }
  const delta = distanceKm - targetKm;
  const sign = delta >= 0 ? '+' : '−';
  return {
    label: `${sign}${Math.abs(delta).toFixed(1)} km off target`,
    tone: 'warn',
    achievedKm: distanceKm,
    targetKm,
  };
}

/** Repeat ratio escalates good → warn → bad at the contract thresholds. */
export function gradeRepeat(repeatRatio: number): RepeatGrade {
  if (repeatRatio <= 0.25) return { label: `${Math.round(repeatRatio * 100)}% overlap`, tone: 'good' };
  if (repeatRatio <= 0.4) return { label: `${Math.round(repeatRatio * 100)}% overlap`, tone: 'warn' };
  return { label: `${Math.round(repeatRatio * 100)}% overlap`, tone: 'bad' };
}

/** Grade a fully-described route in one call. */
export function gradeRoute(args: {
  isLoop: boolean;
  shapeIsClosed: boolean;
  distanceKm: number;
  targetKm: number | null;
  bestEffort: boolean;
  repeatRatio: number;
}): RouteGrades {
  return {
    loop: gradeLoop(args.isLoop, args.shapeIsClosed),
    distance: gradeDistance(args.distanceKm, args.targetKm, args.bestEffort),
    repeat: gradeRepeat(args.repeatRatio),
  };
}
