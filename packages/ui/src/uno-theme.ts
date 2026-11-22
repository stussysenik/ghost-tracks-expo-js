import { tokens } from './tokens';

/** Uno CSS resolves the same canonical colours as Tamagui — one source of truth. */
export const unoColors: Record<string, string> = { ...tokens.color };

export const unoTheme: Record<string, string> = Object.fromEntries(
  Object.entries(tokens.color).map(([name, value]) => [`--color-${name}`, value]),
);
