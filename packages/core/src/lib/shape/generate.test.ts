import { describe, it, expect } from 'vitest';
import {
  generateCandidate,
  generateForSport,
  makeRng,
  type ScoredCandidate,
} from './generate';
import { SPORT_PROFILES, sportFitScore } from '../../models/shape';
import { compile } from './compile';
import { scoreShape } from './eval';

describe('makeRng', () => {
  it('is deterministic for a seed', () => {
    const a = makeRng(42);
    const b = makeRng(42);
    const seqA = [a(), a(), a()];
    const seqB = [b(), b(), b()];
    expect(seqA).toEqual(seqB);
  });

  it('stays in [0, 1)', () => {
    const r = makeRng(7);
    for (let i = 0; i < 100; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('generateCandidate', () => {
  it('produces loop-family exprs for loop-preferring sports', () => {
    // Seeded so the first roll lands in the loop branch (< 0.7).
    const r = makeRng(1);
    const expr = generateCandidate(r, true);
    expect(['loop', 'repeat', 'compose']).toContain(expr.kind);
  });

  it('produces open-geometry exprs for point-to-point sports', () => {
    const r = makeRng(1);
    const expr = generateCandidate(r, false);
    expect(['arc', 'line', 'compose']).toContain(expr.kind);
  });

  it('every candidate compiles to a non-empty point list', () => {
    const r = makeRng(99);
    for (let i = 0; i < 20; i++) {
      const expr = generateCandidate(r, i % 2 === 0);
      expect(compile(expr).length).toBeGreaterThan(0);
    }
  });
});

describe('generateForSport', () => {
  it('returns exactly `count` candidates, ranked descending', () => {
    const out = generateForSport('running', 3, 5);
    expect(out).toHaveLength(3);
    for (let i = 1; i < out.length; i++) {
      expect(out[i - 1].score).toBeGreaterThanOrEqual(out[i].score);
    }
  });

  it('running candidates are loop-biased (high sport fit)', () => {
    const out = generateForSport('running', 3, 5);
    const avgFit = out.reduce((s, c) => s + c.sportFit, 0) / out.length;
    // Loop-biased sport + loop-biased generator → most candidates fit well.
    expect(avgFit).toBeGreaterThan(0.6);
  });

  it('hiking candidates are open-biased (high sport fit)', () => {
    const out = generateForSport('hiking', 3, 5);
    const avgFit = out.reduce((s, c) => s + c.sportFit, 0) / out.length;
    expect(avgFit).toBeGreaterThan(0.6);
  });

  it('blended score equals 0.5*quality + 0.5*sportFit', () => {
    const out = generateForSport('cycling', 2, 11);
    for (const c of out) {
      const expected = 0.5 * c.shape.quality + 0.5 * c.sportFit;
      expect(c.score).toBeCloseTo(expected, 10);
    }
  });

  it('sportFit matches the model for the candidate expr', () => {
    const out = generateForSport('trail', 2, 11);
    for (const c of out) {
      expect(c.sportFit).toBeCloseTo(sportFitScore(c.expr, SPORT_PROFILES.trail), 10);
    }
  });

  it('shape score matches scoreShape(compile(expr))', () => {
    const out = generateForSport('walking', 2, 11);
    for (const c of out) {
      expect(c.shape).toEqual(scoreShape(compile(c.expr)));
    }
  });

  it('is deterministic for a sport+seed', () => {
    const a = generateForSport('running', 3, 5);
    const b = generateForSport('running', 3, 5);
    expect(a.map((c) => c.score)).toEqual(b.map((c) => c.score));
  });

  it('every candidate is a well-formed ScoredCandidate', () => {
    const out: ScoredCandidate[] = generateForSport('running', 3, 5);
    for (const c of out) {
      expect(c.expr).toBeTruthy();
      expect(c.score).toBeGreaterThanOrEqual(0);
      expect(c.score).toBeLessThanOrEqual(1.0001);
      expect(c.label).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/);
    }
  });
});
