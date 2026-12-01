# Data Model: Adaptive Intensity Reference

## IntensityReference
- `refFast: number` (dB) — EMA of frame peak, tau ≈ 0.5 s, bidirectional
- `refSlow: number` (dB) — EMA of frame peak, tau ≈ 30 s, bidirectional
- `effective: number` — lerp(refFast, refSlow, relativity)
- Invariant: effective ≥ noiseFloor + 1 (no division by ~0); both refs
  update toward frameMax regardless of direction.

## TuningSettings (extended)
- `relativity: number` — 0–1 derived from 0–100 slider; 0 = local,
  1 = global; default 0.2

## PitchFrame (unchanged interface)
- peaks[].intensity normalized against IntensityReference.effective

## Validation rules
- relativity clamped [0,1]; lerp weights sum to 1; silence → intensities 0.
