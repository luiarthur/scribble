# Implementation Plan: Intensity-Scaled Highlighting

**Branch**: `003-intensity-highlighting` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/003-intensity-highlighting/spec.md`

## Summary

Replace the binary key flash with per-key opacity proportional to detected
pitch magnitude: normalize each peak against a running dynamic range, smooth
attack/release per key in the render loop, and expose two tuning sliders
(sensitivity, fade) in the UI. No new dependencies; flat white style kept.

## Technical Context

**Language/Version**: Vanilla JavaScript (ES2020+), HTML5, CSS3

**Primary Dependencies**: None (constitution II). Web Audio AnalyserNode,
Canvas 2D.

**Storage**: None (in-memory TuningSettings; no persistence in this feature)

**Testing**: Manual browser validation per quickstart.md

**Target Platform**: Evergreen desktop/mobile browsers, PWA

**Project Type**: Static front-end PWA (existing flat layout)

**Performance Goals**: 60 fps canvas redraw; intensity smoothing computed
per frame for 88 keys (trivial)

**Constraints**: Flat white canvas, no shadows; intensity expressed only via
accent-fill opacity; C-octave labels unchanged; no new markings

**Scale/Scope**: Touches `js/pitch.js`, `js/audio-engine.js`,
`js/keyboard.js`, `index.html`, `styles.css`

## Constitution Check

- I. Offline-First: PASS — no network, no new assets.
- II. Zero-Build Simplicity: PASS — no deps, plain JS.
- III. Local-First Audio: PASS — analysis unchanged, still local.
- IV. Musician-Centered Correctness: PASS — stronger signal → stronger
  highlight is musically truthful; reduces false positives.
- V. Small Verifiable Steps: PASS — small diff, manual validation.

No violations. Complexity Tracking not required.

## Project Structure

### Documentation (this feature)

```text
specs/003-intensity-highlighting/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── checklists/requirements.md
```

### Source Code (repository root)

```text
index.html          # add tuning sliders (sensitivity, fade)
styles.css          # minimal styling for the tuning row
js/pitch.js         # return normalized intensity per peak
js/audio-engine.js  # per-key attack/release smoothing, emit opacity map
js/keyboard.js      # draw accent fill with per-key alpha
```

**Structure Decision**: No new files; extend existing flat modules. No
`contracts/` (pure front-end UI change).

## Complexity Tracking

None.
