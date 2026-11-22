import { unoColors } from '@ghost/ui/uno-theme';
import { defineConfig, presetUno } from 'unocss';

export default defineConfig({
  presets: [presetUno()],
  theme: { colors: unoColors },
});
