# Research: Adaptive Intensity Reference

## Decision: Dual smoothed references blended by knob
- Decision: Maintain `refFast` (time constant ~0.5 s) and `refSlow`
  (~30 s), both bidirectional exponential moving estimates of frame peak
  (dB). Effective reference = lerp(refFast, refSlow, relativity), where
  relativity ∈ [0,1] maps the slider 0–100. Both use symmetric
  attack/release (rise and fall at the same rate), fixing the ratchet.
- Rationale: local/adaptive behavior when knob low (quiet sections pop),
  global/static when high; smooth blend between; no pre-analysis pass.
- Alternatives: single EMA with knob-controlled tau (can't express
  static-vs-adaptive independently of speed); whole-file pre-scan
  (extra startup latency, worse UX, rejected); percentile window
  (memory/complexity, rejected for simplicity).

## Decision: Bidirectional smoothing math
- ref += (frameMax - ref) * (1 - exp(-dt / tau)), tau_fast=0.5 s,
  tau_slow=30 s. Clamp reference to >= floor + 1 dB to avoid div-by-zero.

## Decision: Default relativity
- Default slider 20 (mostly adaptive) so the reported bug disappears at
  factory settings; user can move toward global as desired.

## Decision: Knob mapping
- Slider "Relativity" 0–100, default 20: 0 = fully local (fast ref),
  100 = fully global (slow ref). Live-applied via window.Tuning.
