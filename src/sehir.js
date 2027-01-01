// GÜMBÜR — Taşpolis'in kuralları: şehir canavarları, fırlatılan silahlar, maç ve altı dövüş. core.js'e eklenir, DOM çağırmaz.
// Şehirde insanlara vurulmaz: karşısına çıkanlar canlanmış eşyalar ve şehir hayvanlarıdır.
(function (G) {
  const T = G.T, H = G.H, S = G.Sim.prototype, K = G.TUNE, cl = (v, a, b) => v < a ? a : v > b ? b : v, ap = (v, t, d) => v < t ? Math.min(v + d, t) : Math.max(v - d, t);
  // ai: davranışını ödünç aldığı hayvan. at, ay: fırlattığı şey ve çıktığı yükseklik
  Object.assign(G.DEF, {
    corap: { hw: 26, h: 78, v: 0, ai: 'kurbaga' }, saat: { hw: 32, h: 92, v: 60, ai: 'boga' }, supurge: { hw: 56, h: 48, v: 70, ai: 'dik' }, fare: { hw: 44, h: 56, v: 105, ai: 'pit' }, gazete: { hw: 44, h: 40, fly: 1, ai: 'uc' }, fatura: { hw: 44, h: 40, fly: 1, ai: 'uc' },
    bavul: { hw: 42, h: 90, v: 60, ai: 'pit' }, guvercin: { hw: 28, h: 42, fly: 1, ai: 'uc' }, marti: { hw: 34, h: 40, fly: 1, ai: 'uc' }, kaykay: { hw: 50, h: 54, v: 80, ai: 'boga' }, huysuz: { hw: 100, h: 96, v: 46, ai: 'boga' }, kapi: { hw: 34, h: 140, v: 0 }, araba: { hw: 54, h: 90, v: 60, ai: 'boga' },
    parfum: { hw: 28, h: 96, v: 0, ai: 'tuk', at: 'koku', ay: 80 }, karpuz: { hw: 40, h: 84, v: 0 }, kedi: { hw: 44, h: 84, v: 90, ai: 'pit' }, yazici: { hw: 52, h: 110, v: 0, ai: 'tuk', at: 'kagit', ay: 58 }, zimba: { hw: 50, h: 66, v: 0, ai: 'kurbaga' }, sandalye: { hw: 34, h: 120, v: 60, ai: 'paytak', hr: 120 },
    atm: { hw: 46, h: 140, v: 0, ai: 'tuk', at: 'kart', ay: 70 }, para: { hw: 30, h: 72, v: 0, ai: 'kurbaga' }, kamera: { hw: 36, h: 44, fly: 1 }, misir: { hw: 38, h: 104, v: 50, ai: 'korbocek' }, gozluk: { hw: 44, h: 60, v: 0, ai: 'kurbaga' }, yengec: { hw: 56, h: 72, v: 64, ai: 'dik' }, sezlong: { hw: 64, h: 60, v: 0 }, bulut: { hw: 44, h: 48, fly: 1 },
  });
  for (const [k, hw, son] of [['cop', 34], ['otomat', 42], ['kulube', 42], ['posta', 32], ['simit', 54], ['atm', 40], ['dolap', 44], ['camasir', 42, 1], ['koli', 40, 1], ['cuval', 38, 1], ['foto', 46], ['sebil', 28], ['kum', 48, 1], ['bavul', 36, 1], ['masa', 58], ['kasa', 44], ['kasa2', 44], ['palmiye', 26]]) G.ZD[k] = { hw, h: G.ZH[k], son };
  G.BOYUT = { tren: { hw: 155, h: 150, hp: 12 }, kaz: { hw: 40, h: 120, hp: 5 }, makine: { hw: 72, h: 178, hp: 16, day: 2 }, sunum: { hw: 100, h: 200, hp: 12 }, telefon: { hw: 70, h: 180, hp: 16 }, mudur: { hw: 120, h: 230, hp: 26, day: 3 } };

  // ───────── fırlatılan silahlar: bumerang gider döner, yay düz atar ─────────
  S.firlat = function (p) {
    if (p.yay > 0) { this.shots.push({ kind: 'ok', mine: 1, x: p.x + p.face * 30, y: p.y - 52, vx: p.face * 980, vy: -40, g: 160, r: 14, life: 1.1 }); this.emit('okat', p.x, p.y - 50); }
    else if (!this.shots.some(s => s.kind === 'bumer')) { this.shots.push({ kind: 'bumer', mine: 1, x: p.x + p.face * 26, y: p.y - 50, vx: p.face * 900, vy: 0, g: 0, r: 22, don: p.face, life: 1.5 }); this.emit('bumerat', p.x, p.y - 50); }
  };

  // ───────── şehir canavarları ─────────
  // alarm kapısı: yeşilken geçilir, kırmızıyken çarpar
  S.ai_kapi = function (e, dt) { this.walk(e, dt, 0); const P = this.ara(2.6, 2.1), k = (this.t + e.id * .7) % P, on = k > P * .5; if (on && e.pasif) this.emit('alarm', e.x, e.y - 90); e.pasif = !on; e.act = on ? 'warn2' : ''; };
  // güvenlik kamerası: altından geçeni izler, kilitlenince ışın atar
  S.ai_kamera = function (e, dt, dx, dy) {
    if (e.act === 'rise') { e.x += cl(e.bx - e.x, -200 * dt, 200 * dt); e.y += cl(e.by - e.y, -260 * dt, 260 * dt); if (Math.abs(e.y - e.by) < 3) { e.x = e.bx; e.y = e.by; e.act = ''; e.t = 0; } return; }
    e.face = Math.sign(dx) || 1; const gor = Math.abs(dx) < this.ara(300, 380) && dy > 30 && dy < 620;
    if (e.act === 'warn') { if (e.t < .3) { e.hx = this.p.x; e.hy = this.p.y - 40; } if (e.t > this.ara(.75, .55)) { const X = e.hx - e.x, Y = e.hy - (e.y - 14), d = Math.hypot(X, Y) || 1; this.shots.push({ kind: 'lazer', x: e.x + X / d * 40, y: e.y - 14 + Y / d * 40, vx: X / d * 640, vy: Y / d * 640, g: 0, r: 14, bat: 1, life: 2 }); this.emit('lazer', e.x, e.y); e.act = ''; e.t = 0; } }
    else if (gor && e.t > this.ara(1.3, .8)) { e.act = 'warn'; e.t = 0; this.emit('bip', e.x, e.y); }
  };
  // şezlong: masum durur, üstüne basınca kapanır
  S.ai_sezlong = function (e, dt, dx, dy) {
    this.walk(e, dt, 0); e.pasif = e.act !== 'hop';
    if (e.act === 'warn') { if (e.t > this.ara(.42, .3)) { e.act = 'hop'; e.t = 0; this.emit('sak', e.x, e.y - 30); if (Math.abs(this.p.x - e.x) < 78 && Math.abs(this.p.y - e.y) < 66) this.hurt(e.x); } }
    else if (e.act === 'hop') { if (e.t > .4) { e.act = 'rest'; e.t = 0; } }
    else if (e.act === 'rest') { if (e.t > this.ara(1.5, 1)) { e.act = ''; e.t = 0; } }
    else if (Math.abs(dx) < 84 && Math.abs(dy) < 70) { e.act = 'warn'; e.t = 0; this.emit('creak', e.x, e.y); }
  };
  // karpuz: seni görünce yuvarlanır, duvara çarpınca dağılır
  S.ai_karpuz = function (e, dt, dx, dy) {
    if (e.act === 'run') { e.vy += 2600 * dt; e.rol = (e.rol || 0) + e.face * dt * 9; const h = this.moveX(e, e.face * this.ara(330, 430) * dt); const r = this.moveY(e, e.vy * dt); if (r) e.vy = 0; if (h || e.t > 3.4) { this.emit('patkarpuz', e.x, e.y - 30); this.poof(e); this.foods[this.foods.length - 1].kind = 'karpuz'; } }
    else if (e.act === 'warn') { this.walk(e, dt, 0); if (e.t > this.ara(.5, .32)) { e.act = 'run'; e.t = 0; } }
    else { this.walk(e, dt, 0); if (Math.abs(dx) < this.ara(430, 520) && Math.abs(dy) < 150) { e.face = Math.sign(dx) || 1; e.act = 'warn'; e.t = 0; this.emit('snort', e.x, e.y - 30); } }
  };
  // huysuz bulut: tepeni izler, üç damla bırakır
  S.ai_bulut = function (e, dt, dx, dy) {
    if (e.act === 'rise') { e.y += cl(e.by - e.y, -240 * dt, 240 * dt); if (Math.abs(e.y - e.by) < 3) { e.act = ''; e.t = 0; } return; }
    const hx = cl(this.p.x, e.bx - 260, e.bx + 260), y = Math.abs(dx) < 560 && dy > 0 && dy < 700; e.face = Math.sign(dx) || 1; e.y = e.by + Math.sin(this.t * 1.6 + e.id) * 12;
    if (e.act === 'warn') { const k = Math.floor((e.t - .35) / .22); if (e.t > .35 && k >= (e.k || 0) && k < 3) { e.k = k + 1; this.shots.push({ kind: 'damla', x: e.x + (k - 1) * 26, y: e.y + 6, vx: 0, vy: 60, g: 900, r: 13, life: 3 }); this.emit('damla', e.x, e.y); } if (e.t > 1.1) { e.act = ''; e.t = 0; e.k = 0; } }
    else { if (y) e.x += cl(hx - e.x, -this.ara(110, 170) * dt, this.ara(110, 170) * dt); if (y && Math.abs(dx) < 90 && e.t > this.ara(1.3, .8)) { e.act = 'warn'; e.t = 0; e.k = 0; } }
  };

  // ───────── tuzak: önce yerde uyarı yanar, sonra vurur ─────────
  // { kind, x, y (taban), w (yarı genişlik), h, uy (uyarı süresi), sure }
  S.stepTuzak = function (dt) {
    for (const q of this.tuzak) { const o = q.t; q.t += dt; if (o < q.uy && q.t >= q.uy) this.emit(q.kind === 'el' ? 'slam' : 'cikti', q.x, q.y, { big: q.kind === 'el' }); for (const p of this.oyuncular()) if (q.t > q.uy && q.t < q.uy + q.sure && !p.dead && Math.abs(p.x - q.x) < q.w + p.hw - 6 && p.y > q.y - q.h * Math.min(1, (q.t - q.uy) * 9) && p.y - p.h < q.y) { if (this.p2) this.sec(p); this.hurt(q.x); } }
    this.tuzak = this.tuzak.filter(q => q.t < q.uy + q.sure + .3);
  };
  S.tuz = function (kind, x, w, h, uy, sure) { const y = (H - 4) * T; this.tuzak.push({ kind, x: cl(x, 2 * T + w, 26 * T - w), y, w, h, uy, sure, t: 0 }); };
  S.at = function (kind, x, y, ft, o) { const g = 900, p = this.p; this.shots.push({ kind, x, y, vx: cl((p.x - x) / ft, -720, 720), vy: (p.y - 40 - y) / ft - g * ft / 2, g, r: 22, bat: 1, life: 3, ...o }); this.emit('spit', x, y); };
  const say = (b, bas, ara, N, f) => { const k = Math.floor((b.t - bas) / ara); if (b.t > bas && k >= (b.k || 0) && k < N) { b.k = k + 1; f(k); } return b.t > bas + N * ara; };

  // ── Sekiz Buçuk Metrosu ── iki yandaki tünelden geçer; sonunda ortada fren yapar, kıvılcımlar sönünce açık verir
  S.kur_tren = function (b) { b.serbest = 1; b.arka = 1; b.x = 34 * T; };
  S.bs_tren = function (b, dt) {
    const R = this.rage(), sol = -6 * T, sag = 34 * T, N = R ? 3 : 2; b.gizli = b.x < 0 || b.x > 28 * T ? 1 : 0; b.arka = b.st !== 'run' && b.st !== 'fren';
    if (b.st === 'intro') { if (b.t > 1.4) { b.face = -1; this.bst('warn'); this.emit('korna', b.x, b.y - 80); } }
    else if (b.st === 'angry') { b.vx = ap(b.vx, b.face * 1200, 1700 * dt); b.x += b.vx * dt; if (b.x < sol || b.x > sag) { b.n = 0; b.face *= -1; this.bst('warn'); this.emit('korna', b.x, b.y - 80); } }
    else if (b.st === 'warn') { b.x = b.face < 0 ? sag : sol; if (b.t > (R ? .8 : 1.1)) { b.k = 0; this.bst(b.n >= N ? 'fren' : 'run'); b.vx = b.face * (R ? 980 : 840); this.emit('charge', this.p.x, b.y); } }
    else if (b.st === 'run') {
      b.x += b.vx * dt; if (b.k < (R ? 3 : 2) && (b.x - 14 * T) * b.face > (b.k - 1) * 4 * T) { b.k++; this.at('bilet', b.x, b.y - 150, .95); }
      if (b.face < 0 ? b.x < sol : b.x > sag) { b.n++; b.face *= -1; this.bst('warn'); this.emit('korna', b.x, b.y - 80); for (let i = 0; i < (R ? 4 : 2); i++) this.shots.push({ kind: 'sarkit', ad: 'tavanl', x: (4 + ((i * 7.3 + this.t * 5) % 20)) * T, y: 130 - i * 110, vx: 0, vy: 0, g: 900, r: 20, life: 4 }); }
    } else if (b.st === 'fren') { const d = (14 * T - b.x) * b.face; b.vx = d > 5 * T ? b.face * 840 : b.face * Math.max(60, d * 2.6); b.x += b.vx * dt; if (b.t - (b.kv || 0) > .07 || b.t < b.kv) { b.kv = b.t; this.emit('kivilcim', b.x - b.face * 120, b.y - 6, { dir: b.face }); } if (d < 26) { b.n = 0; b.gizli = 0; this.dazeBoss(R ? 2.6 : 3.1); } }
    else this.bst('warn');
  };

  // ── Tıraş Makinesi ── zıplar, koşar, kıl topu tükürür; dalınca bıçakları yere saplanır
  S.bs_makine = function (b, dt, dx) {
    const R = this.rage();
    if (b.st === 'intro') { if (b.t > 1.6) { this.bst('warn'); this.emit('viz', b.x, b.y - b.h); } }
    else if (b.st === 'angry') { if (b.t < .02) { b.vy = -960; b.vx = (b.x > 14 * T ? -1 : 1) * 480; } if (this.fall(b, dt) && b.t > .1) { this.waves(b.x, b.y, 460); this.emit('slam', b.x, b.y, { big: 1 }); this.bst('tukur'); } }
    else if (b.st === 'warn') { if (b.t < .1) b.face = Math.sign(dx) || 1; if (b.t > (R ? .5 : .7)) { this.bst('run'); this.emit('viz', b.x, b.y); } }
    else if (b.st === 'run') { b.x += b.face * (R ? 700 : 580) * dt; if (b.x <= 2 * T + b.hw || b.x >= 26 * T - b.hw) { b.face *= -1; this.emit('thud', b.x, b.y - 60, { big: 1 }); this.bst('tukur'); } }
    else if (b.st === 'tukur') { b.face = Math.sign(dx) || 1; if (say(b, .4, R ? .36 : .48, R ? 4 : 3, () => this.at('kil', b.x + b.face * 50, b.y - 130, .9))) { b.k = 0; b.n = 0; this.bst('idle'); } }
    else if (b.st === 'idle') { b.face = Math.sign(dx) || 1; if (b.t > (R ? .35 : .5)) { b.n++; b.son = b.n > (R ? 2 : 1); b.vy = b.son ? -1260 : -1020; b.vx = cl(dx / (b.son ? .97 : .78), -560, 560); this.bst('hop'); this.emit('viz', b.x, b.y - b.h); } }
    else if (b.st === 'hop') { if (this.fall(b, dt)) { this.waves(b.x, b.y, R ? 520 : 440); this.emit('slam', b.x, b.y, { big: 1 }); if (b.son) this.dazeBoss(R ? 2.2 : 2.7); else this.bst('idle'); } }
    else this.bst('warn');
  };

  // ── Sunum Canavarı ── yerden çubuk grafik çıkarır, pasta dilimi atar, lazerle süpürür; dosya yüklenirken açık verir
  S.bs_sunum = function (b, dt, dx) {
    const R = this.rage(); b.face = Math.sign(dx) || 1;
    if (b.st === 'intro') { if (b.t > 1.6) { this.bst('grafik'); this.emit('slayt', b.x, b.y - b.h); } }
    else if (b.st === 'angry') { if (b.t < .02) b.hx = (b.x > 14 * T ? 6 : 22) * T; b.x += cl(b.hx - b.x, -620 * dt, 620 * dt); if (b.t > 1.5) { b.k = 0; this.bst('grafik'); this.emit('slayt', b.x, b.y - b.h); } }
    else if (b.st === 'grafik') { if (say(b, .3, R ? .95 : 1.25, 2, k => { const n = 5, q = this.p.x; for (let i = 0; i < n; i++) { const x = q + (i - 2) * (R ? 180 : 205) + (k ? 95 : 0); if (x > 2 * T + 30 && x < 26 * T - 30) this.tuz('grafik', x, 30, [90, 150, 210, 130, 180][(i + k) % 5], R ? .74 : .9, .42); } this.emit('bip', b.x, b.y - 150); })) { b.k = 0; this.bst('pasta'); } }
    else if (b.st === 'pasta') { if (say(b, .5, R ? .5 : .62, 3, () => this.at('pasta', b.x + b.face * 60, b.y - 150, 1.1))) { b.k = 0; this.bst('lazer'); } }
    else if (b.st === 'lazer') { if (say(b, .5, .7, R ? 3 : 2, k => { this.shots.push({ kind: 'dalga', ad: 'lazer', x: b.x + b.face * 90, y: b.y, vx: b.face * (R ? 620 : 520), vy: 0, g: 0, r: 26, life: 2.6 }); this.emit('lazer', b.x, b.y - 40); })) { b.k = 0; this.shots.length = 0; this.dazeBoss(R ? 2.8 : 3.4); this.emit('yukle', b.x, b.y - b.h - 20); } }
    else this.bst('grafik');
  };

  // ── Susmayan Telefon ── titreyip zıplar, çalınca dalga yayar, mesaj yağdırır; şarjı bitince açık verir
  S.bs_telefon = function (b, dt, dx) {
    const R = this.rage(); b.sarj = 1;
    if (b.st === 'intro') { if (b.t > 1.6) { this.bst('cal'); this.emit('zil', b.x, b.y - b.h); } }
    else if (b.st === 'angry') { if (b.t < .02) { b.vy = -900; b.vx = (b.x > 14 * T ? -1 : 1) * 540; } if (this.fall(b, dt) && b.t > .1) { b.k = 0; b.n = 0; this.waves(b.x, b.y, 480); this.emit('slam', b.x, b.y, { big: 1 }); this.bst('cal'); this.emit('zil', b.x, b.y - b.h); } }
    else if (b.st === 'cal') { b.face = Math.sign(dx) || 1; if (say(b, .45, R ? .55 : .75, R ? 4 : 3, () => { this.waves(b.x, b.y, R ? 540 : 450); this.emit('titre', b.x, b.y); })) { b.k = 0; this.bst('mesaj'); } }
    else if (b.st === 'mesaj') { b.face = Math.sign(dx) || 1; if (say(b, .35, R ? .3 : .42, R ? 6 : 4, k => { const a = Math.atan2(this.p.y - 40 - (b.y - 130), dx) + (k % 3 - 1) * .16, v = R ? 500 : 430; this.shots.push({ kind: 'mesaj', x: b.x + b.face * 40, y: b.y - 130, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, r: 20, bat: 1, life: 3.2 }); this.emit('mesaj', b.x, b.y - 130); })) { b.k = 0; b.n = 0; this.bst('idle'); } }
    else if (b.st === 'idle') { b.face = Math.sign(dx) || 1; if (b.t > (R ? .32 : .5)) { b.n++; b.vy = -1100; b.vx = cl(dx / .85, -560, 560); this.bst('hop'); this.emit('titre', b.x, b.y); } }
    else if (b.st === 'hop') { if (this.fall(b, dt)) { this.waves(b.x, b.y, R ? 540 : 460); this.emit('slam', b.x, b.y, { big: 1 }); if (b.n >= (R ? 3 : 2)) { b.n = 0; b.sarj = 0; this.dazeBoss(R ? 2.2 : 2.7); this.emit('bitik', b.x, b.y - b.h); } else this.bst('idle'); } }
    else this.bst('cal');
  };

  // ── Dev Müdür ── içi boş dev takım elbise. Arkada durur, yumruğunu masaya indirir; üçüncüsünde eli sıkışır, eğilip kalır
  S.kur_mudur = function (b) { b.x = 14 * T; b.arka = 1; b.gizli = 1; };
  S.bs_mudur = function (b, dt, dx) {
    const R = this.rage(); b.face = Math.sign(dx) || 1; b.gizli = 1; b.arka = 1; if (b.st !== 'intro' && b.st !== 'son') b.x += cl(this.p.x - b.x, -(R ? 150 : 105) * dt, (R ? 150 : 105) * dt);
    if (b.st === 'intro') { if (b.t > 1.8) { this.bst('el'); this.emit('roar', b.x, b.y - b.h); } }
    else if (b.st === 'angry') { if (b.t > .9) { b.k = 0; this.bst('evrak'); } }
    else if (b.st === 'evrak') { if (say(b, .3, R ? .38 : .52, R ? 5 : 3, k => this.at('evrak', b.x + (k & 1 ? 110 : -110), b.y - 210, 1))) { b.k = 0; this.bst('el'); } }
    else if (b.st === 'el') { if (say(b, .2, R ? .72 : 1, R ? 4 : 3, k => { this.tuz('el', this.p.x + this.p.vx * .22, 62, 130, R ? .58 : .78, .34); if (R && k % 2) this.tuz('el', this.p.x + (this.p.x > 14 * T ? -330 : 330), 62, 130, .78, .34); this.emit('bip', this.p.x, b.y - 260); })) { b.k = 0; this.bst(b.hp <= b.max * .75 ? 'mesai' : 'dalga'); } }
    // mesai: yumruklar arenayı baştan başa sırayla döver, oyuncu inen iki yumruğun arasından geçer
    else if (b.st === 'mesai') { const N = 7, sag = b.sag == null ? (b.sag = this.p.x > 14 * T ? 1 : 0) : b.sag; if (b.t < .02) this.emit('roar', b.x, b.y - b.h); if (say(b, .5, R ? .26 : .34, N, k => { this.tuz('el', (sag ? 24.4 - k * 3.5 : 3.6 + k * 3.5) * T, 62, 130, .8, .26); this.emit('bip', b.x, b.y - 260); }) && b.t > .5 + N * .34 + .7) { b.k = 0; b.sag = null; this.bst('dalga'); } }
    else if (b.st === 'dalga') { if (b.t > .8 && !b.k) { b.k = 1; this.waves(b.x, b.y, R ? 540 : 470); if (R) this.waves(b.x, b.y, 330); this.emit('slam', b.x, b.y, { big: 1 }); } if (b.t > 1.4) { b.k = 0; b.gizli = 0; this.dazeBoss(R ? 2.6 : 3.1); } }
    else { b.k = 0; this.bst('el'); }
  };

  // ───────── Maç Günü ─────────
  // İlk yarı top yerde, Kral Kaz'a karşı üç gol. İkinci yarı Fırtına'yla kafa topu, iki gol. Yenen her gol bir kalp götürür.
  const SOL = 2 * T, SAG = 26 * T, KALE = 190, DIREK = 96;
  S.kur_kaz = function (b) { const s = b.hp <= 2; b.gizli = 1; this.mac = { gol: b.max - b.hp, yed: 0, yari: b.hp <= 2 ? 2 : 1, ara: 0, bek: 1.6, top: { x: 14 * T, y: b.y - 300, vx: 0, vy: 0, r: 30, t: 0, don: 0 }, es: { x: 7 * T, y: b.y, vx: 0, vy: 0, face: 1, act: '' } }; };
  S.macBasla = function (kim) { const m = this.mac, b = this.boss, y = b.floor; m.bek = 1.1; m.dur = 0; m.ral = 0; m.yorgun = 0; b.uyus = 0; Object.assign(m.top, { x: (m.yari === 2 ? 14 + kim * 2 : 14) * T, y: y - (m.yari === 2 ? 560 : 330), vx: 0, vy: 0, son: 0 }); if (!this.p.dead) { this.p.x = 7 * T; this.p.y = this.L.gy(7 * T); this.p.vx = this.p.vy = 0; } b.x = 20 * T; b.y = y; b.vx = b.vy = 0; m.es.x = 10 * T; m.es.y = y; };
  S.gol = function (biz) {
    const m = this.mac, b = this.boss, p = this.p; this.freeze = .1; this.emit('gol', m.top.x, m.top.y, { biz, n: biz ? m.gol + 1 : m.yed + 1 });
    if (biz) { m.gol++; b.hp--; b.flash = 0; this.puan(2500); if (b.hp <= 0) { b.dead = .001; p.inv = 99; m.top.vx = m.top.vy = 0; this.puan(5000); this.emit('mackazan', 14 * T, b.floor - 260); return; } if (b.hp === 2 && m.yari === 1) { m.ara = .001; m.yari = 2; this.emit('devre', 14 * T, b.floor - 330); } }
    else { m.yed++; p.hp--; this.combo = 0; if (p.hp <= 0) { this.die(); return; } }
    m.sevinc = 1.2; m.biz = biz;
  };
  S.vur_ = function (vx, vy, kim) { const t = this.mac.top; t.vx = vx; t.vy = vy; t.son = kim; t.kil = .16; this.emit('topvur', t.x, t.y, { dir: Math.sign(vx) || 1 }); };
  S.stepMac = function (dt) {
    const m = this.mac, b = this.boss, t = m.top, es = m.es, y = b.floor; let p = this.p; b.t += dt; b.flash += dt;
    if (b.dead) { b.dead += dt; if (b.dead > 3.4 && !this.done) this.win(); return; }
    if (this.done || p.dead) return;
    if (m.ara) { m.ara += dt; es.x += cl(8 * T - es.x, -220 * dt, 220 * dt); if (m.ara > 4.2) { m.ara = 0; m.sevinc = 0; this.macBasla(1); } return; }
    if (m.sevinc > 0) { m.sevinc -= dt; if (m.sevinc <= 0) this.macBasla(m.biz ? 1 : -1); return; }
    if ((m.bek -= dt) > 0) { t.y = Math.min(t.y, y - (m.yari === 2 ? 520 : 300)); if (m.bek - dt <= 0) this.emit('dudukk', 14 * T, y - 300); return; }
    // top
    const K2 = m.yari === 2 ? 1050 : 1500; t.kil = Math.max(0, (t.kil || 0) - dt); t.vy += K2 * dt; const ox = t.x, oy = t.y; t.x += t.vx * dt; t.y += t.vy * dt; t.don += t.vx * dt / t.r; t.vx *= 1 - .22 * dt;
    if (t.y > y - t.r) { t.y = y - t.r; if (t.vy > 140) this.emit('sek', t.x, y, { v: t.vy }); t.vy = -t.vy * .68; if (Math.abs(t.vy) < 70) t.vy = 0; t.vx *= 1 - 1.1 * dt; }
    if (t.y < t.r + 20) { t.y = t.r + 20; t.vy = Math.abs(t.vy) * .5; }
    for (const s of [-1, 1]) { const kx = s < 0 ? SOL + DIREK : SAG - DIREK; if ((t.x - kx) * s > 0) { if (t.y > y - KALE + t.r * .4) { this.gol(s > 0); return; } // direğin üstünden inen top ağın üstünde seker
      if (t.y > y - KALE - t.r && t.vy > 0) { t.y = y - KALE - t.r; t.vy = -Math.abs(t.vy) * .6 - 120; t.vx = -s * 260; this.emit('direk', kx, y - KALE); } } if ((t.x - (s < 0 ? SOL + t.r : SAG - t.r)) * s > 0) { t.x = s < 0 ? SOL + t.r : SAG - t.r; t.vx = -t.vx * .7; } }
    // Zobu: sopayla sert, gövdeyle yumuşak vurur; havada kafa atar
    if (this.p2) p = this.yakin(t.x, t.y + 40);
    const dx = t.x - p.x, dy = t.y - (p.y - 50), sopa = p.atk > K.hitA && p.atk < K.hitB + .04 && dx * p.face > -30 && Math.abs(dx) < 118 && Math.abs(dy) < 96;
    if (!t.kil) { if (sopa && m.swing !== this.swing) { m.swing = this.swing; const kafa = p.y < y - 60; this.vur_(p.face * (kafa ? 860 : 800) + p.vx * .25, kafa ? -160 : -430, 1); this.freeze = .04; }
      else if (Math.abs(dx) < t.r + p.hw && t.y + t.r > p.y - p.h - 26 && t.y - t.r < p.y) { const hava = !p.ground, ust = t.y < p.y - p.h + 24; if (p.slam > .1) this.vur_(p.face * 260, -900, 1); else if (hava && ust) this.vur_(p.face < 0 ? -200 : 660 + p.vx * .3, Math.min(-300, p.vy * .55 - 160), 1); else if (ust) this.vur_(t.vx * .4 + p.vx * .5 + p.face * 90, -560, 1); else this.vur_((Math.sign(dx) || 1) * Math.max(150, Math.abs(p.vx) * 1.12), Math.min(t.vy, -70), 1); if (t.kil) t.kil = .1; } }
    // ileriyi tahmin: topun yere ya da kafa yüksekliğine ineceği yer
    const iner = h => { const a = y - h - t.y, k = a <= 0 ? 0 : (-t.vy + Math.sqrt(t.vy * t.vy + 2 * K2 * a)) / K2; return [cl(t.x + t.vx * k, SOL + DIREK, SAG - DIREK), k]; };
    const kos = (q, hx, v) => { const d = hx - q.x; q.vx = ap(q.vx, Math.abs(d) < 10 ? 0 : Math.sign(d) * v, 1700 * dt); q.x = cl(q.x + q.vx * dt, SOL + 60, SAG - 60); if (Math.abs(q.vx) > 30) q.face = Math.sign(q.vx); q.vy += 2400 * dt; q.y = Math.min(y, q.y + q.vy * dt); if (q.y >= y) q.vy = 0; };
    // Zor'da kalp zaten bir eksik ve her gol bir kalp götürür: rakip hızlanmaz
    // Kral Kaz: topun arkasına geçer, sola vurur; yenildikçe yorulur
    { const R = this.rage(), mz = this.zor - this.sert * .25, v = (m.yari === 2 ? 190 : 185) + mz * 60 - this.sert * 8 + (m.yed < m.gol ? 20 : -40), [hx] = iner(m.yari === 2 ? 130 : 40), sakin = (b.uyus = Math.max(0, (b.uyus || 0) - dt)) > 0; kos(b, sakin ? b.x : t.x > SAG - 5 * T ? hx + 50 : cl(hx + 46, 6 * T, SAG), v); m.yorgun = Math.max(0, (m.yorgun || 0) - dt); b.st = m.yorgun > 0 && m.yorgun < 3.1 ? 'daze' : Math.abs(b.vx) > 40 ? 'kos' : 'idle';
      const ex = t.x - b.x, ey = t.y - (b.y - 60); if (!t.kil && !sakin && Math.abs(ex) < 72 && Math.abs(ey) < 92) { b.face = -1; b.st = 'throw'; b.t = 0; b.uyus = m.yari === 2 ? 1.6 : 1.45; if ((m.ral = (m.ral || 0) + 1) >= 3) { m.ral = 0; b.uyus = 3.4; m.yorgun = 3.4; this.emit('yoruldu', b.x, b.y - 140); } const u = (this.t * 7.3 % 1), hata = u < .3; this.vur_(-(hata ? 240 : 470) - mz * 90, hata ? -640 : -380 - u * 160, 2); }
      else if (b.y >= y && m.yari === 1 && t.vx > 260 && ex < 0 && ex > -210 && t.y < y - 110 && t.y > y - 330 && !sakin) { b.vy = -700; b.uyus2 = 1; }
      else if (b.y >= y && m.yari === 2 && Math.abs(ex) < 90 && t.y > y - 300 && t.y < y - 150 && !sakin) b.vy = -760; }
    // Fırtına: ikinci yarı senin yanında, topu öne indirir
    if (m.yari === 2) { const [hx] = iner(140); kos(es, cl(hx - 60, SOL + 120, 15 * T), 215); es.uyus = Math.max(0, (es.uyus || 0) - dt); const ex = t.x - es.x, ey = t.y - (es.y - 70); if (!t.kil && !es.uyus && Math.abs(ex) < 74 && Math.abs(ey) < 96) { es.uyus = 1.5; es.face = 1; es.act = 'vur'; es.t = 0; this.vur_(430, -620, 3); } else if (es.y >= y && !es.uyus && Math.abs(ex) < 80 && t.y > y - 310 && t.y < y - 160) es.vy = -740; es.t = (es.t || 0) + dt; }
    // köşede uyuyan top ortaya döner
    m.dur = Math.hypot(t.vx, t.vy) < 26 && t.y > y - t.r - 4 ? (m.dur || 0) + dt : 0; if (m.dur > 5) { m.dur = 0; this.vur_(t.x < 14 * T ? 380 : -380, -700, 0); }
  };
})(globalThis.GB = globalThis.GB || {});
