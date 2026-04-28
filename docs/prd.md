# GerrySwipe — Product Requirements

## Problem Statement

Most people have heard the word "gerrymandering" but have no visceral intuition for what it actually looks like or how hard it is to identify by eye. Curiosity and partisan anger both exist in abundance — calibrated judgment is rare. GerrySwipe gives people a direct encounter with real congressional districts, forces a gut-level call, and then shows them exactly how wrong they were and why.

## User Stories

### Epic: Game Session

- As a curious person who opened GerrySwipe, I want to be dropped immediately into the first district card so that I can start playing without any friction or preamble.
  - [ ] The app loads directly to the first district card — no landing screen, no instructions overlay
  - [ ] The card shows a rendered map of the district, the state name, and the district number
  - [ ] Two clearly labeled buttons are visible: "Gerrymandered" (right/arrow) and "Not Gerrymandered" (left/arrow)
  - [ ] The deck consists of 10 randomly selected congressional districts

- As a player mid-game, I want instant feedback after each swipe so that I stay engaged and can track how I'm doing.
  - [ ] After choosing, the district card immediately turns green (correct) or red (incorrect)
  - [ ] The judged district is added to the sidebar with its color
  - [ ] The next district card appears and is ready to judge
  - [ ] The correct/incorrect feedback is visible before the next card is fully presented

- As a player mid-game, I want to review districts I've already judged so that I can look at the stats while I keep playing.
  - [ ] A persistent sidebar (left or right edge) shows all judged districts as clickable items, colored red/green
  - [ ] Clicking a judged district opens a stats panel
  - [ ] The stats panel appears as a slide-in panel — the current active card remains visible behind it
  - [ ] The panel can be dismissed to return to the active card

### Epic: District Stats Panel

- As a player who got a district wrong (or right), I want to see real data about it so that I understand what I was looking at and why it scored the way it did.
  - [ ] The panel shows the PlanScore partisan bias score for the district
  - [ ] The panel clearly displays whether the district is considered gerrymandered (bias score > 10) or not
  - [ ] The panel shows demographic breakdown: racial composition, party registration, and population
  - [ ] The panel shows voting record: R vs D vs Independent percentage, current incumbent, and how the district voted in the last ~4 presidential elections
  - [ ] The panel shows the year the district was drawn
  - [ ] If a Wikipedia page exists for the district, a link is provided
  - [ ] Legislature quotes are NOT included in v1

### Epic: End Screen

- As a player who has judged all 10 districts, I want to see my final score and share it so that I can see how I did overall and show others.
  - [ ] After the 10th district is judged, the end screen appears automatically
  - [ ] The end screen shows the player's score: "X/10"
  - [ ] A share button generates a shareable text in Wordle format: "I got X/10 on GerrySwipe 🟥🟩🟩..." where colors reflect correct/incorrect in order
  - [ ] From the end screen, the player can start a new session (fresh random 10)

### Epic: About Page

- As a curious player, I want to understand how GerrySwipe defines "gerrymandered" so that I can trust the scoring and learn the methodology.
  - [ ] An About page is accessible from the app (exact navigation TBD in /spec)
  - [ ] The About page explains the PlanScore partisan bias score and what it measures
  - [ ] The About page states the threshold explicitly: a score above 10 = gerrymandered
  - [ ] The About page links to PlanScore and Princeton Gerrymandering Project as primary sources

## What We're Building

The complete v1 GerrySwipe session:

1. **Instant game start** — app loads directly into the first of 10 randomly selected congressional district cards. Each card shows: rendered district map, state name, district number, and two labeled buttons ("Gerrymandered" / "Not Gerrymandered").

2. **Swipe mechanic with instant feedback** — clicking a button colors the card green (correct) or red (incorrect) immediately. The judged district moves to a persistent sidebar. The next card appears.

3. **Persistent sidebar + stats panel** — a sidebar tracks all judged districts with their red/green status. Clicking any district in the sidebar opens a slide-in stats panel showing: PlanScore bias score, gerrymandered verdict, racial/party/population demographics, voting record (R/D/Ind %, incumbent, ~4 presidential cycles), year drawn, and Wikipedia link if available. Active card stays visible behind the panel.

4. **End screen** — after the 10th card, a score screen shows X/10 and a Wordle-style share button. Player can start a fresh session.

5. **About page** — explains the +10 bias score threshold and links to PlanScore and Princeton Gerrymandering Project.

**Session behavior:** Stateless. Each load generates a new random 10-district deck. Closing and reopening starts fresh — no save state, no accounts.

## What We'd Add With More Time

- **Daily challenge mode (Wordle-style)** — same 10 districts for everyone on a given day, with a date-stamped share format. Strong engagement hook, good v2 anchor feature.
- **Gotcha mode** — a curated deck of minority-majority districts mandated by the Voting Rights Act. Designed to challenge assumptions from both political directions. James's own idea; high educational value.
- **Curated themed sets** — decks organized by state, era, or notoriety (e.g., "Most Notorious Gerrymanders").
- **Redistricting context in the stats panel** — which party controlled the legislature when the district was drawn, and what triggered the redraw (census, court order, legal challenge).
- **Legislature quotes** — statements from legislators about district intent. Requires curation; deferred indefinitely.
- **Wikipedia integration details** — surfacing a summary excerpt rather than just a link.

## Non-Goals

- **User accounts / login** — the app works entirely anonymously. No auth, no profiles, no leaderboards. Session is self-contained.
- **Persistence across sessions** — if you close the browser, your game is gone. Fresh deck on every load. By design.
- **State legislative districts** — congressional districts only. Keeps dataset scope manageable and data sources consistent.
- **Custom map drawing** — this is a viewing and judgment app, not a redistricting tool. No Districtr-style functionality.
- **Real-time data** — district data is pre-cached in the backend. No live API calls per swipe. Keeps performance predictable and eliminates external dependency failures during a session.
- **Legislature quotes in v1** — requires manual curation. Cut entirely from this build.

## Open Questions

- **PlanScore data availability** — what's actually accessible via PlanScore's API vs. needing to scrape or pre-cache a dataset? This is the make-or-break dependency and needs to be answered before /spec. If PlanScore doesn't have a usable API, the data pipeline changes significantly.
- **District randomization** — is 10 districts truly random from the full ~435, or should there be any weighting (e.g., ensuring geographic variety, ensuring a mix of obviously gerrymandered vs. not)? Probably fine to leave random for v1, but worth deciding in /spec.
- **Map rendering zoom/framing** — how should the map be framed? Just the district shape with surrounding context, or zoomed tight? What tile layer? Answered in /spec.
- **Sidebar placement** — left edge or right edge? Or both (left = wrong, right = right)? UX decision for /spec.
- **Wikipedia link availability** — does every congressional district have a Wikipedia page? Probably yes, but needs verification. If not, the "if available" logic needs to handle gracefully.
- **Share button mechanics** — does the share button copy to clipboard, open a native share sheet, or both? Platform behavior (mobile vs desktop) matters here.
