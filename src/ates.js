// GÜMBÜR — ikinci sezonun (Ateş Sönünce) kuralları: yüzme, nefes kabarcığı, gelgit, sarmaşık, üç yeni hayvan, dört dövüş. uzay.js'ten sonra eklenir, DOM çağırmaz.
// Tek kişilik oyunda yolda yalnız Gonca vardır (p.kim 1): iki kez zıplar, taşı da kendi kırar. İki kişide Zobu da oynanır.
(function (G) {
  const T = G.T, H = G.H, S = G.Sim.prototype, K = G.TUNE, LIQ = G.LIQ, cl = (v, a, b) => v < a ? a : v > b ? b : v, ap = (v, t, d) => v < t ? Math.min(v + d, t) : Math.max(v - d, t);
  const SU = G.SUALTI = { 40: 1, 42: 1, 43: 1, 46: 1 }; for (let z = 34; z < 47; z++) G.UZB[z] = SU[z] ? { g: .3, z: .62, hava: 0 } : { g: 1, z: 1, hava: 1 };
  Object.assign(G.DEF, {
    damla: { hw: 24, h: 66, fly: 1, ai: 'orumcek' }, salyangoz: { hw: 46, h: 72, v: 34, ai: 'dik' }, salyangoz2: { hw: 46, h: 72, v: 44, ai: 'dik' }, sincap: { hw: 32, h: 92, v: 0, ai: 'tuk', at: 'kozalak' }, baykus: { hw: 34, h: 76, fly: 1, ai: 'uc' }, yarasa: { hw: 40, h: 54, fly: 1, ai: 'uc' },
    kostebek: { hw: 42, h: 56, v: 60, ai: 'pit' }, sivri: { hw: 30, h: 42, fly: 1, ai: 'uc' }, martis: { hw: 34, h: 40, fly: 1, ai: 'uc' }, yengecs: { hw: 52, h: 70, v: 60, ai: 'dik' }, midye: { hw: 50, h: 72, v: 0, ai: 'tuk', at: 'inci' }, sumuk: { hw: 42, h: 62, v: 0, ai: 'kurbaga' },
    balonb: { hw: 36, h: 66, fly: 1 }, balonb2: { hw: 36, h: 66, fly: 1, ai: 'balonb' }, fener: { hw: 62, h: 88, fly: 1 },
  });
  for (const [k, hw, son] of [['sandik', 50, 1], ['midyea', 54], ['mantarm', 44], ['fici', 46, 1]]) G.ZD[k] = { hw, h: G.ZH[k], son };
  Object.assign(G.BOYUT, { islak: { hw: 100, h: 190, hp: 12 }, nine: { hw: 96, h: 200, hp: 14 }, bekci: { hw: 130, h: 200, hp: 15 }, ufuruk: { hw: 110, h: 220, hp: 16 } });

  // ───────── kuruluş ─────────
  const kur0 = S.uzKur; S.uzKur = function (dev) { kur0.call(this, dev); if (!this.L.ates) return; this.uz.es = null; this.p.kim = this.L.sahne && !this.L.duraklar ? 0 : 1; this.p.sar = null; this.laf = (this.L.dekor || []).filter(o => G.DEKOR[o.ad].laf).map(o => ({ x: o.x, y: o.y, ad: o.ad, t: 0 })); };
  const don0 = S.uzDon; S.uzDon = function () { don0.call(this); this.p.sar = null; };
  const suda = S.suda = function (x) { return !!(this.L.ates && SU[this.L.tur(x)]); };
  // gelgit: kumsalda su 110 birim yükselip alçalır, üstündeki kütükler (.gel) birlikte çıkar
  S.gel = function (x) { return this.L.ates && this.L.tur(x) === 39 ? 55 * (1 - Math.cos(this.t / 9 * 2 * Math.PI)) : 0; };
  S.suY = function (x) { return LIQ - this.gel(x); };
  const koru0 = S.uzKoru; S.uzKoru = function (from) { this.p.sar = null; return koru0.call(this, from); };

  // ───────── yüzme: zıplama kulaç, aşağı tuşu dalış ─────────
  const zip0 = S.uzZipla; S.uzZipla = function (p) {
    if (!p.ground && p.air > .13 && this.suda(p.x)) { p.buf = 0; p.vy = Math.min(p.vy, 0) * .3 - 400; p.jumping = false; p.air = .02; p.kulac = this.t; this.emit('kulac', p.x, p.y - 30); return true; }
    return zip0.call(this, p);
  };
  const hiz0 = S.uzHiz; S.uzHiz = function (dt, inp) {
    const p = this.p; if (this.suda(p.x) && !p.slam) { p.vx = cl(p.vx, -350, 350); if (!p.ground) p.vy = Math.min(p.vy, inp.d ? 430 : 210); if (p.y < 130 && p.vy < 0) p.vy = 0; }
    hiz0.call(this, dt, inp);
  };
  // ───────── sarmaşık: havada değince tutunur, sallanır; zıplayınca bırakır ─────────
  const pl0 = S.stepPlayer; S.stepPlayer = function (dt, inp) {
    const p = this.p; if (!this.L.sarmasik) return pl0.call(this, dt, inp);
    if (p.sar) {
      const q = p.sar; if (p.dead || this.done || p.ctl > 0) { p.sar = null; return pl0.call(this, dt, inp); }
      p.inv -= dt; p.buf -= dt; p.hbuf -= dt; p.atk += dt; p.ye += dt; p.tonk += dt; p.ctl -= dt; for (const k in G.SURE) if (p[k] > 0 && (p[k] -= dt) <= 0) { p[k] = 0; this.emit('gucbitti', p.x, p.y - 90, { g: k }); }
      q.w += (-1900 / q.L * Math.sin(q.a) + ((inp.r ? 1 : 0) - (inp.l ? 1 : 0)) * 2.2) * dt; q.w *= 1 - .25 * dt; q.a = cl(q.a + q.w * dt, -1.15, 1.15); if (Math.abs(q.a) === 1.15) q.w = 0;
      const x = p.x, y = p.y; p.x = q.x + Math.sin(q.a) * q.L; p.y = q.y + Math.cos(q.a) * q.L + 62; p.vx = (p.x - x) / dt; p.vy = (p.y - y) / dt; p.ground = false; p.air = 1; if (Math.abs(p.vx) > 60) p.face = Math.sign(p.vx); q.k.a = q.a;
      if (p.buf > 0) { p.sar = null; p.sarB = .45; p.buf = 0; p.vx = cl(q.w * Math.cos(q.a) * q.L * 1.15 + ((inp.r ? 1 : 0) - (inp.l ? 1 : 0)) * 120, -560, 560); p.vy = -780; p.jumping = true; p.cift = 0; this.emit('birak', p.x, p.y - 60); }
      return;
    }
    pl0.call(this, dt, inp); for (const k of this.L.sarmasik) if (k !== (p.sar && p.sar.k)) k.a = (k.a || 0) * (1 - 1.5 * dt); if ((p.sarB = (p.sarB || 0) - dt) > 0 || p.ground || p.slam || p.dead || p.ctl > 0) return;
    for (const k of this.L.sarmasik) { const a = k.a || 0, x = k.x + Math.sin(a) * k.L, y = k.y + Math.cos(a) * k.L; if (Math.abs(p.x - x) < 36 && Math.abs(p.y - 62 - y) < 54) { p.sar = { k, x: k.x, y: k.y, L: k.L, a: cl((p.x - k.x) / k.L, -.9, .9), w: cl(p.vx / k.L, -2.4, 2.4) }; p.cift = 0; this.emit('tutundu', p.x, p.y - 70); break; } }
  };
  const once0 = S.uzOnce; S.uzOnce = function (dt, inp) {
    once0.call(this, dt, inp); if (!this.laf) return; const p = this.p; for (const o of this.laf) if (!o.t && Math.abs(o.x - p.x) < 250 && Math.abs(o.y - p.y) < 420) { o.t = 1; this.emit('dostlaf', o.x, o.y, { ad: o.ad }); if (o.ad === 'yuva') this.yavrular = [...(this.yavrular || []), { x: o.x + 20, y: o.y - 40, y0: o.y - 40, t: 0, st: 0 }]; }
    for (const q of this.yavrular || []) { q.t += dt; if (q.st === 0) { if (q.t > .5) { q.y += 105 * dt; q.x += Math.sin(q.t * 7) * 60 * dt; if (!p.dead && Math.abs(p.x - q.x) < 50 && q.y > p.y - p.h - 30 && q.y < p.y + 10) { q.st = 1; this.puan(1000); this.emit('yavrutut', q.x, q.y); } else if (q.y > this.L.gy(q.x) - 14) { q.st = 1; this.emit('yavrudus', q.x, q.y); } } } else if (q.y > q.y0) { q.y -= 190 * dt; } else q.st = 2; }
  };

  // ───────── hayvanlar ─────────
  // balon balığı: bir ileri bir geri yüzer; yaklaşınca şişer, şişkinken üstüne basılmaz
  S.ai_balonb = function (e, dt, dx, dy) {
    const u = Math.hypot(dx, dy); e.sisik = e.act === 'warn' || e.act === 'sis' ? 1 : 0;
    if (e.act === 'rise') { e.x += cl(e.bx - e.x, -150 * dt, 150 * dt); e.y += cl(e.by - e.y, -190 * dt, 190 * dt); if (Math.abs(e.x - e.bx) < 4 && Math.abs(e.y - e.by) < 4) { e.act = ''; e.t = 0; } return; }
    if (e.act === 'warn') { if (e.t > this.ara(.42, .3)) { e.act = 'sis'; e.t = 0; } return; }
    if (e.act === 'sis') { const v = this.ara(70, 130); e.x = cl(e.x + Math.sign(dx) * v * dt, e.bx - 190, e.bx + 190); e.y = cl(e.y + Math.sign(dy - 30) * v * dt, e.by - 150, e.by + 130); if (e.t > 1.7) { e.act = 'rise'; e.t = 0; } return; }
    const a = this.t * .8 + e.id; e.x = e.bx + Math.sin(a) * 90; e.y = e.by + Math.sin(a * 2.1) * 20; e.face = Math.cos(a) > 0 ? 1 : -1; if (e.t > 1 && u < this.ara(190, 250)) { e.act = 'warn'; e.t = 0; e.face = Math.sign(dx) || 1; this.emit('sis', e.x, e.y - 40); }
  };
  // fener balığı: ışığı uzaktan görünür, yaklaşana dosdoğru atılır, sonra yerine döner
  S.ai_fener = function (e, dt, dx, dy) {
    if (e.act === 'warn') { e.y += Math.sin(e.t * 46) * .7; if (e.t > this.ara(.6, .42)) { const d = Math.hypot(dx, dy - 30) || 1, v = this.ara(470, 600); e.act = 'swoop'; e.t = 0; e.vx = dx / d * v; e.vy = (dy - 30) / d * v; this.emit('charge', e.x, e.y); } return; }
    if (e.act === 'swoop') { e.x += e.vx * dt; e.y += e.vy * dt; const g = this.L.gy(e.x); if (e.y > g - 6) e.y = g - 6; if (e.t > .62 || this.solid(Math.floor((e.x + Math.sign(e.vx) * 60) / T), Math.floor((e.y - 40) / T))) { e.act = 'rise'; e.t = 0; e.vx = e.vy = 0; } return; }
    if (e.act === 'rise') { const v = this.ara(120, 190); e.face = Math.sign(e.bx - e.x) || e.face; e.x += cl(e.bx - e.x, -v * dt, v * dt); e.y += cl(e.by - e.y, -v * dt, v * dt); if (Math.abs(e.x - e.bx) < 4 && Math.abs(e.y - e.by) < 4) { e.act = ''; e.t = 0; } return; }
    e.x = e.bx + Math.sin(this.t * .5 + e.id) * 50; e.y = e.by + Math.sin(this.t * 1.3 + e.id) * 16; e.face = dx > 0 ? 1 : -1; if (e.t > this.ara(1, .6) && Math.hypot(dx, dy) < this.ara(350, 430)) { e.act = 'warn'; e.t = 0; this.emit('creak', e.x, e.y); }
  };

  // ───────── dövüşler ─────────
  const say = (b, bas, ara, N, f) => { const k = Math.floor((b.t - bas) / ara); if (b.t > bas && k >= (b.k || 0) && k < N) { b.k = k + 1; f(k); } return b.t > bas + N * ara; };

  // ── Islak ── ağlar, gözyaşı yağdırır; iki kez zıplar; hıçkırınca kocaman üç damla atar. Damlayı geri vur, sussun
  S.bs_islak = function (b, dt, dx) {
    const R = this.rage();
    if (b.st === 'intro') { if (b.t > 1.7) { this.bst('agla'); this.emit('hungur', b.x, b.y - b.h); } }
    else if (b.st === 'angry') { if (b.t < .02) { b.vy = -940; b.vx = (b.x > 14 * T ? -1 : 1) * 470; } if (this.fall(b, dt) && b.t > .1) { b.n = b.k = 0; this.waves(b.x, b.y); this.emit('slam', b.x, b.y, { big: 1 }); this.bst('agla'); } }
    else if (b.st === 'agla') { b.face = Math.sign(dx) || 1; if (say(b, .35, R ? .3 : .42, R ? 6 : 4, k => { const x = cl(this.p.x + this.p.vx * .35 + [0, -210, 190, -60, 120, 260, -290][k % 7], 2.6 * T, 25.4 * T); this.shots.push({ kind: 'yas', x, y: 120, vx: 0, vy: 40, g: 760, r: 18, bat: 1, life: 3 }); if (k % 3 === 0) this.emit('hungur', b.x, b.y - b.h); })) { b.k = b.n = 0; this.bst('dur'); } }
    else if (b.st === 'dur') { b.face = Math.sign(dx) || 1; if (b.t > (R ? .34 : .6)) { if (b.n < (R ? 3 : 2)) { b.n++; b.vy = -1060; b.vx = cl(dx / .82, -500, 500); this.bst('hop'); this.emit('vrak', b.x, b.y - b.h, { ad: 'kurbaga' }); } else this.bst('tukur'); } }
    else if (b.st === 'hop') { if (this.fall(b, dt)) { this.waves(b.x, b.y, R ? 500 : 430); this.emit('slam', b.x, b.y, { big: 1 }); this.bst('dur'); } }
    else if (b.st === 'tukur') { b.face = Math.sign(dx) || 1; if (say(b, .5, R ? .4 : .5, 3, () => this.at('yas', b.x + b.face * 70, b.y - 130, .95, { r: 24 }))) { b.k = b.n = 0; this.dazeBoss(R ? 2.6 : 3.2); } }
    else this.bst('agla');
  };

  // ── Mürekkep Nine ── kolları yerden çıkar, mürekkep atar, ortalığı karartır, sonra karşı köşeye yüzer. Mürekkebi geri yolla
  S.kur_nine = function (b) { b.x = 21 * T; this.murek = 0; };
  S.bs_nine = function (b, dt, dx) {
    const R = this.rage(); if (b.st !== 'yuz') { b.face = Math.sign(dx) || 1; b.y = b.floor - 14 - Math.abs(Math.sin(b.t * 2)) * 12; }
    if (b.st === 'intro') { if (b.t > 1.8) { this.bst('kol'); this.emit('roar', b.x, b.y - b.h); } }
    else if (b.st === 'angry') { if (b.t > .5 && b.t - dt <= .5) { this.murek = 3.2; this.emit('karart', b.x, b.y - 120); } if (b.t > .8) { b.k = 0; this.bst('yuz'); } }
    else if (b.st === 'kol') { if (say(b, .3, R ? .62 : .82, R ? 4 : 3, k => { this.tuz('kolu', this.p.x + this.p.vx * .25, 34, 190, R ? .62 : .78, .5); if (R) this.tuz('kolu', this.p.x + (k & 1 ? 230 : -230), 34, 190, .8, .5); this.emit('creak', this.p.x, b.floor - 20); })) { b.k = 0; this.bst('murek'); } }
    else if (b.st === 'murek') { const N = R ? 5 : 4; if (say(b, .4, R ? .46 : .58, N, () => { const x = b.x + b.face * 80, y = b.y - 120, a = Math.atan2(this.p.y - 40 - y, this.p.x - x), v = R ? 400 : 340; this.shots.push({ kind: 'murek', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, r: 22, bat: 1, life: 4 }); this.emit('spit', x, y); })) { b.k = 0; b.n = (b.n || 0) + 1; if (b.n > 1) { b.n = 0; this.dazeBoss(R ? 2.3 : 2.9); } else this.bst('yuz'); } }
    else if (b.st === 'yuz') { if (b.t < .02) { b.x0 = b.x; b.hx = b.x > 14 * T ? 5.5 * T : 22 * T; b.face = Math.sign(b.hx - b.x); this.emit('charge', b.x, b.y); } const k = Math.min(1, Math.max(0, b.t - .45) / (R ? 1 : 1.3)), e = k * k * (3 - 2 * k); b.x = b.x0 + (b.hx - b.x0) * e; b.y = b.floor - 14 - Math.sin(e * Math.PI) * 210; if (k >= 1) this.bst('kol'); }
    else this.bst('kol');
  };

  // ── Kor Bekçisi ── sırtındaki yanardağdan kor yağdırır, yeri çatlatır, sonra kabuğuna çekilip kayar. Duvara toslayınca başı döner
  S.kur_bekci = function (b) { b.x = 20.5 * T; };
  S.bs_bekci = function (b, dt, dx) {
    const R = this.rage(), SOL = 2 * T + b.hw, SAG = 26 * T - b.hw;
    if (b.st === 'intro') { if (b.t > 1.9) { this.bst('yagdir'); this.emit('roar', b.x, b.y - b.h); } }
    else if (b.st === 'angry') { if (b.t > .5 && b.t - dt <= .5) { this.waves(b.x, b.y, 420); this.emit('slam', b.x, b.y, { big: 1 }); } if (b.t > 1) { b.k = b.n = 0; this.bst('yagdir'); } }
    else if (b.st === 'yagdir') { b.face = Math.sign(dx) || 1; if (say(b, .5, R ? .36 : .5, R ? 6 : 4, k => { const ft = 1.5, g = 620, x = b.x, y = b.y - b.h - 60, hx = cl(this.p.x + [0, 170, -170, 60, -240, 240][k % 6], 2.6 * T, 25.4 * T); this.shots.push({ kind: 'lav', x, y, vx: (hx - x) / ft, vy: (b.floor - 30 - y) / ft - g * ft / 2, g, r: 24, bat: 1, life: 4 }); this.emit('fire', x, y); })) { b.k = 0; this.bst('catla'); } }
    else if (b.st === 'catla') { if (say(b, .2, R ? .7 : .95, R ? 3 : 2, k => { for (let i = -1; i < 2; i++) this.tuz('lavc', this.p.x + i * 220 + (k & 1 ? 90 : 0), 30, 170, R ? .7 : .86, .4); this.emit('creak', this.p.x, b.floor - 20); })) { b.k = 0; this.bst('warn'); } }
    else if (b.st === 'warn') { if (b.t < .1) b.face = Math.sign(dx) || 1; if (b.t > (R ? .55 : .75)) { this.bst('kos'); this.emit('charge', b.x, b.y); } }
    else if (b.st === 'kos') { b.x += b.face * (R ? 680 : 560) * dt; if (b.x <= SOL || b.x >= SAG) { b.x = cl(b.x, SOL, SAG); this.emit('slam', b.x + b.face * b.hw, b.y - 60, { big: 1 }); if (R && !b.n) { b.n = 1; b.face *= -1; this.bst('warn'); b.t = .12; } else { b.n = 0; this.dazeBoss(R ? 2.4 : 3); } } }
    else this.bst('yagdir');
  };

  // ── Üfürük ── şişer, karşı köşeye iter, yaprak uçurur; iki kez dalar. Üfleye üfleye nefesi biter, yere iner
  S.kur_ufuruk = function (b) { b.x = 21 * T; b.y = b.floor - 250; b.top = 1; };
  S.bs_ufuruk = function (b, dt, dx) {
    const R = this.rage(), p = this.p, hy = b.floor - 190, git = (x, y, v) => { b.x += cl(x - b.x, -v * dt, v * dt); b.y += cl(y + Math.sin(this.t * 2.4) * 16 - b.y, -460 * dt, 460 * dt); }; b.ruz = 0;
    if (b.st === 'intro') { git(21 * T, hy, 200); b.face = Math.sign(dx) || 1; if (b.t > 1.9) { this.bst('sis'); this.emit('roar', b.x, b.y - b.h); } }
    else if (b.st === 'angry') { git(b.x, hy, 0); if (b.t > .5 && b.t - dt <= .5) { this.waves(b.x, b.floor, 460); this.emit('slam', b.x, b.floor, { big: 1 }); } if (b.t > 1) { b.n = b.k = 0; this.bst('sis'); } }
    else if (b.st === 'sis') { if (b.t < .02) { b.hx = p.x > 14 * T ? 7 * T : 21 * T; this.emit('icine', b.x, b.y - 120); } git(b.hx, hy, 620); b.face = Math.sign(14 * T - b.hx) || 1; b.sis = Math.min(1, b.t / .9); if (b.t > (R ? 1 : 1.25)) { b.k = 0; this.bst('ufle'); this.emit('uf', b.x, b.y - 110); } }
    else if (b.st === 'ufle') { b.sis = Math.max(0, 1 - b.t / 2.4); git(b.hx, hy, 300); b.ruz = b.face; for (const q of this.oyuncular()) if (!q.dead) { const s = this.p; if (this.p2) this.sec(q); this.moveX(q, b.face * (q.ground ? 205 : 290) * (R ? 1.15 : 1) * dt); if (this.p2) this.sec(s); }
      if (say(b, .15, R ? .36 : .5, R ? 6 : 4, k => this.shots.push({ kind: 'yaprak', x: b.x + b.face * 90, y: b.floor - [46, 150, 46, 110, 180, 46][k % 6], vx: b.face * (R ? 560 : 470), vy: 0, g: 0, r: 20, bat: 1, life: 3.4 })) && b.t > 2.3) { b.k = 0; b.n = (b.n || 0) + 1; if (b.n >= 3) { b.n = 0; b.top = 1; this.emit('nefes', b.x, b.y - 120); this.dazeBoss(R ? 2.5 : 3.1); } else this.bst('nisan'); } }
    else if (b.st === 'nisan') { git(p.x, hy - 60, 520); b.face = Math.sign(dx) || b.face; if (b.t > (R ? .7 : .95)) { b.sx = b.x; b.sy = b.y; this.bst('dal'); this.emit('screech', b.x, b.y); } }
    else if (b.st === 'dal') { const k = Math.min(1, b.t / .42); b.x = b.sx; b.y = b.sy + (b.floor - b.sy) * k * k; if (k >= 1) { b.vy = 0; this.waves(b.x, b.floor, R ? 540 : 470); this.emit('slam', b.x, b.floor, { big: 1 }); this.bst('kalk'); } }
    else if (b.st === 'kalk') { if (b.t > .45) git(b.x, hy, 0); if (b.t > 1.05) this.bst('sis'); }
    else this.bst('sis');
  };
  const sb0 = S.stepBoss; S.stepBoss = function (dt) { if (this.murek > 0) this.murek -= dt; sb0.call(this, dt); const b = this.boss; if (b && (b.open > 0 || b.dead)) { b.ruz = b.sis = 0; if (this.L.ates && b.open > 0 && !b.temiz) { b.temiz = 1; this.shots = this.shots.filter(q => q.mine); this.tuzak.length = 0; } } else if (b) b.temiz = 0; };
})(globalThis.GB = globalThis.GB || {});
