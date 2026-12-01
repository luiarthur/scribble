'use strict';
const AudioEngine = (() => {
  let ctx = null, analyser = null, gainNode = null, mediaSrc = null, audio = null;
  let objectUrl = null, playing = false;
  let rafId = null;
  const ATTACK_TAU = 0.08; // seconds
  const opacity = new Map(); // midi -> current opacity [0,1]
  let lastTick = 0;
  let onFrame = null; // (opacity:Map<midi,number>, position:number) => void
  let lastPeaks = [];

  function tuning() {
    return (typeof window !== 'undefined' && window.Tuning) || { sensitivityDb: 12, fadeMs: 50, gain: 1.0, relativity: 0.2, speed: 1 };
  }

  function ensureContext() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;
      analyser.smoothingTimeConstant = 0.4;
      gainNode = ctx.createGain();
      analyser.connect(gainNode);
      gainNode.connect(ctx.destination);
    }
    return ctx;
  }

  function ensureAudio() {
    ensureContext();
    if (!audio) {
      audio = document.createElement('audio');
      audio.crossOrigin = 'anonymous';
      audio.preservesPitch = true;
      audio.mozPreservesPitch = true;
      audio.webkitPreservesPitch = true;
      audio.addEventListener('ended', () => { playing = false; stopLoop(); if (onFrame) onFrame(new Map(), position()); });
      mediaSrc = ctx.createMediaElementSource(audio);
      mediaSrc.connect(analyser);
    }
    return audio;
  }

  function setSource(url) {
    ensureAudio();
    audio.pause();
    audio.src = url;
    audio.playbackRate = tuning().speed || 1;
    audio.load();
    playing = false;
    return new Promise((resolve, reject) => {
      const onMeta = () => { cleanup(); resolve(audio); };
      const onErr = () => { cleanup(); reject(new Error('decode failed')); };
      const cleanup = () => {
        audio.removeEventListener('loadedmetadata', onMeta);
        audio.removeEventListener('error', onErr);
      };
      audio.addEventListener('loadedmetadata', onMeta);
      audio.addEventListener('error', onErr);
    });
  }

  async function loadFile(file) {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file);
    return setSource(objectUrl);
  }

  async function loadUrl(url) {
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const ab = await resp.arrayBuffer();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(new Blob([ab]));
    try {
      const cache = await caches.open('scribble-audio');
      cache.put(url, new Response(ab.slice(0)));
    } catch (_) { /* best effort */ }
    return setSource(objectUrl);
  }

  function play() {
    if (!audio || !audio.src) return;
    ensureContext();
    if (ctx.state === 'suspended') ctx.resume();
    audio.playbackRate = tuning().speed || 1;
    audio.play();
    playing = true;
    startLoop();
  }

  function pause() {
    if (!audio || !playing) return;
    audio.pause();
    playing = false;
    stopLoop();
    if (onFrame) onFrame(new Map(opacity), position());
  }

  function seek(seconds) {
    if (!audio) return;
    const dur = duration();
    audio.currentTime = Math.max(0, Math.min(seconds, dur || 0));
    if (!playing && onFrame) onFrame(new Map(), position());
  }

  function position() {
    return audio && Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
  }

  function duration() {
    return audio && Number.isFinite(audio.duration) ? audio.duration : 0;
  }
  function isPlaying() { return playing; }
  function setVolume(v) {
    const vol = Math.max(0, Math.min(1, Number.isFinite(v) ? v : 1));
    ensureContext();
    gainNode.gain.value = vol;
  }
  function setSpeed(rate) {
    const r = Math.max(0.1, Math.min(2, rate || 1));
    if (audio) audio.playbackRate = r; // preservesPitch keeps pitch constant
  }

  function startLoop() {
    cancelAnimationFrame(rafId);
    const freqData = new Float32Array(analyser.frequencyBinCount);
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      analyser.getFloatFrequencyData(freqData);
      const t = tuning();
      const peaks = Pitch.pickPeaks(freqData, ctx.sampleRate, analyser.fftSize, 6, -85, t.sensitivityDb, t.relativity);
      lastPeaks = peaks.map(p => p.noteName + ' ' + p.intensity.toFixed(2));
      const now = performance.now();
      const dt = lastTick ? Math.min(0.1, (now - lastTick) / 1000) : 1 / 60;
      lastTick = now;
      const target = new Map(peaks.map(p => [p.midi, Math.min(1, p.intensity * t.gain / 0.7)]));
      const keys = new Set([...opacity.keys(), ...target.keys()]);
      for (const midi of keys) {
        const tgt = target.get(midi) || 0;
        const cur = opacity.get(midi) || 0;
        const tau = tgt > cur ? ATTACK_TAU : Math.max(0.05, t.fadeMs / 1000);
        const next = cur + (tgt - cur) * (1 - Math.exp(-dt / tau));
        if (next < 0.01 && tgt === 0) opacity.delete(midi); else opacity.set(midi, next);
      }
      if (onFrame) onFrame(new Map(opacity), position());
    };
    tick();
  }

  function stopLoop() { cancelAnimationFrame(rafId); rafId = null; lastTick = 0; lastPeaks = []; }
  function setOnFrame(cb) { onFrame = cb; }

  return { loadFile, loadUrl, play, pause, seek, position, duration, isPlaying, setOnFrame, getLastPeaks: () => lastPeaks, setSpeed, setVolume };
})();
