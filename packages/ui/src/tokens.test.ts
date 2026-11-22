import { describe, expect, it } from 'vitest';
import { tokens } from './tokens';
import { unoTheme } from './uno-theme';

describe('one token source', () => {
  it('derives every brand colour into the Uno theme', () => {
    for (const [name, value] of Object.entries(tokens.color)) {
      expect(unoTheme[`--color-${name}`]).toBe(value);
    }
  });

  it('keeps the closed set at five brand colours', () => {
    expect(Object.keys(tokens.color)).toEqual([
      'ghostInk',
      'ghostSurface',
      'ghostLine',
      'ghostMuted',
      'ghostText',
    ]);
  });
});
