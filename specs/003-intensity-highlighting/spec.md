# Feature Specification: Intensity-Scaled Highlighting

**Feature Branch**: `003-intensity-highlighting`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Take inspiration from github.com/luiarthur/scriber. The current keyboard flashing is too noisy. The repo referenced changes the alpha level based on the intensity of the signal. Replicate that. Consider adding knobs to tune."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Quiet, expressive key highlighting (Priority: P1)

While audio plays, each highlighted key fades in/out with an opacity
proportional to the strength of that pitch in the signal, instead of
popping on/off. Weak or incidental tones appear faint; dominant tones
appear strong. The keyboard feels calm, not strobe-like.

**Why this priority**: The noise problem is the motivation; this is the
core fix.

**Independent Test**: Play a clip with a dominant melody over quiet
accompaniment; confirm melody keys render visibly stronger than
accompaniment keys, and transitions are gradual rather than binary.

**Acceptance Scenarios**:

1. **Given** audio is playing, **When** a pitch is strong in the signal,
   **Then** its key is highlighted with high opacity.
2. **Given** audio is playing, **When** a pitch is weak but present,
   **Then** its key is highlighted faintly or not at all (below
   threshold), not at full strength.
3. **Given** audio is playing, **When** a pitch decays, **Then** its key
   fades smoothly rather than switching off abruptly.

---

### User Story 2 - Tuning knobs for sensitivity (Priority: P2)

The user can adjust a small number of controls to tailor highlighting to
their material: e.g., detection sensitivity/threshold, and fade (attack/
release) behavior. Settings apply immediately during playback.

**Why this priority**: Different music (sparse piano vs. dense mix) needs
different trade-offs; knobs avoid re-tuning the code for each case.

**Independent Test**: Adjust a knob during playback and observe the
keyboard response change without reloading the audio.

**Acceptance Scenarios**:

1. **Given** audio is playing, **When** the user raises sensitivity,
   **Then** more (quieter) keys light up; lowering it cleans up noise.
2. **Given** audio is playing, **When** the user adjusts fade,
   **Then** key transitions become faster or slower accordingly.

---

### Edge Cases

- Silence: no keys highlighted (zero intensity), not faint ghost keys.
- Overly hot/dense signals: opacity saturates at 1.0, no overflow artifacts.
- Knob changes mid-playback: apply within one animation frame, no glitch.
- Very quiet quiet passages with noise floor: below-threshold pitches stay
  dark.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Highlight intensity (opacity) for each key MUST be a
  continuous function of that pitch's detected magnitude in the signal,
  not a binary on/off.
- **FR-002**: A minimum threshold MUST suppress highlights below a
  configurable noise floor.
- **FR-003**: Highlight intensity MUST transition smoothly over time
  (no hard pop): attack and release behavior MUST be gradual.
- **FR-004**: The UI MUST expose tuning controls (knobs/sliders) at
  minimum for: detection sensitivity (threshold) and fade/persistence
  (release time). A brightness/intensity scaling MAY be added.
- **FR-005**: Tuning changes MUST take effect immediately during playback
  without reloading the audio.
- **FR-006**: Default settings MUST be noticeably calmer than the current
  binary flashing when playing typical music.
- **FR-007**: The flat white, no-shadow visual style MUST be preserved;
  intensity is expressed only through opacity of the existing accent fill.
- **FR-008**: No markings other than the C-octave labels and the accent
  highlight are added to keys.

### Key Entities

- **PitchFrame** (existing): gains per-peak normalized intensity (0–1).
- **HighlightState** (existing): stores current opacity per key (0–1) with
  smooth attack/release toward target intensity.
- **TuningSettings**: sensitivity/threshold, fade (release) time,
  optional intensity scale; in-memory with sensible defaults.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At default settings, the number of fully-saturated keys
  during a typical piano clip drops compared to binary flashing (fewer
  than half the previously-flashing keys at full opacity).
- **SC-002**: Right/leading melody notes are rendered at visibly higher
  opacity than simultaneous quiet accompaniment notes in a mixed clip.
- **SC-003**: Key transitions show no abrupt on/off jumps at 60 fps
  rendering (visually smooth attack/release).
- **SC-004**: A user can reduce spurious highlights on a noisy clip using
  only the provided knobs, without reloading audio.
- **SC-005**: Silence produces zero highlighted keys.

## Assumptions

- "Take inspiration from scriber" means replicating its intensity-scaled
  opacity approach, not porting its code (network unavailable; style is
  what matters).
- Intensity mapping details (e.g., dB normalization window, smoothing
  constants) are implementation decisions for planning.
- Knobs are simple sliders; no presets or persistence required in this
  feature (may be added later).
- Existing C-octave labels and flat white style remain unchanged.
