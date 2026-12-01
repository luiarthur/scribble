# Data Model: Intensity-Scaled Highlighting

## PitchFrame (extended)
- `peaks[].intensity: number` — normalized [0,1] per peak (see research.md)
- `activeIntensity: Map<midi, number>` — per-key target intensity this frame

## HighlightState (extended)
- `opacity: Map<midi, number>` — persistent per-key opacity [0,1]
- Smoothing: `opacity += (target - opacity) * (1 - exp(-dt / tau))`,
  tau = attackTau (~80 ms) when target > opacity else releaseTau (slider)

## TuningSettings
- `sensitivity: number` (0–100 slider, default 50) → threshold offset ±12 dB
- `fade: number` (50–800 ms release, default 250)
- `gain: number` (0–100 slider, default 50) → opacity multiplier 0.4–1.0

## Validation rules
- intensity, opacity, gain in [0,1]; saturation clamps at 1.
- Below threshold target = 0 (silence → no highlights).
- Maps pruned when opacity < 0.01 and target = 0.
