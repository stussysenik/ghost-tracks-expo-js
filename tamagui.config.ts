import { defaultConfig } from '@tamagui/config/v4';
import { createTamagui } from 'tamagui';

/**
 * Ghost Tracks theme — dark, discrete, shape-first.
 * We extend the Tamagui v4 default config with brand tokens only;
 * components stay neutral so the map + ghost line are the focus.
 */
export const config = createTamagui({
  ...defaultConfig,
  tokens: {
    ...defaultConfig.tokens,
    color: {
      ...defaultConfig.tokens.color,
      ghostInk: '#0B0B0F',
      ghostSurface: '#15151C',
      ghostLine: '#E8FF59', // the "white line" — neon for visibility on map
      ghostMuted: '#6B6B78',
      ghostText: '#F4F4F6',
    },
  },
});

export type AppConfig = typeof config;

declare module 'tamagui' {
  interface TamaguiCustomConfig extends AppConfig {}
}

export default config;
