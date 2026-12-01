# Tasks: Audio Piano Visualizer

**Input**: Design documents from `/specs/001-audio-piano-visualizer/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md

**Tests**: Not requested — manual validation via quickstart.md.

**Organization**: Grouped by user story per spec.md priorities.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 Create `index.html`, `styles.css`, `js/` scaffold at repo root per plan.md structure
- [X] T002 Create PWA manifest `manifest.webmanifest` with name, icons placeholder, display standalone
- [X] T003 Create `sw.js` service worker caching the app shell (index.html, styles.css, js/*, manifest)

---

## Phase 2: Foundational (Blocking Prerequisites)

- [X] T004 Implement `js/pitch.js`: frequency↔MIDI mapping (A4=440, MIDI 21–108), peak-picking helper (local maxima + parabolic interpolation, top-N≤6, magnitude threshold) per data-model.md PitchFrame
- [X] T005 Implement `js/keyboard.js`: 88-key canvas renderer — white background, flat fills (white keys white w/ black outline, black keys black, active keys single flat accent), no shadows/gradients; scales to container, min key width with horizontal scroll on narrow screens per research.md
- [X] T006 Implement `js/audio-engine.js`: AudioContext setup, decodeAudioData wrapper, play/pause/resume/seek, rAF analysis loop reading AnalyserNode (fftSize 4096) and emitting PitchFrames with ~150 ms highlight hold per data-model.md HighlightState
- [X] T007 Wire service worker registration and manifest link in `index.html`

**Checkpoint**: Foundation ready — user stories can proceed

---

## Phase 3: User Story 1 - Load local file, see notes light up (Priority: P1) 🎯 MVP

**Goal**: Local MP3/WAV loads, plays, and 88-key canvas flashes detected pitches in real time.

**Independent Test**: Sustained A4 file → A4 key flashes while sounding; works offline after first load.

- [X] T008 [US1] Add file picker (`<input type="file" accept="audio/*">`) and decode flow in `js/app.js` + `index.html`, honoring AudioSource entity fields (`name`, `buffer`, `duration`, `origin='file'`)
- [X] T009 [US1] Connect audio-engine playback to keyboard rendering: each rAF, map PitchFrame.activeMidi → keyboard.js highlight state and redraw canvas
- [X] T010 [US1] Add transport controls (play/pause) and basic error surface for decode failures in `index.html` / `js/app.js` (FR-009)
- [ ] T011 [US1] Validate manually per quickstart.md scenarios 1, 5, 6, 7

**Checkpoint**: US1 fully functional — MVP demoable

---

## Phase 4: User Story 2 - Load audio from URL (Priority: P2)

**Goal**: User-supplied URL loads and plays with the same visualization.

**Independent Test**: Paste direct MP3 URL → plays with highlights; bad URL → readable error.

- [X] T012 [US2] Add URL input field + load button in `index.html` / `js/app.js`
- [X] T013 [US2] Implement fetch→arrayBuffer→decodeAudioData path in `js/audio-engine.js` (AudioSource `origin='url'`); on failure (network/CORS/decode) show human-readable error per FR-009
- [X] T014 [US2] Best-effort cache of fetched audio bytes in Cache API for offline replay; degrade silently if unavailable
- [ ] T015 [US2] Validate per quickstart.md scenario 3

**Checkpoint**: US1 and US2 both work independently

---

## Phase 5: User Story 3 - Playback controls and keyboard readability (Priority: P3)

**Goal**: Pause/resume/seek stay in sync with highlights; keyboard legible on phone viewports.

**Independent Test**: Pause/seek a multi-octave clip → highlights follow position; 360 px viewport legible.

- [X] T016 [US3] Implement seek bar (input range bound to duration) and time display in `index.html` / `js/app.js`; seeking resets pitch.js state and resumes highlighting at new position (FR-006)
- [X] T017 [US3] Pause/resume must suspend analysis loop and clear stale highlights; verify sync on resume
- [X] T018 [US3] Responsive keyboard scaling/scroll behavior in `js/keyboard.js` and `styles.css` for ≤360 px widths (FR-003, SC-005)
- [ ] T019 [US3] Validate per quickstart.md scenarios 4 and 5

**Checkpoint**: All stories independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T020 [P] Sync sw.js cache list with final asset set; verify offline reload
- [X] T021 [P] Accessibility pass: labels on controls, keyboard-focusable transport, aria-live error message
- [ ] T022 Performance check: analysis cycle ≥30 Hz, highlight latency <100 ms (SC-003); adjust fftSize/thresholds if needed
- [ ] T023 Run full quickstart.md validation; fix failures
- [X] T024 [P] Write minimal `README.md` usage notes (load file/URL, offline behavior)

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 → user stories (P1→P2→P3) → Polish
- US2 and US3 depend on Phase 2 but not on each other; US1 is the MVP.
- Within phases, tasks listed in order; [P] tasks touch different files.

## Parallel Example: User Story 1

```bash
Task: "T008 file picker + decode in js/app.js"
Task: "T009 analysis→keyboard wiring"   # after T006/T005
```

## Implementation Strategy

### MVP First
Phases 1–3 only → validate US1 → demo. Then add US2, US3, Polish incrementally.

## Notes

- No test runner; validate manually via quickstart.md.
- No frameworks, no npm, no build step (constitution II).
- Flat white canvas, no shadows/gradients (user directive).
- Audio never leaves the device (constitution III).
