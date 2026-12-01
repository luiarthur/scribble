# Research: Audio Piano Visualizer

## Decision: Pitch detection via FFT peak-picking on AnalyserNode-like custom FFT
- Decision: Use a custom in-browser FFT (small radix-2 implementation, e.g.,
  2048–4096 window) over a ScriptProcessor/AudioWorklet-free analysis path:
  decode the full AudioBuffer, then run analysis synchronized to playback
  position using AudioContext.currentTime. Alternatively, an AnalyserNode
  provides getFloatFrequencyData directly — simplest, zero-dependency.
  Chosen: AnalyserNode + our own peak-picking/note-mapping code.
- Rationale: AnalyserNode is native, fast, offline, and avoids shipping an
  FFT implementation; frame size 4096 gives ~10.7 Hz resolution at 44.1 kHz,
  adequate above ~C3 with parabolic interpolation. Peak-picking with
  magnitude threshold + top-N (N=6) handles polyphony; map bin frequency to
  nearest MIDI note (A4=440).
- Alternatives considered: autocorrelation (better for monophonic bass,
  worse for polyphony); YIN/MPM (single-note only); ML pitch models (violates
  zero-dependency/offline simplicity).

## Decision: Playback-synced highlighting
- Decision: Drive analysis from requestAnimationFrame while playing; read
  analyser data, compute active notes, redraw canvas. Highlight state holds
  for ~150 ms after a note's energy drops to avoid flicker.
- Rationale: AudioContext clock + rAF keeps flash latency < 100 ms without a
  worker; canvas redraw of 88 keys is trivial.

## Decision: Canvas rendering — simple white, flat
- Decision: White canvas/page, black key outlines, white keys filled white,
  black keys filled dark gray/black, active keys filled a single flat accent
  color (e.g., warm orange). No shadows, gradients, rounded corners beyond
  minimal, or animations beyond the highlight fill.
- Rationale: explicit user directive; also maximizes contrast and phone
  legibility, and keeps redraws cheap.

## Decision: Full 88-key layout A0–C8
- Decision: 52 white keys + 36 black keys, computed from MIDI 21–108. Scale
  to container width; on narrow screens allow horizontal scroll with keys at
  fixed minimum width so highlights stay tappable/visible.
- Rationale: spec FR-003/SC-005; simplest correct approach.

## Decision: URL audio loading
- Decision: fetch(url) → arrayBuffer → decodeAudioData. Errors (network,
  CORS, decode) surface via FR-009 message. After successful fetch, store
  bytes in Cache API (best-effort) so repeat plays work offline.
- Rationale: spec FR-002/FR-008 balance; URL flow is inherently online at
  fetch time.

## Decision: Service worker scope
- Decision: sw.js caches app shell (index.html, styles.css, js/*, manifest,
  icon) on install; network-first for URL audio, cache-first for shell.
- Rationale: constitution I; keeps offline local-file flow pristine.

## Decision: MP3 vs WAV support
- Decision: Accept any format decodeAudioData supports (MP3, WAV, M4A, OGG,
  FLAC in evergreen browsers); document MP3/WAV as guaranteed. File input
  accept="audio/*".
- Rationale: zero cost to be permissive; spec names MP3/WAV as baseline.
