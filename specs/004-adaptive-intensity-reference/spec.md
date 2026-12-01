# Feature Specification: Adaptive Intensity Reference

**Feature Branch**: `004-adaptive-intensity-reference`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "It seems that if the song is loud at the beginning, those sounds are picked up. And then the rest of the song doesn't light up the piano. I wonder if the max intensity if relative to the whole song, and not a relative max. If so, fix that and set a knob for how much relativity."

## Problem

The highlight intensity reference behaves like a ratchet: a loud opening
section pins the reference high (or an early peak dominates), so quieter
later sections produce nearly invisible highlights. The reference needs to
adapt continuously in both directions, and the user needs control over how
strongly recent history vs. current frames influence it.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Even highlighting across quiet and loud sections (Priority: P1)

While playing a song whose opening is much louder than its verse, notes in
both sections light up with comparable visibility; a loud intro does NOT
suppress the rest of the song.

**Why this priority**: This is the reported bug.

**Independent Test**: Play a clip with a loud chorus followed by a quiet
verse; verse keys must still highlight clearly.

**Acceptance Scenarios**:

1. **Given** a song that starts loud then drops in volume, **When** it plays,
   **Then** the quiet section produces clearly visible highlights.
2. **Given** a song that starts quiet then gets loud, **When** it plays,
   **Then** loud sections do not cause permanent washout/suppression either.
3. **Given** any passage, **When** the intensity reference rises for one
   frame, **Then** it decays back over a musical timescale instead of
   latching forever.

---

### User Story 2 - "Relativity" knob (Priority: P2)

The user adjusts how relative highlighting is: from fully local/adaptive
(current moment dominates; quiet sections pop) to fully global/static
(one reference for the whole song/session; loud parts dominate).

**Why this priority**: Different material calls for different trade-offs;
one fixed behavior can't serve both.

**Independent Test**: Move the relativity knob during playback; the balance
between local and global normalization visibly shifts.

**Acceptance Scenarios**:

1. **Given** the knob at the adaptive extreme, **When** a loud intro passes,
   **Then** later quiet sections still highlight fully.
2. **Given** the knob at the static extreme, **When** the song plays,
   **Then** highlighting behaves as if normalized to an overall level
   (quiet sections fainter relative to loud ones).
3. **Given** the knob anywhere in between, **When** adjusted, **Then** the
   change takes effect within about a second, without reloading audio.

---

### Edge Cases

- Silence after loud passage: no highlights (intensity 0), reference may
  drift down but must not produce noise-floor highlights.
- Sudden isolated bang: must not mute the following seconds entirely.
- Knob at extremes must not produce instability, oscillation, or division
  by zero (e.g., when signal is silent).
- Seeking backward/forward: reference re-estimates gracefully; stale peaks
  don't linger.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The intensity normalization reference MUST adapt continuously
  in both directions; a transient loud frame MUST NOT permanently raise the
  reference (bidirectional smoothing, not a ratchet).
- **FR-002**: The UI MUST expose a "relativity" knob (slider) controlling
  how local vs. global the reference is — from fully adaptive (local) to
  fully static (global).
- **FR-003**: Knob changes MUST take effect live during playback.
- **FR-004**: The default setting MUST make both loud and quiet sections of
  a typical track highlight visibly.
- **FR-005**: Silence MUST still produce zero highlighted keys.
- **FR-006**: Existing controls (Sensitivity, Fade, Intensity) remain and
  continue to work; the flat white style and C labels are unchanged.

### Key Entities

- **PitchFrame**: intensity per peak, normalized against the adaptive
  reference (unchanged interface).
- **IntensityReference** (new/clarified): a smoothed estimate with a
  user-controlled blend between local (fast-adapting) and global (slow or
  song-level) reference.
- **TuningSettings**: gains a `relativity` parameter (0–100 slider).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On a test clip with ≥ 12 dB dynamic-range swing, the quieter
  section's keys reach at least 50% of the opacity they would show if the
  song started at that quiet level (no latch suppression).
- **SC-002**: With the relativity knob at fully adaptive, quiet and loud
  sections highlight comparably; at fully static, relative differences are
  preserved.
- **SC-003**: 100% of knob positions produce no crashes, NaNs, or
  persistent stuck highlights.
- **SC-004**: A first-time user can find and use the relativity knob without
  instructions (labeled alongside existing knobs).

## Assumptions

- Keeping the reference per session/song (not precomputed from the whole
  file) is acceptable; "global" means slow-adapting/session-wide, not a
  full pre-analysis pass. A pre-scan may be considered in planning but adds
  startup cost and is likely unnecessary.
- Default relativity leans adaptive so the reported bug disappears at
  factory settings.
- The existing Sensitivity/Fade/Intensity knobs and their defaults remain.
