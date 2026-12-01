# Quickstart: Adaptive Intensity Reference

## Run
`just serve` → load a track with a loud intro and quiet verse → Play.

## Scenarios
1. Loud-intro clip: quiet verse highlights clearly after the loud section.
2. Quiet-then-loud clip: loud section doesn't permanently suppress
   anything either.
3. Relativity knob: at 0, section-to-section differences vanish; at 100,
   faithful loud/quiet ratio; in between, smooth blend. Live during
   playback, no reload.
4. Silence: no keys lit.
5. Existing knobs (Sensitivity, Fade, Intensity) unchanged and functional;
   C labels and flat white style unchanged.

## Expected
No console errors; knob sweeps smooth; both dynamic extremes stable.
