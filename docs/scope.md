# GerrySwipe

## Idea
A Tinder-style swipe game where you judge congressional districts: swipe left if you think it's NOT gerrymandered, right if you think it IS — then find out how wrong you were.

## Who It's For
Curious people who want to develop real intuition about gerrymandering. Not partisan point-scorers — people who genuinely want to understand how districts get drawn and why some look the way they do. Someone who'd pull this out to test themselves, not to win an argument.

## Inspiration & References
- [PlanScore](https://planscore.org/) — first-of-its-kind gerrymandering scoring service with a historical dataset of partisan bias scores. Primary candidate for ground truth data.
- [Princeton Gerrymandering Project — Redistricting Report Card](https://gerrymander.princeton.edu/redistricting-report-card/) — grades each state's maps on a rubric. Secondary signal layer.
- [Is My District Gerrymandered](https://github.com/jeffreyshen19/Is-My-District-Gerrymandered) — closest existing concept; scores districts on Polsby-Popper compactness + efficiency gap. Useful reference for what's already been done and what to differentiate from.
- [Redistricting Data Hub](https://redistrictingdatahub.org/) — comprehensive redistricting data source for demographics and district boundaries.

Design energy: functional-first, not decorative. Frontier aesthetic — things that work and have character. Not a polished consumer app, more like something that respects the user's intelligence. Clean map rendering is important; the districts should be the visual centerpiece.

## Goals
- Make gerrymandering tangible and visceral through the swipe mechanic — the gut-level judgment before the reveal is the whole point
- Surface the counterintuitive cases (especially minority-majority districts mandated by the Voting Rights Act) to challenge assumptions from both political directions
- Give people real data to explore after the fact — not just a score, but demographics, voting record, when the district was drawn, and ideally legislature quotes that show intent

## What "Done" Looks Like
A web app where:
1. You get a random deck of 10 congressional districts, shown as maps
2. You swipe left (not gerrymandered) or right (gerrymandered) on each
3. At the end, you see your score — how many you got right
4. You can then explore each district with: demographics, voting record, when it was drawn, and any available legislature quotes about the district

The backend serves district data from PlanScore/Princeton sources. The frontend renders maps and handles the swipe mechanic. A session is self-contained — no accounts, no persistence needed.

## What's Explicitly Cut
- **Gotcha mode** (all minority-majority districts deck) — great idea, cut for time. Add in v2.
- **Curated themed sets** (by state, by era, by notoriety) — cut for time. The random deck proves the concept.
- **User accounts / leaderboards / social sharing** — adds complexity with no core value for v1.
- **State legislative districts** — congressional only. Keeps the dataset scope manageable.
- **Custom map drawing** — this isn't Districtr. Viewing only.

## Loose Implementation Notes
- **Backend:** Go. Serves district data (GeoJSON for shapes, PlanScore scores, demographic data). Key unknown: what's actually available from PlanScore's API vs. needing to scrape/cache a dataset.
- **Frontend:** React + a mapping library (Mapbox GL or Leaflet). Swipe mechanic via touch/drag or button. Stack TBD — nail this down in /spec.
- **Data pipeline:** Probably a pre-built dataset rather than live API calls per swipe. Cache district data locally in the Go backend.
- **Ground truth:** PlanScore partisan bias scores as primary signal. May need to set a threshold (e.g., score above X = "gerrymandered") — this threshold decision is worth thinking through carefully.
- **Session:** Stateless. Random 10 districts on load, scoring handled client-side or in a lightweight backend endpoint.
