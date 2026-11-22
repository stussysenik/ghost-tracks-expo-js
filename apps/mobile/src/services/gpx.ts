import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import type { GhostRoute } from '@ghost/core/models';
import { safeFileName, toGpx } from './gpxSerialize';

export { toGpx } from './gpxSerialize';

/** Write the GPX to a temp file and open the native share sheet. */
export async function exportGpx(route: GhostRoute): Promise<void> {
  const file = new File(Paths.cache, `${safeFileName(route.idea.name)}.gpx`);
  if (file.exists) file.delete();
  file.create();
  file.write(toGpx(route));
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'application/gpx+xml',
      dialogTitle: 'Export GPX',
      UTI: 'com.topografix.gpx',
    });
  }
}
