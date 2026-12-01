# Tasks: Intensity-Scaled Highlighting

**Input**: Design documents from `/specs/003-intensity-highlighting/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md

**Tests**: Not requested — manual validation via quickstart.md.

**Organization**: Grouped by user story.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 Add TuningSettings defaults and a shared live-read object in `js/app.js` (per data-model.md TuningSettings: sensitivity default 50, fade default 250 ms, gain default 50)

---

## Phase 2: Foundational (Blocking Prerequisites)

- [X] T002 Extend `js/pitch.js` `pickPeaks` to also return `intensity` per peak, normalized against the noise floor and a running peak reference (slow ~1 s decay), clamped [0,1] with pow(x, 1.5) compression, per data-model.md PitchFrame.peaks[].intensity
- [X] T003 Extend `js/audio-engine.js` frame loop: maintain persistent per-key opacity map with fast attack (~80 ms tau) and slider-controlled release tau; prune keys with opacity < 0.01; emit activeIntensity map, per data-model.md HighlightState
- [X] T004 Update `js/keyboard.js` `draw` to accept a Map<midi, opacity> and render the accent fill with per-key globalAlpha (white keys: outline drawn first, then translucent accent; black keys likewise); C labels drawn last, unchanged (FR-007, FR-008)

**Checkpoint**: Foundation ready — US1 can land, US2 layers knobs on top

---

## Phase 3: User Story 1 - Quiet, expressive key highlighting (Priority: P1) 🎯 MVP

**Goal**: Keys fade in/out proportional to pitch strength; no more binary pop.

**Independent Test**: Play a melody-over-accompaniment clip; lead keys visibly stronger than accompaniment, smooth decays.

- [X] T005 [US1] Wire `js/app.js` frame callback to pass the opacity map into `Keyboard.draw` each rAF (replacing the Set<midi> active set)
- [ ] T006 [US1] Verify default tuning is noticeably calmer than binary flashing; adjust default gain if needed (FR-006)
- [ ] T007 [US1] Validate per quickstart.md scenarios 1, 2, 5, 6

**Checkpoint**: US1 functional — MVP demoable

---

## Phase 4: User Story 2 - Tuning knobs for sensitivity (Priority: P2)

**Goal**: User-adjustable sensitivity and fade (plus gain) applied live.

**Independent Test**: Drag knobs during playback; keyboard response changes immediately without reload.

- [X] T008 [US2] Add tuning row (three labelled range inputs: Sensitivity, Fade, Intensity) to `index.html` under the transport bar
- [X] T009 [P] [US2] Style the tuning row minimally (flat, no shadows) in `styles.css`
- [X] T010 [US2] Wire sliders in `js/app.js` to the TuningSettings object (sensitivity → threshold offset ±12 dB in `js/pitch.js`; fade → release tau in `js/audio-engine.js`; Intensity → opacity multiplier 0.4–1.0), read live each frame per FR-005
- [ ] T011 [US2] Validate per quickstart.md scenarios 3 and 4

**Checkpoint**: US1 + US2 both functional

---

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T012 [P] Bump service worker cache name in `sw.js` if shell asset list changed
- [ ] T013 Run full quickstart.md validation; fix failures
- [X] T014 [P] Update `README.md` with tuning knob description

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 → US1 → US2 → Polish
- US2 depends on US1's opacity pipeline; US1 is the MVP.

## Parallel Example: User Story 2

```bash
Task: "T009 styles.css tuning row"   # parallel with T010/T011
```

## Implementation Strategy

MVP first: Phases 1–3 → validate → demo. Then Phase 4 knobs, then Polish.

## Notes

- No test runner; validate manually via quickstart.md.
- No new dependencies (constitution II); intensity expressed only via opacity of the existing accent fill (FR-007, FR-008).
