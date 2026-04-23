# Locations Web POC

A web POC mirroring the mobile Locations experience.

## What's in here

- **Next.js 15 / App Router / TypeScript / Tailwind**
- **MapLibre GL** + `react-map-gl` for map rendering and clustering (no token required; tiles from CartoCDN Positron style)
- **TanStack Query** for the three data hooks
- **Mock data layer** with the same architecture as the mobile POC:
  - 4 region profiles (`uk`, `us`, `europe`, `world`) with weighted city centres
  - Tunable total point count (default 10 000)
  - Deterministic seeded PRNG so runs are reproducible

## Three data endpoints

| Route | Purpose |
|-------|---------|
| `GET /api/locations/geojson` | Slim GeoJSON `FeatureCollection` — every point in the dataset. Fed straight into MapLibre's native clustering source. |
| `GET /api/locations?offset=&limit=&search=` | Paginated list used by the left sidebar; fat items with name / type / city / country. |
| `GET /api/locations/:id` | Full detail for a single location (address, email, phone, website, about, headcount). Fetched on row / pin click. |

All three are served by Next.js Route Handlers. The mock generator is a single in-process singleton cached per `(region, count)`.

## Tuning the scenario

Edit `src/lib/mock/config.ts`:

```ts
export const MOCK_LOCATIONS_COUNT = 10_000;       // 1_000 | 10_000 | 50_000 | 100_000
export const MOCK_LOCATIONS_REGION: MockLocationsRegion = 'uk';  // 'uk' | 'us' | 'europe' | 'world'
```

## Running

```bash
npm install
npm run dev
# open http://localhost:3000
```

## Layout

```
┌────────────┬────────────────────────────┐
│ Search     │                            │
│ ─────────  │                            │
│ List /     │          MapLibre          │
│ Detail     │         (clustered)        │
│ (paginated)│                            │
│            │                            │
└────────────┴────────────────────────────┘
```

- Clicking a list row flies the map to the pin.
- Clicking a pin loads the detail panel (which replaces the list).
- Clicking a cluster zooms in.

## Project structure

```
src/
├── app/
│   ├── api/locations/
│   │   ├── route.ts              # GET /api/locations
│   │   ├── geojson/route.ts      # GET /api/locations/geojson
│   │   └── [id]/route.ts         # GET /api/locations/:id
│   ├── layout.tsx
│   ├── page.tsx                  # Main screen (sidebar + map)
│   └── globals.css
├── components/
│   ├── LocationsMap.tsx
│   ├── LocationsList.tsx
│   ├── LocationDetailPanel.tsx
│   └── SearchBar.tsx
├── hooks/
│   ├── useLocationsGeoJSON.ts
│   ├── useLocations.ts
│   └── useLocationDetail.ts
├── lib/
│   ├── mock/
│   │   ├── config.ts             # The POC knobs and region profiles
│   │   └── generator.ts          # Seeded PRNG, entry cache, projections
│   └── types.ts
└── providers/
    └── QueryProvider.tsx
```
