# Research: Intensity-Scaled Highlighting

## Decision: Intensity normalization
- Decision: For each detected peak, compute intensity = clamp((mag - floor) /
  (peakRef - floor)) where floor is the analysis noise floor and peakRef is
  a running max (slow decay, ~1 s) of recent magnitudes. Result in [0,1],
  gamma-ish curve (e.g., pow(x, 1.5)) to compress quiet detail.
- Rationale: AnalyserNode gives dB values; normalizing against a running
  reference adapts to quiet and loud recordings automatically, matching
  scriber's "alpha follows intensity" behavior.
- Alternatives: absolute dB window (fails across hot/quiet masters);
  per-frame max only (flickers when the loudest note changes).

## Decision: Attack/release smoothing per key
- Decision: Keep a persistent `opacity[midi]` value; each frame, move toward
  target intensity with fast attack (~80 ms time constant) and slower,
  user-adjustable release (slider, default ~250 ms). Keys below threshold
  target 0 and fade out.
- Rationale: eliminates pop/strobe (FR-003) while staying responsive.

## Decision: Tuning knobs
- Decision: Two range inputs: "Sensitivity" (threshold offset, default
  mid) and "Fade" (release time 50–800 ms). Optional third: "Intensity"
  (opacity gain) — include it, default mid. Applied live via shared
  TuningSettings object read each frame.
- Rationale: FR-004/FR-005; sliders are the simplest flat controls that
  fit the no-framework constraint.

## Decision: Rendering
- Decision: Same accent (#e8722a) fill; per-key globalAlpha = opacity.
  White keys on white background need outline preserved — draw key first,
  then accent rect with alpha. C labels drawn after fills, unchanged color.
- Rationale: FR-007/FR-008, preserves flat style and label legibility.
