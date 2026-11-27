# Ghost Tracks (Mobile & Web)

Expo and Next monorepo that snaps drawn shapes onto real streets and exports GPX.

**Reviewed 2026-11-27** · 2026-06-21 → 2026-11-23 · 32 commits

- **What it is** — Turborepo with an Expo app, a Next web app, pure domain core, Hono API, Drizzle DB, and shared tokens
- **Focus** — Turn a described or drawn figure into a runnable route using open map data and no API keys
- **Learning outcome** — Follow one typed wire contract from shape generation through grading to a file on two clients
- **Innovation** — On-device shape grading plus OSRM foot/bike profiles matched to the sport keep the summon loop keyless and offline-tolerant
- **Build** — 155 days, 32 commits

## Screenshots / evidence

![Summoning a route in Berlin](docs/img/berlin-summon.png)

![Ghost line fitted to real streets](docs/img/berlin-ghost-line.png)

## Run

```bash
npm install
npx expo start
npx expo prebuild
npm run ios
npm run android
./verify.sh
```

## Details

After `npm install`, `@tamagui/web` must resolve to exactly one copy and `babel-preset-expo` / `react-native-worklets` must sit at the root; earlier repos are catalogued in `docs/legacy/`
