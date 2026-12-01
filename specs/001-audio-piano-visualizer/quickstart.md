# Quickstart: Audio Piano Visualizer

## Prerequisites
- Modern browser (Chrome/Safari/Firefox); `just` optional (or any static server).

## Run
```sh
just serve   # serves repo root on the configured port
# open http://localhost:8200 (port varies by arch; see justfile)
```

## Validation scenarios
1. Local WAV single note: pick a file with a sustained A4 → press Play →
   the A4 key flashes; other keys stay idle. (FR-001, FR-004, SC-002)
2. Local MP3 polyphony: pick a piano clip with chords → confirm multiple
   keys flash simultaneously and track the music. (FR-005, SC-004)
3. URL load: paste a direct MP3/WAV URL → loads and plays with highlights.
   Then disconnect network → previously used app shell still loads.
   (FR-002, FR-008, SC-006)
4. Controls: pause/resume/seek → highlights follow position. (FR-006)
5. Phone viewport (360 px): full 88-key keyboard legible or reachable with
   scroll; white keys white, active keys flat accent. (FR-003, SC-005)
6. Failure paths: corrupt file / bad URL → readable error, app usable.
   (FR-009, SC-007)
7. Offline local-file flow: load app, go offline, reload, load local file →
   works end to end. (FR-008)

## Expected
All scenarios pass; highlight latency visibly under ~100 ms; no console errors.
