# Implementation Plan: Audio Piano Visualizer

**Branch**: `001-audio-piano-visualizer` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-audio-piano-visualizer/spec.md`

## Summary

Load an MP3/WAV (local file or user-supplied URL) fully client-side, run
pitch/note detection on the decoded PCM via Web Audio + an FFT, and render a
full 88-key piano keyboard on a simple white canvas that flashes the
detected keys during playback. No frameworks, no build step, no npm; plain
HTML/CSS/JS with a service worker for offline use.

## Technical Context

**Language/Version**: Vanilla JavaScript (ES2020+), HTML5, CSS3

**Primary Dependencies**: None. Browser-native Web Audio API, Canvas 2D,
File API, Fetch API, Service Worker. No frameworks, no npm (constitution II).

**Storage**: None server-side. Optional Cache API via service worker for
offline app assets and cached URL audio.

**Testing**: Manual browser validation per quickstart.md (no test runner,
per constitution V).

**Target Platform**: Evergreen desktop and mobile browsers (Chrome/Safari/
Firefox), installable PWA.

**Project Type**: Static front-end PWA (single `index.html` + one CSS + a few JS files)

**Performance Goals**: >= 30 analysis/update cycles per second per frame
budget; key-flash latency < 100 ms; 60 fps canvas rendering where possible.

**Constraints**: Offline-capable after first load; no network for local-file
flow; A4 = 440 Hz; white canvas, minimal flat styling — no shadows, gradients,
or heavy decoration (user directive).

**Scale/Scope**: Single-page app, one feature slice, ~3-4 JS files.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- I. Offline-First: PASS — local file decode + analysis fully client-side;
  SW caches app shell. URL loads are user-initiated fetches (documented).
- II. Zero-Build Simplicity: PASS — no dependencies, no build, single page.
- III. Local-First Audio: PASS — no upload path exists; URL audio is fetched
  by the user's browser directly, never sent to any of our infrastructure.
- IV. Musician-Centered Correctness: PASS — FFT peak-picking with parabolic
  interpolation, 440 Hz reference, sync playback/highlight via AudioContext
  clock.
- V. Small Verifiable Steps: PASS — manual quickstart validation; no new deps.

No violations. Complexity Tracking not required.

## Project Structure

### Documentation (this feature)

```text
specs/001-audio-piano-visualizer/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── checklists/requirements.md
└── tasks.md             # ($speckit-tasks)
```

### Source Code (repository root)

```text
index.html               # page: file picker, URL input, transport, canvas
styles.css               # minimal flat styling, white background
js/
├── app.js               # UI wiring, transport, source loading (file/URL)
├── audio-engine.js      # decode, playback via AudioContext, analysis loop
├── pitch.js             # FFT + peak picking + note mapping (A4=440)
└── keyboard.js          # canvas rendering of 88-key keyboard + highlights
sw.js                    # service worker: cache app shell for offline
manifest.webmanifest     # PWA manifest
```

**Structure Decision**: Flat static layout at repo root, matching
constitution II (single index.html, one css, a few js files). No
`contracts/` directory — the app exposes no external interface; its
"contract" is the on-screen UI described in spec.md.

## Complexity Tracking

None — no constitution violations.
