# Feature Specification: Audio Piano Visualizer

**Feature Branch**: `001-audio-piano-visualizer`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Implement functionality to read an mp3/wav (whichever is usable for all front-end js app) from phone/computer/url and display a piano keyboard (full range) that flashes the likely pitches that are being played as the audio is played."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Load a local audio file and see notes light up (Priority: P1)

A musician opens the app on their phone or computer, chooses an MP3 or WAV
file from their device, presses play, and watches a full-range piano keyboard
on screen flash the keys corresponding to the pitches detected in the audio in
real time.

**Why this priority**: This is the core value proposition — loading a local
file and seeing likely pitches on a piano is the minimum viable transcribing
aid.

**Independent Test**: Load a known WAV/MP3 containing a single sustained note
(e.g., A4), press play, and verify the corresponding piano key lights up while
the note sounds.

**Acceptance Scenarios**:

1. **Given** the app is open, **When** the user selects a local MP3 or WAV
   file, **Then** the file is decoded and ready to play without any network
   access.
2. **Given** a decoded file, **When** the user presses play, **Then** the
   full-range piano keyboard is displayed and keys flash in time with the
   detected pitches as the audio plays.
3. **Given** an audio excerpt with multiple simultaneous pitches, **When** it
   plays, **Then** all likely active pitches are highlighted at the same time.

---

### User Story 2 - Load audio from a URL (Priority: P2)

A user pastes a URL to an audio file instead of picking a local file, and the
same playback + piano visualization works.

**Why this priority**: Convenience for users who have audio hosted elsewhere;
same pipeline as local files once decoded.

**Independent Test**: Paste a URL to a publicly accessible MP3/WAV, confirm it
loads, plays, and the piano lights up.

**Acceptance Scenarios**:

1. **Given** the app is open, **When** the user enters a valid audio URL and
   confirms, **Then** the audio is fetched and decoded (requires connectivity
   at load time; cached for offline replay afterwards when feasible).
2. **Given** the URL is unreachable or not decodable audio, **When** loading
   fails, **Then** a clear, human-readable error is shown and the app remains
   usable.

---

### User Story 3 - Playback controls and keyboard readability (Priority: P3)

During playback the user can pause/resume, seek, and clearly see which keys
flashed, across the full piano range, on both desktop and phone screens.

**Why this priority**: Needed for the tool to be practically usable for
transcribing real songs, but secondary to the core detect-and-flash loop.

**Independent Test**: Play a multi-octave audio clip, pause/resume and seek,
and confirm highlights follow the play position and remain readable on a phone
viewport.

**Acceptance Scenarios**:

1. **Given** audio is playing, **When** the user pauses and resumes, **Then**
   highlighting stops and resumes in sync with the audio position.
2. **Given** audio is loaded, **When** the user seeks, **Then** highlighting
   reflects the new position.
3. **Given** a phone-sized screen, **When** the keyboard is displayed, **Then**
   all 88 keys (A0–C8) remain visible or reachable (e.g., scaled/scrollable)
   and highlights are still distinguishable.

---

### Edge Cases

- Unsupported or corrupt file: user sees a clear error; app does not crash.
- File with no discernible pitch (noise, speech, silence): keyboard shows no
  (or minimal) highlights rather than random flashing.
- Very quiet passages: highlights may fade or not trigger below a
  confidence/volume threshold — must not strobe randomly.
- Very dense polyphony (full chords, orchestral textures): likely top-N
  strongest pitches are shown; accuracy degrades gracefully.
- URL load while offline or with CORS-blocked response: clear error message.
- Audio shorter than analysis window: still plays; analysis handles gracefully.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Users MUST be able to load an audio file (MP3 or WAV) from
  local storage on phone or computer via a file picker.
- **FR-002**: Users MUST be able to load audio from a user-supplied URL as an
  alternative source.
- **FR-003**: The app MUST display a full piano keyboard spanning 88 keys
  (A0–C8), with black/white key distinction, on screen during/after load.
- **FR-004**: During playback, the app MUST highlight (flash) the key(s)
  corresponding to the pitch(es) detected in the audio at the current playback
  position, with highlights updating at least a few times per second.
- **FR-005**: The app MUST support simultaneous display of multiple detected
  pitches (polyphony), highlighting the most likely notes at each moment.
- **FR-006**: Users MUST be able to play, pause, resume, and seek the loaded
  audio; highlighting MUST stay in sync with playback position.
- **FR-007**: Detection MUST run entirely on the user's device; local file
  audio MUST NOT be transmitted anywhere.
- **FR-008**: The app MUST work offline after first load (local file flow),
  per the project constitution.
- **FR-009**: On decode or load failure, the app MUST show a human-readable
  error and remain usable.
- **FR-010**: The app MUST show the app works with no build step, no npm, and
  no frameworks — plain front-end files only.
- **FR-011**: Highlights MUST reflect "likely" pitches — i.e., detection may
  be imperfect but MUST be based on actual spectral/pitch analysis of the
  signal, not random or purely heuristic timing.
- **FR-012**: A4 MUST be treated as 440 Hz reference (user-configurable
  tuning MAY be added later).

### Key Entities

- **Audio Source**: the loaded MP3/WAV (local file or URL), its decoded
  samples, and duration.
- **Detected Pitch Frame**: a moment in time with a set of estimated pitches
  (note + confidence), derived from the audio signal.
- **Keyboard Key**: one of 88 keys with note name, frequency, and highlight
  state.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can go from opening the app to seeing the piano react to
  a local audio file in under 30 seconds, with no instructions.
- **SC-002**: For a clean single-note reference file (e.g., sustained A4),
  the correct key is highlighted at least 90% of the time the note sounds.
- **SC-003**: Highlight updates feel real-time: latency between audio and
  visual highlight is under 100 ms on typical modern devices.
- **SC-004**: For simple polyphonic clips (dyads/triads of piano tones), the
  correct keys are highlighted at least 70% of the time.
- **SC-005**: The full 88-key keyboard is visible (or reachable via scale/
  scroll) and legible on a 360 px wide phone screen.
- **SC-006**: The local-file flow works with the network disabled after the
  app has been loaded once.
- **SC-007**: Load/decode/playback failures always produce a visible error
  message, never a silent failure or crash.

## Assumptions

- MP3 and WAV are the target formats; browser decode support for both is
  assumed (WAV is baseline, MP3 supported by all evergreen browsers).
- "Likely pitches" means spectral peak/pitch analysis; accuracy on real-world
  dense or noisy music is best-effort, not perfect transcription.
- URL loading requires network access at fetch time and may fail due to
  CORS restrictions; the error path (FR-009) covers this. Offline-first
  applies to local files and previously cached assets.
- Full 88-key range (A0–C8) is shown; smaller keyboards are not offered in
  this feature.
- No recording/microphone input in this feature; files and URLs only.
- Spectrogram display is part of the broader project vision but NOT required
  for this feature; the piano flash is the deliverable here.
- Detection technique (e.g., FFT peak-picking, autocorrelation) is an
  implementation decision deferred to planning.
