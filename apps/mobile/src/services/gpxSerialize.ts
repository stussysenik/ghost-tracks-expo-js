import type { GhostRoute } from '@ghost/core/models';

/** Serialize a route to a GPX 1.1 document with a single track. Pure (no I/O). */
export function toGpx(route: GhostRoute): string {
  const name = escapeXml(route.idea.name);
  const trkpts = route.coordinates
    .map(([lng, lat]) => `      <trkpt lat="${lat}" lon="${lng}"></trkpt>`)
    .join('\n');
  // Distance is embedded as metadata only; the app never renders it.
  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Ghost Tracks" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>${name}</name>
    <desc>Ghost Tracks route — distance ${Math.round(route.distanceMeters)} m</desc>
  </metadata>
  <trk>
    <name>${name}</name>
    <trkseg>
${trkpts}
    </trkseg>
  </trk>
</gpx>
`;
}

export function safeFileName(name: string): string {
  return name.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'route';
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
