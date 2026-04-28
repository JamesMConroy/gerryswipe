# GerrySwipe — Technical Spec

## Stack

| Layer | Choice | Rationale |
|---|---|---|
| Backend | Go (standard library) | James's favorite language; std lib is sufficient for a two-endpoint API serving static JSON |
| Frontend framework | React + Vite | Client-side only app, no SSR needed; Vite's dev server is fast and setup is minimal |
| Map rendering | MapLibre GL JS via react-map-gl | Open-source Mapbox GL fork, no API key required, WebGL rendering for crisp district polygons |
| Styling | Plain CSS (CSS modules) | No design system needed; functional-first aesthetic suits the project |
| Data pipeline | Python script (one-time) | Fastest for data wrangling; Go could do it but Python's requests/json ecosystem is faster here |

**Documentation links:**
- [Go standard library — net/http](https://pkg.go.dev/net/http)
- [React docs](https://react.dev/)
- [Vite docs](https://vitejs.dev/guide/)
- [MapLibre GL JS docs](https://maplibre.org/maplibre-gl-js/docs/)
- [react-map-gl docs](https://visgl.github.io/react-map-gl/docs/)

---

## Runtime & Deployment

- **Development:** Local only. Go server on `localhost:8080`, Vite dev server on `localhost:5173` with proxy to Go.
- **Production target:** Fly.io. Single Docker container serving both the Go API and the built React static files. Go server handles `/api/*` routes and serves the React build from `/`.
- **Environment requirements:**
  - Go 1.22+
  - Node 20+
  - No external API keys required at runtime (data is pre-built into `districts.json`)
  - Python 3.11+ for the one-time data pipeline script only

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
│                                                             │
│  ┌────────────┐   ┌─────────────┐   ┌──────────────────┐  │
│  │  Sidebar   │   │DistrictCard │   │   StatsPanel     │  │
│  │ (wrong/L)  │   │  + MapView  │   │  (slide-in)      │  │
│  │ (right/R)  │   │             │   │                  │  │
│  └────────────┘   └─────────────┘   └──────────────────┘  │
│                          │                    │             │
│                     session.ts           GET /api/district/:id
└─────────────────────────────────────────────────────────────┘
                           │
              ┌────────────▼───────────┐
              │     Go HTTP Server     │
              │      :8080             │
              │                        │
              │  GET /api/session      │
              │  GET /api/district/:id │
              │  GET /*  (static)      │
              └────────────┬───────────┘
                           │
              ┌────────────▼───────────┐
              │    districts.json      │
              │  (loaded at startup,   │
              │   held in memory)      │
              └────────────────────────┘
```

**Session data flow:**

```
1. Browser loads /
2. Game.tsx mounts → GET /api/session
3. Go shuffles in-memory districts[], picks 10
   → returns [{id, state, number, geojson, is_gerrymandered}]
4. All 10 districts cached client-side in session.ts
5. DistrictCard renders district[0] via MapView (MapLibre + GeoJSON polygon)
6. Player clicks "Gerrymandered" or "Not Gerrymandered"
7. session.ts records answer, derives correct/incorrect
8. Card flashes red/green → district moves to sidebar (wrong=left, correct=right)
9. Next card renders immediately (no network call — all 10 loaded upfront)
10. Player clicks sidebar item → GET /api/district/:id → StatsPanel opens
11. After card 10 → EndScreen renders (score + Wordle share string)
```

---

## Backend

Implements: `prd.md > Game Session` (session endpoint), `pmd.md > District Stats Panel` (district endpoint).

### cmd/server/main.go

Entry point. Responsibilities:
- Load `data/districts.json` into memory at startup (fail fast if missing or malformed)
- Register routes
- Start HTTP server on configurable port (default `8080`, env var `PORT` for Fly.io)

Routes:
```
GET /api/session        → handler in internal/districts/store.go
GET /api/district/:id   → handler in internal/districts/store.go
GET /*                  → serve static files from frontend/dist/
```

CORS: allow `localhost:5173` in development. In production, same origin — no CORS needed.

### internal/districts/types.go

```go
type District struct {
    ID              string          `json:"id"`         // e.g. "CA-33"
    State           string          `json:"state"`
    Number          int             `json:"number"`
    GeoJSON         json.RawMessage `json:"geojson"`    // full-resolution Feature geometry
    IsGerrymandered bool            `json:"is_gerrymandered"` // bias_score > 10
    BiasScore       float64         `json:"bias_score"`
    Demographics    Demographics    `json:"demographics"`
    VotingRecord    VotingRecord    `json:"voting_record"`
    YearDrawn       int             `json:"year_drawn"`
    WikipediaURL    string          `json:"wikipedia_url"` // empty string if none
}

type Demographics struct {
    RacialComposition map[string]float64 `json:"racial_composition"` // e.g. {"white": 0.62, "black": 0.18}
    PartyRegistration map[string]float64 `json:"party_registration"` // {"D": 0.51, "R": 0.34, "I": 0.15}
    Population        int                `json:"population"`
}

type VotingRecord struct {
    PresidentialResults []ElectionResult `json:"presidential_results"` // last ~4 cycles
    CurrentIncumbent    string           `json:"current_incumbent"`
    IncumbentParty      string           `json:"incumbent_party"`
}

type ElectionResult struct {
    Year       int     `json:"year"`
    Democratic float64 `json:"democratic"`
    Republican float64 `json:"republican"`
}
```

### internal/districts/store.go

```go
type Store struct {
    districts []District
    byID      map[string]*District
}

func Load(path string) (*Store, error)          // reads districts.json, builds index
func (s *Store) RandomSession() []District      // returns 10 shuffled districts (display fields only)
func (s *Store) GetByID(id string) *District    // returns full district record
```

`RandomSession()` returns a stripped-down version of District (ID, State, Number, GeoJSON, IsGerrymandered) — no demographics or voting record in the session payload. Full data fetched on demand when the stats panel opens.

### API Endpoints

**GET /api/session**

Response:
```json
{
  "districts": [
    {
      "id": "CA-33",
      "state": "California",
      "number": 33,
      "geojson": { "type": "Feature", "geometry": { ... } },
      "is_gerrymandered": true
    },
    ...
  ]
}
```

**GET /api/district/:id**

Response: full `District` struct as JSON. Returns 404 if ID not found.

---

## Data Pipeline

Implements the pre-build step that produces `data/districts.json`. Run once before first launch (or when updating the dataset).

### data/build/fetch.py

One-time script. Steps:

1. **Fetch district GeoJSON boundaries**
   - Source: [unitedstates/districts](https://github.com/unitedstates/districts) or Census TIGER/Line 119th Congress
   - Output: one GeoJSON Feature per district

2. **Fetch PlanScore bias scores**
   - Source: [PlanScore API](https://github.com/PlanScore/PlanScore/blob/main/API.md) or model data at `planscore.org/models/data/2021D/`
   - Map each district to its partisan bias score
   - Apply threshold: `bias_score > 10` → `is_gerrymandered: true`

3. **Fetch demographic data**
   - Source: Census API or Redistricting Data Hub
   - Racial composition, party registration, population per district

4. **Fetch voting record**
   - Source: MIT Election Data + Science Lab or equivalent
   - Presidential results for ~4 most recent cycles per district
   - Current incumbent: GovTrack or Congress.gov API

5. **Merge and write**
   - Join all sources on district ID
   - Write to `data/districts.json`
   - Log any districts missing scores (manual review)

**Note:** PlanScore data availability is the primary unknown. If bulk score download isn't available, fallback is to scrape the model data page or use the Princeton Gerrymandering Project grades as a secondary source. Resolve this first during `/build`.

---

## Frontend

### App.tsx — Layout & Routing

```
/ (Game)
  └── split layout (desktop)
        ├── <Sidebar side="wrong" />    (left — incorrect guesses, red)
        ├── <DistrictCard /> or <EndScreen />
        └── <Sidebar side="correct" /> (right — correct guesses, green)

/about (About)
```

Router: React Router v6 (or TanStack Router — either works, React Router is simpler).

Desktop layout: CSS grid, three columns. Sidebars fixed width (~200px), center column fills remaining space. On narrow viewports, sidebars collapse — mobile UX is v2.

Implements: `prd.md > Game Session` (layout, sidebar placement).

### pages/Game.tsx

Orchestrates the session. Responsibilities:
- On mount: call `api.ts → GET /api/session`, store results in `session.ts`
- Track current card index
- Render `<DistrictCard>` for active district
- On answer: update session state, trigger red/green flash, advance index
- After index 10: render `<EndScreen>`
- Pass judged districts to both `<Sidebar>` instances

Implements: `prd.md > Game Session`.

### components/DistrictCard.tsx

Props: `district: SessionDistrict`, `onAnswer: (isGerrymandered: boolean) => void`

Renders:
- `<MapView>` with the district GeoJSON
- State name + district number
- Two buttons: "Gerrymandered" / "Not Gerrymandered"
- After answer: overlays red (incorrect) or green (correct) flash before advancing

Implements: `prd.md > Game Session` — instant feedback acceptance criterion.

### components/MapView.tsx

Wraps MapLibre GL JS via react-map-gl.

Props: `geojson: GeoJSON.Feature`

Behavior:
- Renders a base map (neutral tile layer — no political boundaries other than the district)
- Overlays the district polygon as a filled layer (semi-transparent fill + solid outline)
- Auto-fits map bounds to the district geometry on render (so every district fills the card)
- No zoom/pan controls — the map is a display, not an interactive explorer

Tile layer: [OpenFreeMap](https://openfreemap.org/) or [Stadia Maps](https://stadiamaps.com/) free tier — both work without an API key for reasonable traffic.

Implements: `prd.md > Game Session` — "rendered map of the district" acceptance criterion.

### components/Sidebar.tsx

Props: `side: "wrong" | "correct"`, `districts: JudgedDistrict[]`, `onSelect: (id: string) => void`

Renders a vertical list of judged districts. Each item: state name + district number, colored red or green. Clicking opens the stats panel.

Implements: `prd.md > Game Session` — persistent sidebar acceptance criteria.

### components/StatsPanel.tsx

Props: `districtId: string | null`, `onClose: () => void`

Behavior:
- When `districtId` is non-null: fetch `GET /api/district/:id`, render slide-in panel
- Panel slides in from the side (CSS transform transition)
- Active card remains visible behind panel (panel overlays, doesn't replace)
- Dismiss button closes panel, returns `districtId` to null

Displays (from `prd.md > District Stats Panel`):
- PlanScore bias score + gerrymandered verdict
- Demographic breakdown: racial composition, party registration, population
- Voting record: R/D/Ind %, incumbent + party, last ~4 presidential results
- Year drawn
- Wikipedia link (if `wikipedia_url` non-empty)

### components/EndScreen.tsx

Props: `score: number`, `answers: Answer[]`, `onRestart: () => void`

Renders:
- "X/10" score
- Wordle-format share string: `"GerrySwipe 🟥🟩🟩🟥🟩🟩🟥🟩🟩🟩"`
- Share button: copies string to clipboard (`navigator.clipboard.writeText`)
- "Play again" button: calls `onRestart`, which re-fetches `/api/session`

Implements: `prd.md > End Screen`.

### pages/About.tsx

Static page. Content:
- What PlanScore's partisan bias score measures
- The threshold: bias score > 10 = gerrymandered
- Links to [PlanScore](https://planscore.org) and [Princeton Gerrymandering Project](https://gerrymander.princeton.edu/)
- Navigation back to the game

Implements: `prd.md > About Page`.

### lib/session.ts

Client-side game state. Shape:

```typescript
interface SessionState {
  districts: SessionDistrict[]    // the 10 districts for this session
  currentIndex: number            // 0–9
  answers: Answer[]               // grows as player judges
  activePanelId: string | null    // which district's stats panel is open
}

interface Answer {
  districtId: string
  playerGuess: boolean            // true = "is gerrymandered"
  correct: boolean
}
```

No persistence — lives in React state. Closing the browser discards it. By design.

### lib/api.ts

```typescript
async function fetchSession(): Promise<SessionDistrict[]>
async function fetchDistrict(id: string): Promise<District>
```

Both functions wrap `fetch()`, throw on non-2xx, return typed responses.

In development, Vite proxies `/api/*` to `localhost:8080`.

### lib/share.ts

```typescript
function buildShareString(answers: Answer[]): string
// Returns: "GerrySwipe X/10\n🟥🟩🟩🟥🟩🟩🟥🟩🟩🟩"
// 🟩 = correct, 🟥 = incorrect, in answer order
```

---

## Data Model

### districts.json — District Record

Each record in the array:

| Field | Type | Source | Notes |
|---|---|---|---|
| `id` | string | derived | `{STATE_ABBR}-{NUMBER}` e.g. `"CA-33"` |
| `state` | string | GeoJSON | Full state name |
| `number` | int | GeoJSON | District number |
| `geojson` | object | Census TIGER / unitedstates/districts | Full-resolution GeoJSON Feature |
| `is_gerrymandered` | bool | PlanScore | `bias_score > 10` |
| `bias_score` | float | PlanScore | Partisan bias score |
| `demographics.racial_composition` | map | Census API | Fraction per group |
| `demographics.party_registration` | map | Redistricting Data Hub | Fraction D/R/I |
| `demographics.population` | int | Census API | Total population |
| `voting_record.presidential_results` | array | MIT Election Lab | Last ~4 cycles |
| `voting_record.current_incumbent` | string | Congress.gov / GovTrack | Name |
| `voting_record.incumbent_party` | string | Congress.gov / GovTrack | "D" / "R" / "I" |
| `year_drawn` | int | PlanScore / Princeton | Year current map was enacted |
| `wikipedia_url` | string | derived | `https://en.wikipedia.org/wiki/...` pattern — empty if unavailable |

---

## File Structure

```
gerryswipe/
├── cmd/
│   └── server/
│       └── main.go                  # HTTP server entry point, route registration
├── internal/
│   └── districts/
│       ├── store.go                 # In-memory store, Load(), RandomSession(), GetByID()
│       └── types.go                 # District, Demographics, VotingRecord structs
├── data/
│   ├── districts.json               # Pre-built dataset — DO NOT EDIT BY HAND
│   └── build/
│       ├── fetch.py                 # One-time data pipeline script
│       └── requirements.txt         # Python deps (requests, etc.)
├── frontend/
│   ├── index.html
│   ├── vite.config.ts               # Proxy /api/* to localhost:8080 in dev
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── main.tsx                 # React entry point
│       ├── App.tsx                  # Router + split layout
│       ├── types.ts                 # SessionDistrict, District, Answer, SessionState
│       ├── components/
│       │   ├── DistrictCard.tsx     # Active card: map + buttons + feedback flash
│       │   ├── MapView.tsx          # MapLibre GL wrapper, auto-fits to district bounds
│       │   ├── Sidebar.tsx          # Judged district list (side prop: wrong | correct)
│       │   ├── StatsPanel.tsx       # Slide-in stats panel, fetches on open
│       │   └── EndScreen.tsx        # X/10 score + Wordle share + restart
│       ├── pages/
│       │   ├── Game.tsx             # Session orchestration, layout composition
│       │   └── About.tsx            # Methodology static page
│       └── lib/
│           ├── api.ts               # fetch wrappers for /api/session and /api/district/:id
│           ├── session.ts           # Game state shape and logic
│           └── share.ts             # Wordle share string builder
├── Dockerfile                       # Multi-stage: build frontend → build Go → serve both
├── fly.toml                         # Fly.io config (PORT env var, health check)
├── .gitignore
├── go.mod
├── docs/
│   ├── learner-profile.md
│   ├── scope.md
│   ├── prd.md
│   └── spec.md
└── process-notes.md
```

---

## Key Technical Decisions

**1. All 10 districts loaded upfront at session start**
The `/api/session` response includes GeoJSON for all 10 districts, not just the first. This means no per-card network call — the game feels instant. Tradeoff: larger initial payload (~1–2MB of GeoJSON). Acceptable given the app is local-first and the UX benefit is significant.

**2. Full-resolution GeoJSON in the dataset**
No pre-simplification during the data pipeline. If performance becomes an issue with MapLibre rendering, simplification can be applied later (either at build time with Turf.js/Shapely, or client-side). Easier to go simpler later than to recover lost detail.

**3. Stateless sessions — no persistence**
Session lives entirely in React state. Closing the browser discards it. No localStorage, no server sessions, no database. Matches the PRD intent ("by design") and eliminates a class of complexity entirely.

**4. Split sidebar (wrong=left, correct=right) on desktop; mobile is v2**
Clean UX signal without requiring color alone to distinguish. Mobile layout deferred entirely — the v1 build targets desktop only.

---

## Dependencies & External Services

| Dependency | Purpose | Notes |
|---|---|---|
| [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/) | Map rendering | v5.x, no API key, WebGL |
| [react-map-gl](https://visgl.github.io/react-map-gl/) | React bindings for MapLibre | Check compatibility with MapLibre v5 |
| [React Router v6](https://reactrouter.com/en/main) | Client-side routing | `/` and `/about` only |
| [Vite](https://vitejs.dev/) | Frontend build + dev server | Proxy config for Go API |
| **Data sources (pipeline only)** | | |
| [unitedstates/districts](https://github.com/unitedstates/districts) | District GeoJSON boundaries | Free, no key |
| [PlanScore](https://planscore.org/) / [API.md](https://github.com/PlanScore/PlanScore/blob/main/API.md) | Partisan bias scores | Availability TBD — verify first |
| [Princeton Gerrymandering Project](https://gerrymander.princeton.edu/) | Secondary score signal if PlanScore bulk isn't available | |
| [Census API](https://www.census.gov/data/developers/data-sets.html) | Demographics (racial composition, population) | Free, API key required for pipeline script only |
| [MIT Election Data and Science Lab](https://electionlab.mit.edu/data) | Presidential voting results by district | Free download |
| [Congress.gov API](https://api.congress.gov/) | Current incumbent data | Free, API key required |
| **Hosting** | | |
| [Fly.io](https://fly.io/) | Production deployment | Free tier likely sufficient; single container |

---

## Open Issues

1. **PlanScore bulk data availability** — The make-or-break dependency. The API is documented but the primary use case is uploading new plans. Verify at build start whether historical scores for all 435 districts are downloadable in bulk, or whether this requires per-district API calls or scraping. If neither works, fall back to Princeton Gerrymandering Project letter grades (A–F) and define the gerrymandered threshold against those.

2. **react-map-gl + MapLibre v5 compatibility** — react-map-gl has historically lagged behind MapLibre releases. Check the [react-map-gl changelog](https://visgl.github.io/react-map-gl/docs/whats-new) for v5 support before starting the frontend build. Fallback: use MapLibre GL JS directly without react-map-gl wrappers.

3. **Wikipedia URL pattern** — The spec assumes Wikipedia URLs can be derived from a standard pattern (e.g., `https://en.wikipedia.org/wiki/California%27s_33rd_congressional_district`). Verify this pattern holds for most districts and handle mismatches gracefully (empty string, no link rendered).

4. **District randomization** — Currently pure random from all ~435 districts. No weighting for geographic variety or gerrymandered/not balance. Fine for v1, but worth noting: a player could get 10 clearly-not-gerrymandered districts in a row. Document this as known behavior.

5. **Fly.io container size** — districts.json with full-resolution GeoJSON for 435 districts could be large (potentially 50–100MB). Verify this is within Fly.io free tier limits and that startup time (loading into memory) is acceptable.
