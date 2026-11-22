import { defaultConfig } from '@tamagui/config/v4';
import { createTamagui } from 'tamagui';
import { tokens as brand } from './tokens';

/** Themes remap the same canonical token names — components never see a literal. */
const ghostDark = {
  ...brand.color,
  ghostDanger: '#FF6B6B',
};

const ghostLight = {
  ghostInk: brand.color.ghostText,
  ghostSurface: '#FFFFFF',
  ghostLine: brand.color.ghostLine,
  ghostMuted: brand.color.ghostMuted,
  ghostText: brand.color.ghostInk,
  ghostDanger: '#D12B3A',
};

const tokens = {
  ...defaultConfig.tokens,
  color: { ...(defaultConfig.tokens as any).color, ...ghostDark },
};

const themes = {
  ...(defaultConfig as any).themes,
  'ghost-light': ghostLight,
  'ghost-dark': ghostDark,
};

// The cast keeps TS from unifying the physically-duplicated @tamagui/web declarations.
export const config: any = createTamagui({ ...defaultConfig, tokens, themes } as any);
export default config;
