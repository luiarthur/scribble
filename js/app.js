'use strict';
window.Tuning = { sensitivityDb: 12, fadeMs: 50, gain: 1.0, relativity: 0.2, speed: 1.0 };
const sensKnob = document.getElementById('sensKnob');
const fadeKnob = document.getElementById('fadeKnob');
const gainKnob = document.getElementById('gainKnob');
const relKnob = document.getElementById('relKnob');
const speedKnob = document.getElementById('speedKnob');
const volumeKnob = document.getElementById('volumeKnob');
sensKnob.addEventListener('input', () => { window.Tuning.sensitivityDb = (50 - sensKnob.value) * 0.24; });
fadeKnob.addEventListener('input', () => { window.Tuning.fadeMs = Number(fadeKnob.value); });
gainKnob.addEventListener('input', () => { window.Tuning.gain = 0.4 + (gainKnob.value / 100) * 0.6; });
relKnob.addEventListener('input', () => { window.Tuning.relativity = relKnob.value / 100; });
speedKnob.addEventListener('input', () => { window.Tuning.speed = speedKnob.value / 100; AudioEngine.setSpeed(window.Tuning.speed); });
volumeKnob.addEventListener('input', () => { AudioEngine.setVolume(volumeKnob.value / 100); });

const fileInput = document.getElementById('fileInput');
const urlForm = document.getElementById('urlForm');
const urlInput = document.getElementById('urlInput');
const statusEl = document.getElementById('status');
const playPause = document.getElementById('playPause');
const seek = document.getElementById('seek');
const timeDisplay = document.getElementById('timeDisplay');

function setStatus(msg, ok) {
  statusEl.textContent = msg;
  statusEl.classList.toggle('ok', !!ok);
}

function fmtTime(s) {
  s = Math.max(0, Math.floor(s || 0));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function enableTransport() { playPause.disabled = false; seek.disabled = false; }

function onLoaded(name) {
  setStatus('Loaded: ' + name, true);
  enableTransport();
  seek.max = Math.floor(AudioEngine.duration() * 1000);
  seek.value = 0;
  timeDisplay.textContent = '0:00 / ' + fmtTime(AudioEngine.duration());
  Keyboard.draw(new Map());
}

AudioEngine.setOnFrame((opacities, pos) => {
  Keyboard.draw(opacities);
  if (!seek.matches(':active')) seek.value = Math.floor(pos * 1000);
  timeDisplay.textContent = fmtTime(pos) + ' / ' + fmtTime(AudioEngine.duration());
  playPause.textContent = AudioEngine.isPlaying() ? 'Pause' : 'Play';
  const dbg = document.getElementById('peakDebug');
  if (dbg) { const p = AudioEngine.getLastPeaks(); dbg.textContent = p.join('  '); }
});

fileInput.addEventListener('change', async () => {
  const file = fileInput.files[0];
  if (!file) return;
  setStatus('Decoding…', true);
  try {
    await AudioEngine.loadFile(file);
    onLoaded(file.name);
  } catch (e) {
    setStatus('Could not decode "' + file.name + '". Try a WAV or MP3.', false);
  }
});

urlForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const url = urlInput.value.trim();
  if (!url) return;
  setStatus('Fetching…', true);
  try {
    await AudioEngine.loadUrl(url);
    onLoaded(url);
  } catch (e) {
    setStatus('Could not load that URL (network, CORS, or not audio).', false);
  }
});

playPause.addEventListener('click', () => {
  if (AudioEngine.isPlaying()) AudioEngine.pause(); else AudioEngine.play();
  playPause.textContent = AudioEngine.isPlaying() ? 'Pause' : 'Play';
});

seek.addEventListener('input', () => { AudioEngine.seek(seek.value / 1000); });

const peakDebugToggle = document.getElementById('peakDebugToggle');
const peakDebugEl = document.getElementById('peakDebug');
peakDebugToggle.addEventListener('change', () => {
  peakDebugEl.hidden = !peakDebugToggle.checked;
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
