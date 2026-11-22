/**
 * Canonical token source. Tamagui and Uno CSS derive from this file.
 * The values are the closed brand set from DESIGN.md — a new token is a decision.
 */
export const tokens = {
  color: {
    ghostInk: '#0B0B0F',
    ghostSurface: '#15151C',
    ghostLine: '#E8FF59',
    ghostMuted: '#6B6B78',
    ghostText: '#F4F4F6',
  },
} as const;

export type TokenColor = keyof typeof tokens.color;
