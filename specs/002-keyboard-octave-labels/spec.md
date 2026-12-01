# Feature Specification: Keyboard Octave Labels

**Feature Branch**: `002-keyboard-octave-labels`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "On the piano, add C0, C1, C2, etc. It is difficult to find positions without markings. Don't add other markings. Just the C's in light grey."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Orient on the keyboard via C labels (Priority: P1)

A user looking at the on-screen piano keyboard sees a small light-grey
label on each C key ("C1", "C2", …) so they can quickly locate octaves.
No other keys are labeled.

**Why this priority**: Orientation aid is the entire feature.

**Independent Test**: Open the app and confirm each C key shows its
light-grey octave label and no other keys are labeled.

**Acceptance Scenarios**:

1. **Given** the keyboard is displayed, **When** the user looks at any C
   white key, **Then** it shows its octave label (e.g., "C1" … "C8") in
   light grey.
2. **Given** the keyboard is displayed, **When** the user looks at any
   non-C key, **Then** it shows no label.
3. **Given** a C key is highlighted during playback, **When** the user
   looks at it, **Then** the light-grey label remains visible and the
   highlight remains recognizable.

---

### Edge Cases

- Highlight vs. light-grey text contrast: on the orange highlight fill,
  light grey text may be hard to read; label color may need to stay
  legible on both white and highlighted backgrounds.
- Narrow phones with horizontal scroll: labels must stay attached to
  their C keys when scrolling.
- Octave numbering must match the app's existing MIDI convention
  (C4 = middle C, A4 = 440 Hz); 88-key range starts at A0, so the lowest
  labeled C is C1.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Each C key on the on-screen 88-key keyboard MUST display
  its pitch name and octave (e.g., "C1", "C2", … "C8").
- **FR-002**: Labels MUST be rendered in light grey.
- **FR-003**: NO other keys (including other white keys and all black
  keys) may display labels or markings.
- **FR-004**: Labels MUST use the app's existing octave numbering
  (MIDI standard: C4 = middle C, A4 = 440 Hz).
- **FR-005**: Labels MUST remain attached to their C keys during
  horizontal scrolling on narrow screens, and remain legible both when
  idle and when the C key is highlighted.

### Key Entities

- **Keyboard Key** (existing): C keys gain a light-grey octave label.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of C keys on the keyboard show correct octave labels
  matching the app's note numbering.
- **SC-002**: 0 non-C keys show any marking.
- **SC-003**: A first-time user can identify middle C (C4) within 5
  seconds.
- **SC-004**: Labels are legible at 360 px viewport width (with the
  existing horizontal scroll) and during highlight flash.

## Assumptions

- Only C keys are labeled, in light grey, with no other markings added —
  per explicit user direction.
- Octave numbering follows the app's MIDI convention (C4 = middle C);
  lowest labeled C on an 88-key board is C1.
