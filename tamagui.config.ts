import { defaultConfig } from '@tamagui/config/v4';
import { createTamagui } from 'tamagui';

/**
 * Ghost Tracks theme — dark, discrete, shape-first.
 * We register brand colors as extra tokens ($ghost*) on the Tamagui v4 default.
 * The arg is cast to keep TS from unifying the several physically-duplicated
 * @tamagui/web type copies npm hoists (same version, distinct declarations).
 */
const ghostColors = {
  ghostInk: '#0B0B0F',
  ghostSurface: '#15151C',
  ghostLine: '#E8FF59', // the "white line" — neon for visibility on map
  ghostMuted: '#6B6B78',
  ghostText: '#F4F4F6',
};

const tokens = {
  ...defaultConfig.tokens,
  color: { ...(defaultConfig.tokens as any).color, ...ghostColors },
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const config: any = createTamagui({ ...defaultConfig, tokens } as any);

export default config;
