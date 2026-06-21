import { ConvexReactClient } from 'convex/react';

const url = process.env.EXPO_PUBLIC_CONVEX_URL;

if (!url) {
  // Surfaced loudly at startup so misconfiguration is obvious in dev.
  console.warn(
    '[ghost-tracks] EXPO_PUBLIC_CONVEX_URL is not set. Run `npx convex dev` and copy the URL into .env.local',
  );
}

export const convex = new ConvexReactClient(url ?? 'https://example.convex.cloud', {
  unsavedChangesWarning: false,
});
