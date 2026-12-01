# Scribble

Offline-first front-end PWA that loads an MP3/WAV file (or a user-supplied
URL) and flashes the likely pitches on a full 88-key piano keyboard during
playback. No frameworks, no build step, no npm.

## Run

```sh
just serve   # static server
```

Open the printed URL, choose an audio file or paste a URL, press Play.

## Notes

- Everything (decode, analysis, rendering) runs in your browser; audio never
  leaves your device.
- Works offline after first load (local files). URL loads need network at
  fetch time; fetched audio is cached best-effort for replay.
- Detection is spectral peak-picking, A4 = 440 Hz; accuracy on dense music is
  best-effort.

## Tuning

While playing, three sliders adjust the highlighting live: Sensitivity
(detection threshold), Fade (release time), Intensity (highlight opacity
gain). Keys fade in/out proportional to signal strength.
