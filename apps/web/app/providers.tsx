'use client';

import config from '@ghost/ui/config';
import type { ReactNode } from 'react';
import { TamaguiProvider, Theme } from 'tamagui';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <TamaguiProvider config={config} defaultTheme="ghost-light">
      <Theme name="ghost-light">{children}</Theme>
    </TamaguiProvider>
  );
}
