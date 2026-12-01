# Data Model: Audio Piano Visualizer

No persistent storage. In-memory entities only:

## AudioSource
- `name: string` — file name or URL
- `buffer: AudioBuffer` — decoded samples
- `duration: number` — seconds
- `origin: 'file' | 'url'`

## PitchFrame (transient, per animation frame)
- `time: number` — playback position (s)
- `peaks: Array<{ frequency: number, magnitude: number, midi: number, noteName: string, confidence: number }>`
- `activeMidi: Set<number>` — MIDI notes 21–108 above threshold (top-N, N≤6)

## Key (view model)
- `midi: number` (21–108), `noteName: string`, `frequency: number`
- `isBlack: boolean`, `x: number`, `width: number`
- `state: 'idle' | 'active'` — active → flat accent fill

## HighlightState
- `activeUntil: Map<number, number>` — midi → timestamp until which key renders active (~150 ms hold)

## Validation rules
- midi range 21–108; frequencies A4=440 Hz (midi 69).
- Peak acceptance: magnitude ≥ noise floor estimate + margin, within musical range ~27.5 Hz–4186 Hz.
- Top-N peaks after local-maximum picking and parabolic interpolation.

## State transitions
- `empty → loading → ready → playing ⇄ paused → ready`; seek returns to `ready` position without reload; `error` reachable from `loading`.
