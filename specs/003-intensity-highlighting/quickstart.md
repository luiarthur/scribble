# Quickstart: Intensity-Scaled Highlighting

## Run
`just serve` → open the printed URL → load a piano/music file → Play.

## Scenarios
1. Dominant melody clip: lead notes render noticeably stronger than quiet
   accompaniment on the same chord frame. (FR-001, SC-002)
2. Transition check: pause on a decaying note — the key fades out over
   roughly the Fade slider window rather than popping off. (FR-003)
3. Sensitivity knob: lower it on a noisy clip — spurious faint keys
   disappear; raise it — more quiet keys appear. Applies live. (FR-002,
   FR-004, FR-005, SC-004)
4. Fade knob: shorten → snappier; lengthen → dreamier; no reload needed.
5. Silence (muted/quiet head): no keys lit. (SC-005)
6. Visual check: white keys stay white with black outlines; accent fill is
   translucent, never shadowed; C labels remain visible. (FR-007, FR-008)

## Expected
All scenarios pass by eye; no console errors; 60 fps on a modern laptop.
