// GÜMBÜR — küçük çizim yardımcıları: ışık, duman, tokmak izi. Figürler ve manzaralar önceden çizilir (konsept/piksel.py), tema.js dizer.
(function (G) {
  const A = G.Art = { time: 0 }, rnd = A.rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, rgba = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`, D = {};
  A.glow = function (c, x, y, r, col, a = 1) { if (a <= 0) return; let g = D[col]; if (!g) { g = D[col] = mk(128, 128); const q = g.getContext('2d'), k = q.createRadialGradient(64, 64, 0, 64, 64, 64); k.addColorStop(0, rgba(col, 1)); k.addColorStop(.25, rgba(col, .5)); k.addColorStop(.6, rgba(col, .12)); k.addColorStop(1, rgba(col, 0)); q.fillStyle = k; q.fillRect(0, 0, 128, 128); } c.save(); c.globalAlpha *= Math.min(1, a); c.globalCompositeOperation = 'lighter'; c.drawImage(g, x - r, y - r, r * 2, r * 2); c.restore(); };
  A.puff = function (c, x, y, r, col, a) { let g = D['p' + col]; if (!g) { g = D['p' + col] = mk(96, 96); const q = g.getContext('2d'); for (let i = 0; i < 16; i++) { const an = i * 2.4, d = 4 + rnd(i) * 22, X = 48 + Math.cos(an) * d, Y = 48 + Math.sin(an) * d, k = q.createRadialGradient(X, Y, 0, X, Y, 22); k.addColorStop(0, rgba(col, .3)); k.addColorStop(1, rgba(col, 0)); q.fillStyle = k; q.fillRect(0, 0, 96, 96); } } c.globalAlpha = a; c.drawImage(g, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
  // tokmağın havada bıraktığı parlak yay; gümlemede dik çizgiler
  A.trail = function (c, p, col = '#fff0c8') {
    const a = p.atk; if (p.slam > .13) { c.fillStyle = rgba(col, .7); for (let i = 0; i < 6; i++) { const x = Math.round((p.x + (i - 2.5) * 10) / 2) * 2, h = 50 + rnd(i + 3) * 90; c.fillRect(x, p.y - 100 - rnd(i) * 40 - h, 2, h); } return; }
    if (a < .05 || a > .24) return; const k = Math.min(1, (a - .05) / .1), R = p.pazi > 0 ? 1.55 : 1, e = -1.9 + (1 - (1 - k) ** 2) * 3.75 - Math.PI / 2 + .1, s = Math.max(-1.9 - Math.PI / 2, e - 1.7), f = 1 - Math.max(0, (a - .12) / .12);
    c.save(); c.translate(p.x + p.face * 6, p.y - 70); c.scale(p.face * R, R); for (let j = 0; j < 6; j++) { const s2 = s + (e - s) * (j / 6); c.strokeStyle = rgba(j > 3 ? '#ffffff' : col, f * .34); c.lineWidth = 6 + j * 3; c.beginPath(); c.arc(0, 0, 96 - j * 2, s2, e); c.stroke(); } c.restore();
  };
})(globalThis.GB = globalThis.GB || {});
