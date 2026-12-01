'use strict';

function get_style_var(field) {
  // Access the :root element (which corresponds to document.documentElement)
  const rootStyles = getComputedStyle(document.documentElement);
  return rootStyles.getPropertyValue(field).trim();
}

const Keyboard = (() => {
  const MIDI_MIN = 21, MIDI_MAX = 108;
  const KEY_H = 100;
  const ACCENT = get_style_var('--accent');

  const whites = [];
  for (let m = MIDI_MIN; m <= MIDI_MAX; m++) if (!Pitch.isBlack(m)) whites.push(m);
  const whiteIndex = new Map(whites.map((m, i) => [m, i]));

  const canvas = document.getElementById('keyboard');
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  let whiteW = 24, blackW = 14, blackH = 96, cssW = 0;
  let lastOpacities = new Map();

  function layout() {
    const container = canvas.parentElement;
    cssW = Math.max(200, container.clientWidth);
    whiteW = cssW / whites.length;
    blackW = Math.max(3, whiteW * 0.6);
    blackH = KEY_H * 0.62;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(KEY_H * dpr);
    canvas.style.width = cssW + 'px';
    canvas.style.height = KEY_H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function blackKeyX(m) {
    let prevWhite = m - 1;
    while (Pitch.isBlack(prevWhite)) prevWhite--;
    const wi = whiteIndex.get(prevWhite);
    return (wi + 1) * whiteW - blackW / 2;
  }

  function draw(opacities) {
    lastOpacities = opacities instanceof Map ? opacities : new Map();
    const alphaOf = (m) => lastOpacities.get(m) || 0;
    ctx.clearRect(0, 0, cssW, KEY_H);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cssW, KEY_H);
    const showLabels = whiteW >= 11;
    for (const m of whites) {
      const wi = whiteIndex.get(m);
      const x = Math.round(wi * whiteW);
      const w = Math.round((wi + 1) * whiteW) - x;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, 0, w + 1, KEY_H);
      const a = alphaOf(m);
      if (a > 0.01) {
        ctx.globalAlpha = a;
        ctx.fillStyle = ACCENT;
        ctx.fillRect(x, 0, w + 1, KEY_H);
        ctx.globalAlpha = 1;
      }
      if (showLabels && m % 12 === 0) {
        ctx.fillStyle = '#aaaaaa';
        ctx.font = '10px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(Pitch.midiToName(m), x + w / 2, KEY_H - 8);
      }
    }
    // single interior dividers + outer border
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 1;
    const totalW = Math.round(whites.length * whiteW);
    for (let i = 1; i < whites.length; i++) {
      const x = Math.round(i * whiteW) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, KEY_H);
      ctx.stroke();
    }
    ctx.strokeRect(0.5, 0.5, totalW - 1, KEY_H - 1);
    for (let m = MIDI_MIN; m <= MIDI_MAX; m++) {
      if (!Pitch.isBlack(m)) continue;
      const x = Math.round(blackKeyX(m));
      const bw = Math.round(blackW);
      ctx.fillStyle = '#111111';
      ctx.fillRect(x, 0, bw, blackH);
      const a = alphaOf(m);
      if (a > 0.01) {
        ctx.globalAlpha = a;
        ctx.fillStyle = ACCENT;
        ctx.fillRect(x, 0, bw, blackH);
        ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, 0.5, bw - 1, blackH - 1);
    }
  }

  layout();
  draw(new Map());
  window.addEventListener('resize', () => { layout(); draw(lastOpacities); });
  return { draw };
})();
