# Process Notes

## /onboard

- **Background:** DevOps engineer, government contractor, GitLab CI/CD specialist. CS degree. Here because he wants to build beyond pipeline work.
- **Technical experience:** Intermediate-experienced. Strong in Go (favorite), bash, Python. Can handle C/Rust. Uses opencode at work, has been building a Warhammer 40k Diplomacy-style app with Claude Code for the past couple months — not a beginner with agentic coding.
- **Learning goals:** AI pathfinding and algorithm visualization. Wants the visual intuition he never got in college (Matlab was a poor medium). Very specific, interesting goal — likely shapes the project choice.
- **Creative sensibility:** Into *After Moses* (space western, post-AGI collapse). Frontier aesthetic, functional over decorative, systems under pressure.
- **Prior SDD experience:** Has done an informal version once — had Claude write a design doc and fed it to a coding agent. Understands the concept, hasn't done a structured multi-doc version.
- **Energy/engagement:** Direct, unpretentious, clear about what he wants. Not here to mess around. Move at a brisk pace.

## /scope

- **Idea evolution:** Arrived with a clear concept — Tinder-style swipe game for congressional districts. Idea was sharp from the start; conversation sharpened the details rather than pivoting the direction.
- **Pushback received:** Challenged on "what counts as gerrymandered" — he acknowledged it was a real unknown and correctly identified data availability as the make-or-break dependency. Also pushed on scope (5 features vs. 1 sharp one) — cut gotcha mode and curated sets cleanly without resistance.
- **References that resonated:** PlanScore and Princeton Gerrymandering Project both clicked immediately as data sources. "Is My District Gerrymandered" GitHub project noted as prior art to differentiate from.
- **Gotcha mode:** The minority-majority district idea was his own and genuinely clever — districts mandated by the Voting Rights Act that look "gerrymandered" but aren't. Cut from v1 but worth preserving for v2.
- **Deepening rounds:** Zero. Learner was decisive — had enough context to write the doc after mandatory questions.
- **Active shaping:** Drove the direction entirely. The core concept, the gotcha mode, the data sources to pursue, the v1 scope cut — all came from him. Passive only on frontend stack (acknowledged he didn't know, deferred to spec phase).

## /prd

- **What changed vs. scope:** Scope had the broad idea; PRD nailed the specifics. Key additions: no landing screen (straight to cards), instant red/green feedback mechanic, persistent sidebar of judged districts with slide-in stats panel, Wordle-style share format confirmed verbatim by James, bias score visible in stats panel, About page for methodology, legislature quotes cut from v1 entirely.
- **"What if" moments:** Session persistence question ("what if someone closes mid-game?") — he didn't hesitate, said start fresh. Confirmed the stateless design was intentional, not unconsidered.
- **Pushed back on / felt strongly about:** Daily challenge mode came up unprompted ("like Wordle") — he's clearly aware of that design pattern and interested in it. Deferred cleanly to v2 without pressure. Legislature quotes — immediately cut as not essential. +10 PlanScore bias threshold set decisively without hedging.
- **Scope guard:** Daily challenges flagged as v2 immediately. No resistance, no negotiation needed — he made the call himself.
- **Deepening rounds:** Zero. Same pattern as /scope — got what was needed from mandatory questions and chose to proceed. Decisive learner, doesn't want to overplan.
- **Active shaping:** Drove the key decisions: instant feedback over end-only reveal ("to get people hooked"), Wordle share format quoted nearly verbatim, +10 threshold set without prompting. Passive on: sidebar placement, map framing, share button mechanics — appropriately deferred those to /spec.

## /spec

- **Stack decisions:** Go std lib (backend), React + Vite (frontend), MapLibre GL JS via react-map-gl (maps). Mapbox GL JS rejected due to API key requirement; MapLibre chosen for WebGL rendering quality and active maintenance (v5.23.0). Plain CSS over Tailwind — no opinion from James, kept it simple.
- **Deployment:** Local for the build, Fly.io when ready to ship. Single Docker container serving both Go API and built React static files. Dockerfile and fly.toml included in spec.
- **Data pipeline:** Pre-built `districts.json` approach confirmed. Python script for one-time data assembly. PlanScore named as primary score source with Princeton Gerrymandering Project as fallback — PlanScore bulk data availability flagged as the first thing to verify at build start.
- **GeoJSON resolution:** Full-resolution chosen deliberately. James's call — easier to simplify later than recover lost detail.
- **Session design:** All 10 districts loaded upfront at session start (single network call, no per-card fetches). StatsPanel fetches full district data on demand when opened. No localStorage, no persistence — closed browser = fresh game. All by design.
- **Sidebar placement:** Split — incorrect guesses on left (red), correct guesses on right (green). Desktop only. Mobile layout explicitly deferred to v2.
- **Confidence vs. uncertainty:** James was confident on Go std lib, full-res GeoJSON, stateless sessions, and split sidebar. Deferred/neutral on: map library (no preference given, accepted recommendation), styling (no preference), data pipeline language (accepted Python suggestion).
- **Deepening rounds:** Zero. Same pattern as /scope and /prd — decisive, doesn't overplan. Got what he needed from mandatory questions and chose to generate.
- **Active shaping:** Drove the key architectural decisions where he had opinions (Go std lib, full-res GeoJSON, Fly.io target). Appropriately deferred where he had no preference (map library, styling). No pushback on any proposals.

## /checklist

- **Sequencing decisions:** Data pipeline first (James's call, unprompted — correctly identified PlanScore as the make-or-break dependency before the question was finished). Go backend second (simplest working state to verify end-to-end before touching the frontend). Frontend scaffold third, with MapLibre v5 compatibility check bundled in — surfacing the known risk early. MapView isolated at item 4 before DistrictCard at 5 for the same reason. StatsPanel and Sidebar after the core game loop (items 7-8) because they depend on state that only exists once the game loop works. Deployment before Devpost submission.
- **Build mode:** Autonomous. James didn't hesitate.
- **Verification:** Yes — checkpoints every 3-4 items. Also didn't hesitate.
- **Git cadence:** Commit after each item. Agreed immediately.
- **Comprehension checks:** N/A (autonomous mode).
- **Check-in cadence:** N/A (autonomous mode).
- **Items:** 11 items, estimated 3-4 hours total build time.
- **Submission planning:** Live Fly.io deployment confirmed (spec already includes Dockerfile + fly.toml). GitHub repo does not exist yet — repo setup included as part of item 11. Key screenshot targets: visually striking district polygon on a card, StatsPanel open with real data, EndScreen with emoji string.
- **Deepening rounds:** Zero. Same pattern as every prior phase — got confirmation on the sequence and moved directly to generation. No interest in refining further.
- **Active shaping:** Strong on sequencing — named data pipeline first without prompting, with correct reasoning. Passive on checklist item structure (accepted proposed sequence and format without pushback). Decisive throughout all preference questions.
