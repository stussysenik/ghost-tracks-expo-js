'use client';

import { useEffect, useRef } from 'react';
import type { Map as MapLibreMap } from 'maplibre-gl';

const CENTER: [number, number] = [14.42, 50.085];

/** Web map is platform-owned; the route shape itself comes from @ghost/core. */
export function MapCanvas() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: MapLibreMap | undefined;
    let cancelled = false;

    const init = async () => {
      const { Map: Lib } = await import('maplibre-gl');
      if (cancelled || !host.current) return;
      map = new Lib({
        container: host.current,
        style: 'https://demotiles.maplibre.org/style.json',
        center: CENTER,
        zoom: 12,
      });
    };
    void init();

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, []);

  return <section ref={host} className="h-80 w-full" aria-label="Route map" />;
}
