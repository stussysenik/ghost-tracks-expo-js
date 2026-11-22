import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'Ghost Tracks',
  description: 'Discover hidden shapes in city streets',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
