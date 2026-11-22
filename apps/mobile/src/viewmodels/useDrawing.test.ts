import { describe, it, expect } from 'vitest';
import {
  drawReducer,
  initialDrawState,
  type DrawState,
  type DrawMeta,
} from './useDrawing';
import type { BoundingBox } from '@ghost/core/models/geo';

const BBOX: BoundingBox = [14.42, 50.08, 14.45, 50.1];
const META: DrawMeta = { name: 'Squiggle', emoji: '✏️', neighborhoodSlug: 'demo' };

function stroke(n: number): DrawState {
  let s = drawReducer(initialDrawState, { type: 'START' });
  for (let i = 0; i < n; i++) s = drawReducer(s, { type: 'ADD_POINT', point: { x: i * 10, y: i * 5 } });
  return s;
}

describe('drawReducer', () => {
  it('starts a stroke into drawing with an empty point list', () => {
    const s = drawReducer(initialDrawState, { type: 'START' });
    expect(s.status).toBe('drawing');
    expect(s.points).toHaveLength(0);
    expect(s.route).toBeNull();
  });

  it('appends points while drawing', () => {
    const s = stroke(5);
    expect(s.status).toBe('drawing');
    expect(s.points).toHaveLength(5);
    expect(s.points[4]).toEqual({ x: 40, y: 20 });
  });

  it('commits a finished stroke into a route fitted to the bbox', () => {
    const s = drawReducer(stroke(20), { type: 'COMMIT', bbox: BBOX, meta: META });
    expect(s.status).toBe('committed');
    expect(s.route).not.toBeNull();
    expect(s.route!.coordinates).toHaveLength(20);
    expect(s.route!.idea.name).toBe('Squiggle');
  });

  it('UNDO drops the last point', () => {
    const s = drawReducer(stroke(5), { type: 'UNDO' });
    expect(s.points).toHaveLength(4);
  });

  it('RESET clears back to ready', () => {
    const s = drawReducer(drawReducer(stroke(10), { type: 'COMMIT', bbox: BBOX, meta: META }), {
      type: 'RESET',
    });
    expect(s).toEqual(initialDrawState);
  });
});
