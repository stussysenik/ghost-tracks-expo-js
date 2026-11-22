# nuxt-ghost-tracks (origin)

- Origin: https://github.com/stussysenik/nuxt-ghost-tracks
- Local: `~/Desktop/nuxt-ghost-tracks` · `main` · clean · last commit 2026-08-20
- Was: Nuxt 3.14 / Vue 3.5, MapLibre GL 4, openapi-fetch; Python FastAPI backend.

## What it proved
- The richest engine: `backend/app/engine/` — graph, routing, placement, scoring,
  search, `variants/v1_template.py`.
- Raster capture + image CV in `drawing/`, GPX/GeoJSON in `export/`, async jobs
  and store in `jobs/`.
- Eval dataset tiers 0–3 in `eval/dataset/`, plus `openapi.json` and SQL schema.
- MapLibre GL on the web — the choice carried into `apps/web/app/map.tsx`.

## Disposition
- Engine algorithms are reference for later ports into `packages/core`.
- The Nuxt frontend is superseded by Next.js in `apps/web`.
