'use strict';
const Pitch = (() => {
  const A4 = 440, A4_MIDI = 69;
  const MIDI_MIN = 21, MIDI_MAX = 108;
  const NOTE_NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];

  function midiToFreq(m) { return A4 * Math.pow(2, (m - A4_MIDI) / 12); }
  function freqToMidi(f) { return A4_MIDI + 12 * Math.log2(f / A4); }
  function midiToName(m) { return NOTE_NAMES[m % 12] + (Math.floor(m / 12) - 1); }
  function isBlack(m) { return [1,3,6,8,10].includes(m % 12); }

  let refFast = -40, refSlow = -40; // bidirectional EMA references, dB
  let lastRefT = 0;
  function pickPeaks(freqData, sampleRate, fftSize, maxPeaks, thresholdDb, sensitivityOffsetDb, relativity) {
    const sens = sensitivityOffsetDb || 0;
    const rel = Math.max(0, Math.min(1, relativity == null ? 0.2 : relativity));
    const binHz = sampleRate / fftSize;
    const minBin = Math.max(1, Math.floor(27.5 / binHz));
    const maxBin = Math.min(freqData.length - 2, Math.ceil(4186 / binHz));
    // noise floor gate (sensitivity knob shifts this)
    const floor = thresholdDb + sens;
    let frameMax = -Infinity;
    for (let i = minBin; i <= maxBin; i++) { const v = freqData[i]; if (Number.isFinite(v) && v > frameMax) frameMax = v; }
    if (!Number.isFinite(frameMax)) frameMax = floor;
    const nowSec = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    const dt = lastRefT ? Math.min(0.1, nowSec - lastRefT) : 1 / 60;
    lastRefT = nowSec;
    refFast += (frameMax - refFast) * (1 - Math.exp(-dt / 0.5));
    refSlow += (frameMax - refSlow) * (1 - Math.exp(-dt / 30));
    const ref = refFast + (refSlow - refFast) * rel;
    const span = Math.max(ref - floor, 24); // never let the normalization window shrink below 24 dB
    const peaks = [];
    for (let i = minBin + 1; i < maxBin; i++) {
      const v = freqData[i];
      if (!Number.isFinite(v) || v < floor) continue;
      if (v > freqData[i - 1] && v >= freqData[i + 1]) {
        // parabolic interpolation
        const a = freqData[i - 1], b = v, c = freqData[i + 1];
        const denom = a - 2 * b + c;
        const offset = denom !== 0 ? 0.5 * (a - c) / denom : 0;
        const safeOffset = Number.isFinite(offset) ? Math.max(-1, Math.min(1, offset)) : 0;
        const freq = (i + safeOffset) * binHz;
        const midi = Math.round(freqToMidi(freq));
        if (!Number.isFinite(midi) || midi < MIDI_MIN || midi > MIDI_MAX) continue;
        let intensity = (b - floor) / span;
        intensity = Math.max(0, Math.min(1, intensity));
        intensity = Math.pow(intensity, 1.25);
        if (!Number.isFinite(intensity)) continue;
        peaks.push({ frequency: freq, magnitude: b, midi, noteName: midiToName(midi), confidence: b - floor, intensity });
      }
    }
    peaks.sort((x, y) => y.magnitude - x.magnitude);
    // suppress duplicates within a semitone window, keep top-N
    const kept = [];
    for (const p of peaks) {
      if (kept.some(k => Math.abs(k.midi - p.midi) < 1)) continue;
      kept.push(p);
      if (kept.length >= maxPeaks) break;
    }
    return kept;
  }

  return { midiToFreq, freqToMidi, midiToName, isBlack, pickPeaks, MIDI_MIN, MIDI_MAX };
})();
