import { defaultConfig } from '@tamagui/config/v4';
import { createTamagui } from 'tamagui';

/**
 * Ghost Tracks themes — the token seam in action. Every component paints
 * `$ghost*` tokens and never a raw hex, so a theme is just a different value
 * map for those same names. Swap the map, nothing else changes.
 *
 * `ghost-light` is the default ("light theme in general"); `ghost-dark` is the
 * original dark canvas. The neon `$ghostLine` and `$ghostMuted` read on both
 * grounds, so only ink/surface/text invert.
 *
 * The arg is cast to keep TS from unifying the several physically-duplicated
 * @tamagui/web type copies npm hoists (same version, distinct declarations).
 */
const ghostLight = {
  ghostInk: '#F4F4F6', // light canvas
  ghostSurface: '#FFFFFF', // panels
  ghostLine: '#E8FF59', // neon accent — unchanged, pops on light
  ghostMuted: '#6B6B78', // secondary text — unchanged
  ghostText: '#0B0B0F', // primary text — dark on light
  ghostDanger: '#D12B3A', // error red — readable on light
};

const ghostDark = {
  ghostInk: '#0B0B0F',
  ghostSurface: '#15151C',
  ghostLine: '#E8FF59',
  ghostMuted: '#6B6B78',
  ghostText: '#F4F4F6',
  ghostDanger: '#FF6B6B', // error red — original dark-canvas value
};

const tokens = {
  ...defaultConfig.tokens,
  color: { ...(defaultConfig.tokens as any).color, ...ghostLight },
};

const themes = {
  ...(defaultConfig as any).themes,
  'ghost-light': ghostLight,
  'ghost-dark': ghostDark,
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const config: any = createTamagui({ ...defaultConfig, tokens, themes } as any);

export default config;
