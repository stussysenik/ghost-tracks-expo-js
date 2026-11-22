/**
 * Compile a ShapeExpr to normalized 0..1 control points.
 *
 * Pure and deterministic: the same expr always yields the same points. The
 * output is in normalized space — map it to a real bbox with
 * geo.normalizedToLngLat. This is the only place an expr becomes geometry;
 * everything upstream (customization, evals over the description) stays in
 * expression space.
 */

import type { NormalizedPoint } from '../../models/geo';
import type { ShapeExpr } from '../../models/shape';

const TAU = Math.PI * 2;

function loopPoints(radius: number, eccentricity: number, n: number): NormalizedPoint[] {
  const pts: NormalizedPoint[] = [];
  const rx = radius;
  const ry = radius * (1 - eccentricity);
  for (let i = 0; i < n; i++) {
    const t = (i / n) * TAU;
    pts.push({ x: 0.5 + rx * Math.cos(t), y: 0.5 + ry * Math.sin(t) });
  }
  return pts;
}

function arcPoints(start: number, end: number, radius: number): NormalizedPoint[] {
  const span = end - start;
  const n = Math.max(3, Math.round((Math.abs(span) / TAU) * 24));
  const pts: NormalizedPoint[] = [];
  for (let i = 0; i <= n; i++) {
    const t = start + (span * i) / n;
    pts.push({ x: 0.5 + radius * Math.cos(t), y: 0.5 + radius * Math.sin(t) });
  }
  return pts;
}

function linePoints(angle: number, length: number): NormalizedPoint[] {
  return [
    { x: 0.5, y: 0.5 },
    { x: 0.5 + (length / 2) * Math.cos(angle), y: 0.5 + (length / 2) * Math.sin(angle) },
  ];
}

/** Rotate points around the center (0.5, 0.5) by `rad` radians. */
function rotate(pts: NormalizedPoint[], rad: number): NormalizedPoint[] {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return pts.map(({ x, y }) => {
    const dx = x - 0.5;
    const dy = y - 0.5;
    return { x: 0.5 + dx * c - dy * s, y: 0.5 + dx * s + dy * c };
  });
}

function scale(pts: NormalizedPoint[], factor: number): NormalizedPoint[] {
  return pts.map(({ x, y }) => ({ x: 0.5 + (x - 0.5) * factor, y: 0.5 + (y - 0.5) * factor }));
}

function flipX(pts: NormalizedPoint[]): NormalizedPoint[] {
  return pts.map(({ x, y }) => ({ x: 1 - x, y }));
}

/** Concatenate point arrays, dropping the duplicate shared vertex. */
function concat(parts: NormalizedPoint[][]): NormalizedPoint[] {
  if (parts.length === 0) return [];
  const out: NormalizedPoint[] = [...parts[0]];
  for (let i = 1; i < parts.length; i++) {
    const p = parts[i];
    if (p.length === 0) continue;
    const drop = out.length > 0 && p.length > 0 && last(out).x === p[0].x && last(out).y === p[0].y;
    out.push(...p.slice(drop ? 1 : 0));
  }
  return out;
}

function last<T>(a: T[]): T {
  return a[a.length - 1];
}

/** Compile an expression to a normalized point list. */
export function compile(expr: ShapeExpr): NormalizedPoint[] {
  switch (expr.kind) {
    case 'loop':
      return loopPoints(expr.radius, expr.eccentricity, Math.max(8, expr.points));
    case 'arc':
      return arcPoints(expr.startAngle, expr.endAngle, expr.radius);
    case 'line':
      return linePoints(expr.angle, expr.length);
    case 'freeform':
      return expr.points;
    case 'repeat': {
      const child = compile(expr.child);
      const parts: NormalizedPoint[][] = [];
      for (let i = 0; i < expr.times; i++) {
        parts.push(rotate(child, expr.rotateBy * i));
      }
      return concat(parts);
    }
    case 'compose':
      return concat(expr.parts.map(compile));
    case 'transform': {
      let pts = compile(expr.child);
      if (expr.rotate) pts = rotate(pts, expr.rotate);
      if (expr.scale != null) pts = scale(pts, expr.scale);
      if (expr.flipX) pts = flipX(pts);
      return pts;
    }
    default:
    // exhaustive — all variants handled
  }
  return [];
}

/** Compile and close the loop by appending the start point if not already closed. */
export function compileClosed(expr: ShapeExpr): NormalizedPoint[] {
  const pts = compile(expr);
  if (pts.length < 2) return pts;
  const a = pts[0];
  const b = last(pts);
  if (a.x !== b.x || a.y !== b.y) pts.push({ x: a.x, y: a.y });
  return pts;
}
