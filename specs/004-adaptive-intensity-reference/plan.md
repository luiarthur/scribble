# Implementation Plan: Adaptive Intensity Reference

**Branch**: `004-adaptive-intensity-reference` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/004-adaptive-intensity-reference/spec.md`

## Summary

Fix the loud-intro latch: replace the one-way running peak reference in
`pitch.js` with two exponentially-smoothed references (fast/local and
slow/global) blended by a new "Relativity" knob. No new dependencies.

## Technical Context

**Language/Version**: Vanilla JS (ES2020+), HTML5, CSS3
**Primary Dependencies**: None
**Storage**: None (in-memory TuningSettings.relativity)
**Testing**: Manual browser validation per quickstart.md
**Target Platform**: Evergreen browsers, PWA
**Project Type**: Static front-end PWA (existing flat layout)
**Performance Goals**: unchanged (per-frame O(88 + bins) work)
**Constraints**: Flat white style; C labels unchanged; knobs live-applied
**Scale/Scope**: `js/pitch.js`, `js/app.js`, `js/audio-engine.js`,
`index.html`, `styles.css`

## Constitution Check

- I. Offline-First: PASS — no assets/network changes.
- II. Zero-Build Simplicity: PASS — no deps.
- III. Local-First Audio: PASS — analysis still local.
- IV. Musician-Centered Correctness: PASS — highlights now track local
  dynamics instead of punishing quiet sections.
- V. Small Verifiable Steps: PASS — focused diff, manual validation.

No violations. Complexity Tracking not required.

## Project Structure

### Documentation (this feature)

```text
specs/004-adaptive-intensity-reference/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── checklists/requirements.md
```

### Source Code (repository root)

```text
js/pitch.js         # dual-reference (fast/slow) normalization + blend
js/app.js           # relativity slider wiring; extend Tuning
js/audio-engine.js  # pass relativity through to pickPeaks
index.html          # new Relativity slider in tuning row
styles.css          # (unchanged; slider inherits .tuning styles)
```

**Structure Decision**: Extend existing flat modules; no contracts/.

## Complexity Tracking

None.
