import { describe, it, expect } from 'vitest';
import { compile, compileClosed } from './compile';
import type { ShapeExpr } from '../../models/shape';
import { isClosed, pathLength } from './eval';

/** A clean circular loop. */
const loop: ShapeExpr = { kind: 'loop', radius: 0.3, eccentricity: 0, points: 32 };

/** Vertical span of a point list. */
function vspan(ps: { y: number }[]): number {
  return Math.max(...ps.map((p) => p.y)) - Math.min(...ps.map((p) => p.y));
}

describe('compile', () => {
  it('loop: produces the requested count, centered, roughly closed', () => {
    const pts = compile(loop);
    expect(pts.length).toBe(32);
    // centered near 0.5,0.5
    const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
    const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
    expect(cx).toBeCloseTo(0.5, 1);
    expect(cy).toBeCloseTo(0.5, 1);
    // a loop's start ≠ end until closed
    expect(isClosed(pts)).toBe(false);
  });

  it('compileClosed closes a loop', () => {
    const pts = compileClosed(loop);
    expect(pts.length).toBe(33);
    expect(isClosed(pts)).toBe(true);
  });

  it('freeform: points pass through unchanged', () => {
    const expr: ShapeExpr = { kind: 'freeform', points: [{ x: 0.1, y: 0.2 }, { x: 0.8, y: 0.9 }] };
    expect(compile(expr)).toEqual([{ x: 0.1, y: 0.2 }, { x: 0.8, y: 0.9 }]);
  });

  it('transform.rotate spins a loop', () => {
    const rotated: ShapeExpr = { kind: 'transform', child: loop, rotate: Math.PI / 2 };
    const a = compile(loop);
    const b = compile(rotated);
    expect(b.length).toBe(a.length);
    // first point moved: (0.8, 0.5) rotated 90° -> (0.5, 0.8)
    expect(b[0].x).toBeCloseTo(0.5, 1);
    expect(b[0].y).toBeCloseTo(0.8, 1);
  });

  it('repeat: rotates a child N times', () => {
    const expr: ShapeExpr = { kind: 'repeat', child: loop, times: 3, rotateBy: (Math.PI * 2) / 3 };
    const pts = compile(expr);
    // 3 copies of a 32-pt loop, shared vertices collapsed
    expect(pts.length).toBeLessThanOrEqual(96);
    expect(pts.length).toBeGreaterThan(32);
  });

  it('compose: concatenates parts', () => {
    const expr: ShapeExpr = { kind: 'compose', parts: [loop, loop] };
    const pts = compile(expr);
    expect(pts.length).toBeGreaterThan(32);
  });

  it('eccentricity flattens a loop into an oval', () => {
    const circle = compile(loop);
    const oval = compile({ kind: 'loop', radius: 0.3, eccentricity: 0.8, points: 32 });
    // oval vertical span < circle vertical span
    expect(vspan(oval)).toBeLessThan(vspan(circle));
  });

  it('is deterministic', () => {
    expect(compile(loop)).toEqual(compile(loop));
  });

  it('path length is positive for a loop', () => {
    expect(pathLength(compile(loop))).toBeGreaterThan(0);
  });
});
