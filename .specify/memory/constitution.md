<!--
Sync Impact Report
- Version change: (template, unratified) → 1.0.0
- Modified principles: template placeholders → concrete project principles
- Added sections: Technology Constraints, Development Workflow
- Removed sections: none (template placeholders replaced)
- Follow-up TODOs: none
-->
# Scribble Constitution

## Core Principles

### I. Offline-First, Always
The app MUST work fully offline after the first load. All assets (HTML, CSS,
JS, icons, sample data) MUST be served from the same origin and cached via a
service worker. No feature may require a network connection at runtime, and no
user audio may ever leave the device. Rationale: users transcribe music on
laptops and phones in unreliable environments, and audio is private by nature;
compute happens at the edge (latest hardware) not a central server.

### II. Zero-Build, Single-Page Simplicity
The project MUST remain a static progressive web app: a single `index.html`,
one CSS file, and a minimal number of plain JavaScript files. No npm, no build
step, no bundler, no framework, and no transpilation unless absolutely and
demonstrably required (and justified in the PR that introduces it). Use native
browser APIs (Web Audio, Canvas, Service Worker, File API) before any library.
Rationale: the app should be comprehensible in an afternoon, hackable by a
single developer, and robust against toolchain churn.

### III. Local-First Audio Processing
All audio decoding, spectrogram extraction (e.g., FFT), and note-to-piano
mapping MUST run client-side on the user's device. MP3/WAV files are loaded
via the File API from the user's computer or phone. No upload, no telemetry of
audio content, no server-side processing. Rationale: privacy, offline use, and
latency; the spectrogram is the core value and must be dependable.

### IV. Musician-Centered Correctness
Transcription assistance is the product. Pitch detection, spectrogram
visualization, and note playback MUST be accurate enough to be musically
useful (reference pitch A4 = 440 Hz unless user-configurable), and the UI
MUST prioritize the path from "load a file" to "hear/see notes on a piano"
with minimal friction. Visual and auditory feedback MUST stay in sync.
Rationale: a tool that misleads a transcriber is worse than no tool.

### V. Small, Verifiable Steps
Changes MUST be small, focused, and verifiable by manual test in a browser
(load a known file, observe the spectrogram, hear the notes). Prefer native
platform features over clever abstractions; YAGNI applies. Any added
dependency MUST be justified in writing and vendored locally so offline
operation is preserved. Rationale: with no build system and no test harness,
simplicity and manual verifiability are the safety net.

## Technology Constraints

- Stack: HTML + CSS + vanilla JavaScript (ES modules where helpful). No
  frameworks, no npm, no package.json, no build tooling.
- Delivery: static files served as-is (e.g., `just serve` / `python -m http.server`),
  installable as a PWA with a service worker and web app manifest.
- Audio: Web Audio API for decoding/playback; canvas for spectrogram rendering.
- Compatibility: modern evergreen browsers on desktop and mobile; graceful
  messaging when required APIs are missing.
- Inspiration (not dependency): https://github.com/luiarthur/scriber — steal
  ideas, not code, unless licensing clearly permits.
- No backend, no accounts, no analytics that transmit audio or file metadata.

## Development Workflow

- Serve locally with the existing `just serve` recipe and verify changes in a
  browser on both desktop and (ideally) a phone viewport.
- Every change MUST preserve offline operation: if new assets are added,
  update the service worker cache manifest in the same change.
- Keep diffs minimal and consistent with existing style; avoid unrelated
  refactors. New files should be justified (prefer editing existing ones).
- Manual smoke checklist for audio changes: load WAV and MP3, confirm
  spectrogram renders, confirm piano playback matches visible content, confirm
  offline reload works from cache.
- The constitution supersedes ad-hoc preferences; conflicts are resolved by
  amending the constitution, not by ignoring it.

## Governance

This constitution supersedes all other development practices for Scribble.
Amendments require: (1) a documented rationale, (2) an update to this file
with a semantic version bump and `LAST_AMENDED_DATE` change, and (3) review of
downstream templates/specs for consistency. Versioning: MAJOR for removal or
backward-incompatible redefinition of principles, MINOR for new principles or
materially expanded guidance, PATCH for clarifications and wording. Compliance
is checked at review time: any PR that adds a dependency, build step, network
call, or non-offline capability MUST explicitly justify it against Principles
I, II, and III. Runtime development guidance lives in the repo README and
Spec Kit artifacts under `.specify/`.

**Version**: 1.0.0 | **Ratified**: 2026-12-01 | **Last Amended**: 2026-12-01
