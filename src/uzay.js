// GÜMBÜR — uzay sezonunun kuralları: yer çekimi, tavanda yürüme, köpük kask, iki kahraman, uzaylılar, silahlar, dört dövüş ve çalıntı UFO. core.js'e eklenir, DOM çağırmaz.
// p.kim: 0 kahraman, 1 bekleyen. Öteki (uz.es) arkadan gelir, canı yoktur, takılmaz; oyuncunun ayak izini biraz geriden yürür.
(function (G) {
  const T = G.T, H = G.H, S = G.Sim.prototype, K = G.TUNE, LIQ = G.LIQ, cl = (v, a, b) => v < a ? a : v > b ? b : v, ap = (v, t, d) => v < t ? Math.min(v + d, t) : Math.max(v - d, t);
  // bölge: g yer çekimi, z zıplama, hava: 0 ise köpük kask takılır
  G.UZB = { 22: { g: 1, z: 1, hava: 1 }, 23: { g: .22, z: .62, hava: 0 }, 24: { g: .42, z: .86, hava: 0 }, 25: { g: .75, z: .95, hava: 0 }, 26: { g: .85, z: .97, hava: 1 }, 27: { g: 1, z: 1, hava: 0 }, 28: { g: .86, z: 1, hava: 0 }, 29: { g: 1, z: 1, hava: 1 }, 30: { g: .8, z: .96, hava: 0 }, 31: { g: 1, z: 1, hava: 1 }, 32: { g: .3, z: .6, hava: 0 }, 33: { g: .75, z: .95, hava: 0 } };
  const HAVA = { g: 1, z: 1, hava: 1 }, bolge = (s, x) => G.UZB[s.L.tur(x)] || HAVA;
  S.yc = function (x) { return this.uz ? bolge(this, x).g : 1; }; S.zc = function (x) { return this.uz ? bolge(this, x).z : 1; };
  Object.assign(G.DEF, {
    camurlu: { hw: 34, h: 104, v: 70 }, camurlu2: { hw: 42, h: 128, v: 60 }, civik: { hw: 44, h: 72, v: 0, ai: 'kurbaga' }, civikk: { hw: 26, h: 44, v: 0, ai: 'kurbaga' }, kurt: { hw: 32, h: 140, v: 0 }, kurtk: { hw: 32, h: 140, v: 0, ai: 'kurt' },
    kabuklu: { hw: 48, h: 76, v: 64 }, kabuklu2: { hw: 48, h: 76, v: 90, ai: 'kabuklu' }, parlak: { hw: 30, h: 124, v: 50 }, kopukcu: { hw: 50, h: 100, v: 0 }, vizviz: { hw: 56, h: 62, fly: 1, ai: 'uc', bin: 1 }, vizviz2: { hw: 56, h: 62, fly: 1, ai: 'uc', bin: 1 },
  });
  for (const [k, hw, son] of [['kapsul', 34, 1], ['uydu', 44], ['mantaru', 44], ['kristalz', 46, 1], ['tencerez', 52], ['kavanozz', 34, 1], ['yumurtau', 34, 1], ['robotz', 40], ['otomatu', 44], ['konteyner', 48, 1]]) G.ZD[k] = { hw, h: G.ZH[k], son };
  Object.assign(G.BOYUT, { aysol: { hw: 80, h: 220, hp: 14 }, pehlivan: { hw: 92, h: 220, hp: 14 }, avci: { hw: 76, h: 200, hp: 14 }, zikkim: { hw: 104, h: 230, hp: 24, day: 2 } });

  // ───────── kuruluş ve iki kahraman ─────────
  S.uzKur = function (dev) { const p = this.p; this.uz = { iz: [], es: null, vakit: 0, at: 1.2, kt: 0, ses: 0 }; p.kim = dev && dev.km ? 1 : 0; p.ters = 0; p.kask = 1; p.bal = 0; p.asili = 0; if (!this.L.sahne) this.uz.es = { x: p.x - 70, y: p.y, face: 1, vx: 0, ground: true, ters: 0, run: 0, vur: 9 }; if (this.L.ucus) { p.hw = 58; p.h = 84; p.y = 7 * T; this.uz.es = null; } this.goktas = (this.L.goktaslar || []).map(g => ({ ...g, st: 1 })); };
  S.uzDon = function () { const p = this.p, u = this.uz; p.kask = 1; p.bal = p.asili = p.ters = 0; u.iz.length = 0; if (u.es) Object.assign(u.es, { x: p.x - 70, y: p.y, ters: 0, ground: true, vx: 0 }); if (this.L.ucus) { p.y = 7 * T; for (const g of this.goktas) g.st = 1; } };
  const durum0 = S.durum; S.durum = function () { const d = durum0.call(this); if (this.uz) d.km = this.p.kim; return d; };
  S.degis = function () { const p = this.p, u = this.uz; if (!u.es || p.dead || this.done || this.gec || p.ctl > 0 || p.viz > 0) return false; p.kim = p.kim ? 0 : 1; p.cift = 0; this.emit('degis', p.x, p.y - 50, { kim: p.kim }); return true; };
  S.uzOnce = function (dt, inp) {
    const p = this.p, u = this.uz, L = this.L; if (p.dead || this.done) return; if (inp.sp) this.degis();
    if (p.bal > 0) p.bal -= dt;
    // ışık sütunları: mavi tavana, pembe yere düşürür
    for (const q of L.isiklar || []) if (Math.abs(p.x - q.x) < 30 && p.ters !== q.yon) { p.ters = q.yon; p.vy = 60; p.ground = false; p.coy = 0; p.jumping = false; p.slam = 0; p.ride = null; this.emit('ters', p.x, p.y - 40, { yon: q.yon }); }
    if (p.kask <= 0 && !bolge(this, p.x).hava && (u.kt += dt) > 12) { u.kt = 0; p.kask = 1; this.emit('kver', p.x, p.y - 90); }
  };
  S.uzSonra = function (dt) {
    const p = this.p, u = this.uz, e = u.es; this.uzGuc(dt); if (this.goktas.length) this.stepGoktas(dt); if (!e) return; e.vur += dt; u.at -= dt;
    if (p.dead) return; const s = u.iz[u.iz.length - 1]; if (s && Math.hypot(s[0] - p.x, s[1] - p.y) > 260) { u.iz.length = 0; { const a = p.x - p.face * 66, d = !p.ters && Math.abs(this.L.gy(a) - p.y) < 30 ? a : p.x - p.face * 30; Object.assign(e, { x: d, y: p.y, ters: p.ters }); } this.emit('espof', p.x, p.y - 40); }
    if ((u.vakit += dt) > .0166) { u.vakit = 0; const q = u.iz[u.iz.length - 1]; if (!q || Math.abs(q[0] - p.x) > 2 || Math.abs(q[1] - p.y) > 2 || !p.ground && q[3]) u.iz.push([p.x, p.y, p.ters, p.ground, p.face, p.vy]);
      const git = u.iz.length > (this.done ? 14 : 24) || u.iz.length > 1 && !e.ground; if (git) { const k = u.iz.length > 60 ? 2 : 1; for (let i = 0; i < k; i++) { const n = u.iz.shift(); if (!n) break; e.vx = (n[0] - e.x) * 60 / k; if (Math.abs(n[0] - e.x) > .5) e.face = Math.sign(n[0] - e.x); e.x = n[0]; e.y = n[1]; e.ters = n[2]; e.ground = n[3]; e.vy = n[5]; } e.run += Math.abs(e.vx) * dt; } else { e.vx = 0; if (Math.abs(p.x - e.x) > 30) e.face = Math.sign(p.x - e.x); } }
    if (this.done) return;
    // yardım: Gonca tava atar, Zobu yanına sokulanı sersemletir
    if (u.at <= 0 && !this.boss) { let en = null, ed = 1e9; for (const o of this.ents) { if (o.st !== 'act' || o.pasif || o.d.zararsiz || o.sak) continue; const d = Math.abs(o.x - e.x), y = Math.abs((o.y - o.h / 2) - (e.y - 45)); if ((p.kim ? d < 88 && y < 80 : d > 70 && d < 420 && y < 74) && d < ed) { en = o; ed = d; } } if (en) { e.face = Math.sign(en.x - e.x) || 1; e.vur = 0; u.at = 2.8; if (p.kim) { this.stunEnt(en, e.face * 220, -340); this.emit('esvur', en.x, en.y - en.h / 2); } else { this.tavaAt(e.x, e.y - 50, e.face, 1); } } else u.at = .2; }
  };
  S.tavaAt = function (x, y, f, es) { const dev = !es && this.p.pazi > 0; this.shots.push({ kind: 'tava', mine: 1, es, dev, x: x + f * 26, y: dev ? y - 14 : y, vx: f * 800, vy: 0, g: 0, r: dev ? 46 : 24, don: f * (dev ? .62 : .74), life: dev ? 1.7 : 1.35, hx: x }); // dev sopa gücü onun elindekini de büyütür
    this.emit('tavaat', x, y); };

  // ───────── kask, sıçrama, uçuş ─────────
  S.uzKoru = function (from) { const p = this.p; if (p.viz > 0) { p.viz = 0; p.inv = 1; p.vy = -620; this.emit('vizdus', p.x, p.y); return true; } if (!(p.kask > 0) || bolge(this, p.x).hava) return false; p.kask = 0; this.uz.kt = 0; p.inv = K.inv; p.slam = 0; p.ctl = .16; p.jumping = false; p.vx = this.L.kayak ? 260 : (p.x < from ? -1 : 1) * 300; p.vy = -380; p.ground = false; this.freeze = .06; this.emit('kpat', p.x, p.ters ? p.y - 14 : p.y - 76); return true; };
  S.uzZipla = function (p) {
    if (p.bal > 0) { p.bal = 0; p.buf = 0; p.vy = -K.jump * .7; p.jumping = true; this.emit('balpat', p.x, p.y - 40); return true; }
    if (p.viz > 0) { p.buf = 0; return true; }
    if (!p.ground && this.yc(p.x) < .25 && p.air > .16) { p.buf = 0; p.vy = Math.min(p.vy, 0) * .4 - K.jump * .4; p.jumping = false; p.air = .02; this.emit('itme', p.x, p.y); return true; } // yer çekimi yokken havada kulaç
    return false;
  };
  S.uzHiz = function (dt, inp) {
    const p = this.p, L = this.L; if (p.slam) { p.bal = 0; return; }
    if (p.viz > 0) { p.vy = ap(p.vy, inp.j ? -360 : inp.d ? 380 : 20, 2600 * dt); if (p.y < 150 && p.vy < 0) p.vy = 0; if (p.y > LIQ - 90 && p.vy > 0) p.vy = -120; p.air = 1; p.ground = false; return; }
    if (p.bal > 0) { p.vy = ap(p.vy, p.y < 170 ? 0 : -190, 1800 * dt); p.vx = ap(p.vx, 0, 900 * dt); }
    if (p.asili) { if (!inp.j || !(p.el > 0)) p.asili = 0; else { p.vy = -90; p.vx = cl(p.vx, -300, 300); return; } }
    if (p.gazoz > 0 && inp.j && !p.ground && !p.jumping && p.vy > -430) { p.vy = ap(p.vy, p.y < 170 ? 40 : -430, 4200 * dt); if ((this.uz.ses -= dt) < 0) { this.uz.ses = .11; this.emit('fisir', p.x - p.face * 14, p.y - 20); } }
    for (const a of L.akimlar || []) if (p.x > a.x0 && p.x < a.x1 && p.y > a.y0 && p.y < a.y1) { if (a.vy && (p.vy > a.vy)) p.vy = ap(p.vy, a.vy, 5600 * dt); if (a.vx) p.vx = ap(p.vx, a.vx + p.vx * .5, 2400 * dt); if (a.vy) { p.ground = false; p.cift = 0; } }
  };
  S.uzYer = function (r, inp) { const p = this.p; if (r === -1 && p.el > 0 && inp.j && !p.ters && !p.asili) { p.asili = 1; this.emit('yapis', p.x, p.y - p.h); } if (p.asili && r !== -1) p.asili = 0; if (r === 1) p.bal = 0; return r; };
  // baş aşağı: dünya ters çevrilip aynı fizik çalışır, sonra yerine konur
  S.tersY = function (b, dy) { const HT = H * T; b.y = HT - (b.y - b.h); b.ters = 0; this.yt = 1; let r; try { r = this.moveY(b, dy, true); } finally { this.yt = 0; b.ters = 1; b.y = HT - b.y + b.h; } const g = this.L.gy(b.x); if (b.y > g && g < 1e4) { b.y = g; if (!r) r = -1; } return r; };
  S.bin = function (e) { const p = this.p; if (p.viz > 0) return false; e.st = 'gone'; p.viz = G.SURE.viz; p.vy = -420; p.jumping = false; p.slam = 0; p.ground = false; p.inv = Math.max(p.inv, .4); this.emit('bindi', p.x, p.y); return true; };

  // ───────── silahlar ve güçler ─────────
  S.silahli = p => p.bumer > 0 || p.yay > 0 || p.isin > 0 || p.kopukt > 0 || p.kim === 1;
  const firlat0 = S.firlat;
  S.firlat = function (p) {
    const y = p.ters ? p.y - 26 : p.y - 52;
    if (p.isin > 0) { this.shots.push({ kind: 'isin', mine: 1, x: p.x + p.face * 44, y, vx: p.face * 1250, vy: 0, g: 0, r: 14, life: .6 }); this.emit('isinat', p.x + p.face * 40, y); }
    else if (p.kopukt > 0) { this.shots.push({ kind: 'kopukm', mine: 1, x: p.x + p.face * 44, y, vx: p.face * 640, vy: -30, g: 0, r: 22, life: 1 }); this.emit('kopukat', p.x + p.face * 40, y); }
    else if (p.bumer > 0 || p.yay > 0) firlat0.call(this, p);
    else if (p.kim === 1 && !this.shots.some(s => s.kind === 'tava' && !s.es)) this.tavaAt(p.x, y, p.face, 0);
  };
  S.balonla = function (e) { if (e.st !== 'act' && e.st !== 'stun') return; e.st = 'balon'; e.t = 0; e.vx *= .1; e.act = ''; this.puan(100); this.emit('balonla', e.x, e.y - e.h / 2); };
  S.balonda = function (e, dt) { e.y -= 130 * dt; e.x += Math.sin(e.t * 5) * 30 * dt; if (e.t > 1.25) { this.addCombo(e); this.poof(e); this.emit('balpat', e.x, e.y - e.h / 2); } };
  const hit0 = S.hitbox; S.hitbox = function () {
    hit0.call(this); if (!this.uz) return; const p = this.p, u = this.uz, f = p.face;
    if (p.tokmak > 0 && p.simsek !== this.swing) { const Q = this.ents.filter(e => e.st === 'act' && !e.sak && Math.hypot(e.x - p.x, e.y - p.y) < 340).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x)).slice(0, 3); if (Q.length) { p.simsek = this.swing; let x = p.x + f * 60, y = p.y - 80; for (const e of Q) { this.emit('simsek', x, y, { x2: e.x, y2: e.y - e.h / 2 }); x = e.x; y = e.y - e.h / 2; this.stunEnt(e, Math.sign(e.x - p.x) * 200, -300); } } }
    for (const q of this.ficilar || []) if (q.st === 1 && Math.abs(q.x - p.x - f * 50) < 74 && Math.abs(q.y - p.y) < 90) { q.st = 0; q.t = 0; this.yaglar.push({ x: cl(q.x + f * 110, 3 * T, 25 * T), y: q.y, w: 104, t: 0 }); this.emit('fici', q.x, q.y - 30); }
  };
  S.uzGuc = function (dt) {
    const p = this.p, u = this.uz; if (p.dead) return;
    if (p.yorunge > 0) { u.ya = (u.ya || 0) + dt * 5.4; const x = u.yx = p.x + Math.cos(u.ya) * 96, y = u.yy = p.y - 42 + Math.sin(u.ya) * 74; for (const e of this.ents) if (e.st === 'act' && !e.sak && Math.abs(e.x - x) < e.hw + 20 && y > e.y - e.h - 20 && y < e.y + 16) { this.stunEnt(e, Math.sign(e.x - p.x) * 240, -340); this.emit('thud', x, y); } for (const s of this.shots) if (!s.mine && s.kind !== 'dalga' && Math.hypot(s.x - x, s.y - y) < s.r + 26) { s.life = 0; this.emit('pop', s.x, s.y, { kind: s.kind }); } const b = this.boss; if (b && b.open > 0 && (b.yo = (b.yo || 0) - dt) < 0 && Math.abs(b.x - x) < b.hw + 16 && y > b.y - b.h) { b.yo = .8; this.hitBoss(1); } }
    for (const f of this.foods) { if (f.got || f.hidden) continue; const dx = p.x - f.x, dy = p.y - 40 - f.y, d = Math.hypot(dx, dy) || 1; if (p.cekim > 0 && d < 430 && !f.kind.startsWith('dev')) f.mik = 1; if (f.mik) { const v = Math.min(d, 1000 * dt); f.x += dx / d * v; f.y += dy / d * v; f.vy = 0; } }
    for (const s of this.shots) if (s.kind === 'tava') for (const f of this.foods) if (!f.got && !f.kind.startsWith('dev') && Math.abs(f.x - s.x) < 46 && Math.abs(f.y - s.y) < 52) { if (f.hidden) { f.hidden = false; f.pop = 1; f.vy = -200; f.vx = 0; f.t = 0; this.emit('secret', f.x, f.y); this.puan(200); } f.mik = 1; }
  };

  // ───────── uzaylılar ─────────
  const stun0 = S.stunEnt; S.stunEnt = function (e, vx, vy) {
    stun0.call(this, e, vx, vy); if (!this.uz) return; e.sak = 0; e.tav = 0; if (e.d.v === 0 && e.tur === 'kurt') e.act = '';
    if (e.type === 'civik') { e.st = 'gone'; this.emit('bolundu', e.x, e.y - 30); for (const s of [-1, 1]) { const q = this.mkEnt({ type: 'civikk', x: e.x + s * 16, y: e.y - 8 }, this.ents.length); q.act = 'hop'; q.hv = s * 210; q.vy = -560; q.t = 0; q.dustu = 1; q.sars = 0; this.ents.push(q); } }
  };
  S.ai_camurlu = S.ai_camurlu2 = function (e, dt, dx, dy) { e.pasif = this.kilik === 'marsli'; if (e.pasif) { if (Math.abs(dx) < 150) { this.walk(e, dt, 0); e.face = Math.sign(dx) || 1; if (!e.sel) { e.sel = 1; this.emit('selam', e.x, e.y - e.h - 10); } } else if (this.walk(e, dt, e.d.v)) e.face *= -1; } else this.ai_pit(e, dt, dx, dy); };
  // krater kurdu: çukurunda saklanır, yaklaşınca toz kalkar, fırlar; yorulunca geri sürünür
  S.ai_kurt = function (e, dt, dx, dy) {
    if (e.sak == null) e.sak = 1;
    if (e.act === 'warn') { if ((e.tz = (e.tz || 0) - dt) < 0) { e.tz = .12; this.emit('toz', e.x, e.by); } if (e.t > this.ara(.62, .42)) { e.sak = 0; e.y = e.by; e.vy = -900; e.hv = cl(dx * .9, -260, 260); e.act = 'hop'; e.t = 0; e.face = Math.sign(dx) || 1; this.emit('kurtcik', e.x, e.y); } }
    else if (e.act === 'hop') { e.vy += 2000 * dt; const g = this.L.gy(e.x + e.hv * dt * 6); if (g > 1e4 || this.moveX(e, e.hv * dt)) e.hv = 0; const r = this.moveY(e, e.vy * dt); if (r === -1) e.vy = 0; if (r === 1 && e.t > .1) { e.vy = 0; e.act = 'rest'; e.t = 0; } }
    else if (e.act === 'rest') { this.walk(e, dt, 0); e.face = Math.sign(dx) || 1; if (e.t > this.ara(1, .6)) { e.act = 'don'; e.t = 0; } }
    else if (e.act === 'don' || !e.sak) { e.act = 'don'; const d = e.bx - e.x; if (Math.abs(d) > 8 && e.t < 5) { e.face = Math.sign(d); this.walk(e, dt, 120); } else { e.sak = 1; e.act = ''; e.t = 0; e.x = e.bx; this.emit('toz', e.x, e.by); } }
    else { e.x = e.bx; e.y = e.by + e.h + 20; e.vx = e.vy = 0; if (e.t > this.ara(.9, .5) && Math.abs(dx) < 230 && Math.abs(this.p.y - e.by) < 220) { e.act = 'warn'; e.t = 0; this.emit('creak', e.x, e.by); } }
  };
  // kabuklu: tavanda gezer; altına gelene bırakır kendini, yerde ağır ağır yürür
  S.ai_kabuklu = function (e, dt, dx, dy) {
    if (!e.tav) { if (e.act === 'dus') { e.vy += 2300 * dt; if (this.moveY(e, e.vy * dt) === 1) { e.vy = 0; e.act = ''; e.t = 0; this.emit('slam', e.x, e.y); } return; } return this.ai_dik(e, dt, dx, dy); }
    const ty = Math.floor((e.y - e.h - 8) / T), v = e.d.v, nx = e.x + e.face * (e.hw + 6), cx = Math.floor(nx / T);
    if (e.act === 'warn') { e.sx = Math.sin(e.t * 60) * 2; if (e.t > this.ara(.5, .34)) { e.tav = 0; e.act = 'dus'; e.t = 0; e.vy = 60; this.emit('ip', e.x, e.y); } return; }
    if (!this.gsolid(cx, ty) || this.gsolid(cx, Math.floor((e.y - e.h / 2) / T)) || Math.abs(nx - e.bx) > 5 * T) e.face *= -1; else e.x += e.face * v * dt; e.vx = e.face * v;
    if (!this.p.ters && e.t > .6 && Math.abs(dx) < 96 && dy > 40 && dy < 560) { e.act = 'warn'; e.t = 0; this.emit('creak', e.x, e.y); }
  };
  S.ai_parlak = function (e, dt, dx, dy) {
    e.pasif = this.kilik === 'memur'; const gor = !e.pasif && Math.abs(dx) < this.ara(460, 600) && Math.abs(dy) < 110;
    if (e.act === 'warn') { this.walk(e, dt, 0); if (e.t > this.ara(.62, .42)) { this.shots.push({ kind: 'zirt', x: e.x + e.face * 60, y: e.y - 62, vx: e.face * this.ara(520, 640), vy: 0, g: 0, r: 15, bat: 1, life: 1.6 }); this.emit('zirt', e.x + e.face * 60, e.y - 62); e.n++; if (e.n < (this.zor > .5 ? 2 : 1)) { e.t = .3; } else { e.act = 'rest'; e.t = 0; e.n = 0; } } }
    else if (e.act === 'rest') { this.walk(e, dt, 0); if (e.t > this.ara(1.3, .8)) { e.act = ''; e.t = 0; } }
    else if (gor && e.ground && e.t > .3) { e.face = Math.sign(dx) || 1; e.act = 'warn'; e.t = 0; this.emit('bip', e.x, e.y - 100); }
    else if (this.walk(e, dt, e.d.v)) e.face *= -1;
  };
  S.ai_kopukcu = function (e, dt, dx, dy) {
    this.walk(e, dt, 0); if (Math.abs(dx) > 12) e.face = Math.sign(dx);
    if (e.act === 'warn') { if (e.t > .5) { e.act = ''; e.t = 0; const x = e.x + e.face * 74, y = e.y - 70, d = Math.hypot(this.p.x - x, this.p.y - 40 - y) || 1; this.shots.push({ kind: 'kop', x, y, vx: (this.p.x - x) / d * 230, vy: (this.p.y - 40 - y) / d * 230, g: 0, r: 26, bat: 1, life: 3.2 }); this.emit('kopukat', x, y); } }
    else if (Math.abs(dx) < 560 && Math.abs(dy) < 330 && e.t > this.ara(2.1, 1.5)) { e.act = 'warn'; e.t = 0; }
  };
  // zararsız atışlar: baloncuk içine alır, boya ve çorba arkadaştan gelir, onlara vurulur
  const shots0 = S.stepShots; S.stepShots = function (dt) {
    if (this.uz) { const p = this.p; for (const s of this.shots) { if (s.mine) { if (s.kind === 'kop') for (const e of this.ents) if (e.st === 'act' && !e.sak && Math.abs(e.x - s.x) < e.hw + s.r && s.y > e.y - e.h - s.r && s.y < e.y + s.r) { this.balonla(e); s.life = 0; break; } continue; }
      if (s.kind === 'kop') { if (!p.dead && !p.viz && Math.abs(p.x - s.x) < p.hw + s.r - 4 && s.y + s.r > p.y - p.h && s.y - s.r < p.y) { s.life = 0; s.y = 9e4; if (!(p.bal > 0) && !p.slam && !p.ters) { p.bal = 1.7; p.vy = -120; p.ground = false; p.ride = null; this.emit('balona', p.x, p.y - 40); } } }
      else if (s.kind === 'boya' || s.kind === 'corba') { s.zar = 1; } } }
    const Z = this.uz ? this.shots.filter(s => s.zar && !s.mine) : []; if (Z.length) { this.shots = this.shots.filter(s => !Z.includes(s)); shots0.call(this, dt); for (const s of Z) { s.life -= dt; s.vy += s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.y > this.L.gy(s.x) - 8) { s.life = 0; this.emit('pop', s.x, s.y - 8, { kind: s.kind }); } if (s.life > 0) this.shots.push(s); } } else shots0.call(this, dt);
  };

  // ───────── dövüşler ─────────
  const say = (b, bas, ara, N, f) => { const k = Math.floor((b.t - bas) / ara); if (b.t > bas && k >= (b.k || 0) && k < N) { b.k = k + 1; f(k); } return b.t > bas + N * ara; };
  // arkadaşın fırlattığı: oyuncunun önüne düşer, sopayla canavara yollanır
  S.esAt = function (kind, dt, ara) { const b = this.boss, u = this.uz, p = this.p, e = u.es || this.p2 && this.esYeri(p); b.ea = (b.ea == null ? 1.6 : b.ea) - dt; if (b.ea > 0 || p.dead || !e) return; b.ea = ara; const ft = .8, g = 1000, x = e.x, y = e.y - 90, hx = p.x + (Math.sign(b.x - p.x) || 1) * 34; e.vur = 0; this.shots.push({ kind, x, y, vx: cl((hx - x) / ft, -620, 620), vy: (p.y - 62 - y) / ft - g * ft / 2, g, r: 24, bat: 1, zar: 1, life: 2.4 }); this.emit('esat', x, y, { kind }); };

  // ── Ay Solucanı ── dört kraterden girip çıkar, tozu nereden çıkacağını söyler; peynir tükürür, sonunda krateri dar gelir, sıkışır
  const KR = [6.5, 11.5, 17, 22].map(x => x * T);
  S.kur_aysol = function (b) { b.krater = KR; b.x = KR[2]; b.yuk = 1; b.nk = 2; };
  S.bs_aysol = function (b, dt, dx) {
    const R = this.rage(), F = b.floor, gom = y => { b.yuk = y; b.y = F + (1 - y) * (b.h + 12); }; b.gizli = b.yuk < .5 ? 1 : 0; b.arka = b.yuk < .35 ? 1 : 0;
    if (b.st === 'intro') { gom(Math.min(1, b.t * 2)); if (b.t > 1.7) { this.bst('dal'); this.emit('roar', b.x, F - 160); } }
    else if (b.st === 'angry') { gom(1); if (b.t > .7) { b.n = 0; this.bst('dal'); } }
    else if (b.st === 'dal') { gom(Math.max(0, 1 - b.t * 3.4)); if (b.t > .32) { let en = 0; KR.forEach((x, i) => { if (Math.abs(x - this.p.x) < Math.abs(KR[en] - this.p.x)) en = i; }); const q = (this.t * 7.13) % 1; b.hk = q < .62 ? en : (en + (q < .8 ? 1 : 3)) % 4; if (b.hk === b.nk) b.hk = (b.hk + 1) % 4; b.x0 = b.x; this.bst('gez'); } }
    else if (b.st === 'gez') { gom(0); const S_ = R ? .8 : 1.15, k = Math.min(1, b.t / S_); b.x = b.x0 + (KR[b.hk] - b.x0) * k; if ((b.tz = (b.tz || 0) - dt) < 0) { b.tz = .07; this.emit('toz', b.x, F); } if (k >= 1) { b.nk = b.hk; this.bst('uyar'); this.emit('creak', b.x, F); } }
    else if (b.st === 'uyar') { gom(0); if ((b.tz = (b.tz || 0) - dt) < 0) { b.tz = .05; this.emit('toz', b.x + (this.t * 97 % 90) - 45, F, { big: 1 }); } if (b.t > (R ? .5 : .68)) { this.bst('cik'); b.face = Math.sign(dx) || 1; this.emit('slam', b.x, F, { big: 1 }); if (R) this.waves(b.x, F, 460); } }
    else if (b.st === 'cik') { gom(Math.min(1, b.t * 6)); if (b.t > .45) { b.k = 0; this.bst('tukur'); } }
    else if (b.st === 'tukur') { gom(1); b.face = Math.sign(dx) || 1; if (say(b, .15, R ? .34 : .46, R ? 4 : 3, () => this.at('peynir', b.x + b.face * 60, F - 150, 1.15, { g: 900 }))) { b.k = 0; b.n = (b.n || 0) + 1; if (b.n >= 2) { b.n = 0; this.dazeBoss(R ? 2.6 : 3.2); this.emit('sikisti', b.x, F - 60); } else this.bst('dal'); } }
    else this.bst('dal');
    b.gizli = b.yuk < .5 ? 1 : 0; b.arka = b.yuk < .35 ? 1 : 0;
  };

  // ── Mars Pehlivanı ── koşup üstüne gelir; yağ fıçısını önüne dökersen kayar, yere serilir
  S.kur_pehlivan = function (b) { this.ficilar = [9, 19].map(x => ({ x: x * T, y: b.floor, st: 1, t: 0 })); this.yaglar = []; b.x = 23 * T; b.n = 0; };
  S.pehlivanCevre = function (dt) { for (const q of this.ficilar) if (!q.st && (q.t += dt) > 7) { q.st = 1; this.emit('espof', q.x, q.y - 30); } for (const y of this.yaglar) y.t += dt; this.yaglar = this.yaglar.filter(y => y.t < 13); const p = this.p; if (p.ground && this.yaglar.some(y => Math.abs(y.x - p.x) < y.w)) p.vx *= 1 + .9 * dt; };
  S.bs_pehlivan = function (b, dt, dx) {
    const R = this.rage(), SOL = 2 * T + b.hw, SAG = 26 * T - b.hw; b.arka = b.st === 'kay' ? 1 : 0; // kayarken çarpmaz
    if (b.st === 'intro') { if (b.t > 1.8) { this.bst('warn'); this.emit('roar', b.x, b.y - b.h); } }
    else if (b.st === 'angry') { if (b.t < .02) { b.vy = -980; b.vx = (b.x > 14 * T ? -1 : 1) * 430; } if (this.fall(b, dt) && b.t > .1) { this.waves(b.x, b.y, 460); this.emit('slam', b.x, b.y, { big: 1 }); b.n = 0; this.bst('idle'); } }
    else if (b.st === 'warn') { if (b.t < .1) b.face = Math.sign(dx) || 1; if (b.t > (R ? .62 : .85)) { this.bst('run'); this.emit('charge', b.x, b.y); } }
    else if (b.st === 'run') {
      b.x += b.face * (R ? 660 : 540) * dt; const y = this.yaglar.find(q => Math.abs(q.x - b.x) < q.w * .8);
      if (y) { y.t = 99; this.bst('kay'); b.vx = b.face * 760; this.emit('kay', b.x, b.y - 90, { big: 1 }); } else if (b.x <= SOL || b.x >= SAG) { b.x = cl(b.x, SOL, SAG); this.emit('slam', b.x, b.y, { big: 1 }); b.n++; if (b.n >= 3) { b.n = 0; this.dazeBoss(1.8); } else this.bst('idle'); }
    } else if (b.st === 'kay') { b.x += b.vx * dt; b.vx *= 1 - 1.1 * dt; if (b.x <= SOL || b.x >= SAG || b.t > 1.1) { b.x = cl(b.x, SOL, SAG); b.n = 0; this.emit('slam', b.x, b.y, { big: 1 }); this.dazeBoss(R ? 3 : 3.6); } }
    else if (b.st === 'idle') { b.face = Math.sign(dx) || 1; if (b.t > (R ? .4 : .7)) { if (b.z = !b.z) { b.vy = -1080; b.vx = cl(dx / .85, -460, 460); this.bst('hop'); this.emit('jump', b.x, b.y); } else this.bst('warn'); } }
    else if (b.st === 'hop') { if (this.fall(b, dt)) { this.waves(b.x, b.y, R ? 520 : 440); this.emit('slam', b.x, b.y, { big: 1 }); this.bst('warn'); } }
    else this.bst('warn');
  };

  // ── Koleksiyoncu ── bukalemun: görünmeden dolaşır, dilini uzatır, ağ atar. Arkadaşının attığı boyayı üstüne yolla, görünür ve şaşırır
  S.kur_avci = function (b) { b.sakli = 0; b.x = 20 * T; };
  S.bs_avci = function (b, dt, dx) {
    const R = this.rage(); if (b.st !== 'intro' && b.st !== 'angry') this.esAt('boya', dt, R ? 3.4 : 4);
    b.arka = 1; b.face = b.st === 'gez' ? b.face : Math.sign(dx) || 1;
    if (b.st === 'intro') { b.sakli = b.t > 1.3 ? 1 : 0; if (b.t > 1.9) { this.bst('gez'); this.emit('kayboldu', b.x, b.y - 120); } }
    else if (b.st === 'angry') { b.sakli = b.t > .5 ? 1 : 0; if (b.t > .5 && b.t - dt <= .5) this.emit('kayboldu', b.x, b.y - 120); if (b.t > .9) this.bst('gez'); }
    else if (b.st === 'gez') { b.sakli = 1; if (b.t < .02 || b.hx == null) { const u = (this.t * 5.7) % 1; b.hx = cl(this.p.x + (u < .5 ? -1 : 1) * (300 + u * 260), 4 * T, 24 * T); if (Math.abs(b.hx - this.p.x) < 180) b.hx = this.p.x > 14 * T ? 5 * T : 23 * T; } const d = b.hx - b.x; b.face = Math.sign(d) || 1; b.x += cl(d, -330 * dt, 330 * dt); if ((b.tz = (b.tz || 0) - dt) < 0 && Math.abs(d) > 9) { b.tz = .26; this.emit('ayakizi', b.x, b.y); } if (Math.abs(d) < 8 || b.t > 2.4) { b.hx = null; b.k = 0; this.bst(b.sira ? 'dil' : 'ag'); b.sira = !b.sira; } }
    else if (b.st === 'ag') { b.sakli = b.t < .3 ? 1 : .5; if (say(b, .55, R ? .42 : .56, R ? 4 : 3, () => this.at('ag', b.x + b.face * 70, b.y - 150, .95, { bat: 0 }))) { b.k = 0; this.bst('gez'); } }
    else if (b.st === 'dil') { b.sakli = .5; if (b.t < .02) { this.tuzak.push({ kind: 'dil', x: b.x + b.face * 235, y: b.y - 52, x0: b.x + b.face * 50, w: 185, h: 66, uy: R ? .62 : .82, sure: .3, t: 0, dir: b.face }); this.emit('bip', b.x, b.y - 150); } if (b.t > 1.5) this.bst('gez'); }
    else this.bst('gez');
  };

  // ── Kral Zıkkım ── tahtından kalkmaz: yutar gibi içine çeker, çatal bıçak yağdırır, odayı ters çevirir. Çorbayı ağzına yolla
  S.kur_zikkim = function (b) { b.x = 22.6 * T; b.serbest = 1; b.face = -1; this.p.ters = 0; };
  S.bs_zikkim = function (b, dt, dx) {
    const R = this.rage(), p = this.p; b.face = -1; if (b.st !== 'intro' && b.st !== 'angry') this.esAt('corba', dt, R ? 2.9 : 3.3);
    if (b.st === 'intro') { if (b.t > 1.9) { this.bst('tabak'); this.emit('roar', b.x, b.y - b.h); } }
    else if (b.st === 'angry') { if (b.t < .02) { p.vx = -640; p.ctl = .35; p.inv = Math.max(p.inv, .3); this.emit('gegir', b.x - 80, b.y - 150); } if (b.t > .5 && b.t - dt <= .5) this.waves(b.x - 60, b.y, 480); if (b.t > .9) { b.k = 0; this.bst(R && !b.trs ? 'ters' : 'tabak'); } }
    else if (b.st === 'tabak') { if (say(b, .4, R ? .34 : .46, R ? 5 : 4, k => this.at(k & 1 ? 'catalf' : 'kasikf', b.x - 90, b.y - 190, 1.05))) { b.k = 0; this.bst('cek'); this.emit('cekis', b.x - 90, b.y - 120); } }
    else if (b.st === 'cek') { b.cek = b.t > .5 && b.t < (R ? 2.9 : 2.5) ? 1 : 0; if (b.cek && !p.dead) { const f = (p.ground ? 235 : 330) * (R ? 1.12 : 1); this.moveX(p, f * dt); } if (b.t > (R ? 3.1 : 2.7)) { b.k = 0; this.bst('capkin'); } }
    else if (b.st === 'capkin') { if (say(b, .2, R ? .8 : 1, R ? 3 : 2, k => { for (let i = -1; i < 2; i++) this.tuz('catal', p.x + i * 210 + (k & 1 ? 70 : 0), 30, 150, R ? .66 : .82, .36); this.emit('bip', p.x, b.y - 240); })) { b.k = 0; if (R && (b.ts = !b.ts)) this.bst('ters'); else this.bst('tabak'); } }
    else if (b.st === 'ters') { b.trs = 1; if (b.t < .02) this.emit('tersuyar', 14 * T, b.y - 330); if (b.t > .8 && b.t - dt <= .8) { p.ters = 1; p.vy = 60; p.ground = false; p.slam = 0; this.emit('ters', p.x, p.y, { yon: 1 }); } if (b.t > 1.3) say(b, 1.3, .55, 4, k => this.shots.push({ kind: k & 1 ? 'catalf' : 'kasikf', x: b.x - 90, y: 3 * T + 46 + (k % 3) * 34, vx: -430, vy: 0, g: 0, r: 22, bat: 1, life: 4 })); if (b.t > 4.4) { b.k = 0; p.ters = 0; p.vy = 60; p.ground = false; this.emit('ters', p.x, p.y, { yon: 0 }); this.bst('tabak'); } }
    else { b.k = 0; this.bst('tabak'); }
    if (b.st !== 'cek') b.cek = 0;
  };
  const sb0 = S.stepBoss; S.stepBoss = function (dt) { const b = this.boss, p = this.p; sb0.call(this, dt); const o = b.acik; b.acik = b.open > 0; // sersemlediği an bir kez
     if (!this.uz || b.dead || this.done) { if (b.dead) { b.sakli = 0; b.yuk = 1; if (p.ters) { p.ters = 0; } } return; } if (b.type === 'pehlivan') this.pehlivanCevre(dt); if (b.open > 0) { b.cek = 0; if (!o) { this.shots = this.shots.filter(q => q.mine); this.tuzak.length = 0; if (b.type === 'avci') { b.sakli = 0; b.hx = null; this.emit('boyandi', b.x, b.y - 130); } if (b.type === 'aysol') { b.yuk = 1; b.y = b.floor; b.gizli = 0; } if (p.ters) { p.ters = 0; p.vy = 60; p.ground = false; this.emit('ters', p.x, p.y, { yon: 0 }); } } if (b.type === 'avci') b.arka = 0; } };

  // ───────── eve dönüş: çalıntı UFO ─────────
  S.stepGoktas = function (dt) { for (const g of this.goktas) { if (g.st !== 1 || Math.abs(g.x - this.p.x) > 1600) continue; g.a = (g.a || 0) + dt * (g.va || .8); g.x += (g.vx || 0) * dt; g.y = g.by + Math.sin(this.t * (g.f || 1) + g.x0) * (g.s || 0); if (this.L.ucus && !this.p.dead && !this.done && Math.abs(this.p.x - g.x) < this.p.hw + g.r - 14 && Math.abs(this.p.y - 42 - g.y) < 34 + g.r - 12) { this.hurt(g.x); g.st = 0; this.emit('taspat', g.x, g.y); } } };
  S.stepUcus = function (dt, inp) {
    const p = this.p, L = this.L, k = p.x / T / L.W; p.inv -= dt; p.ctl -= dt; p.hbuf -= dt; p.atk += dt; p.ye += dt; p.tonk += dt; p.ground = false; p.air = 1; p.face = 1; for (const q in G.SURE) if (p[q] > 0 && (p[q] -= dt) <= 0) { p[q] = 0; this.emit('gucbitti', p.x, p.y - 90, { g: q }); }
    if (this.done) { p.vx = ap(p.vx, L.goal && p.x < L.goal.x + 90 ? 140 : 0, 400 * dt); p.vy = ap(p.vy, 0, 400 * dt); p.x = Math.min(p.x + p.vx * dt, L.W * T - 80); return; }
    const hz = (330 + 110 * Math.min(1, k * 1.2)) * (p.biber > 0 ? 1.25 : 1) + (inp.r ? 130 : 0) - (inp.l ? 140 : 0); p.vx = ap(p.vx, p.ctl > 0 ? hz * .5 : hz, 900 * dt);
    p.vy = ap(p.vy, inp.j ? -400 : inp.d ? 480 : 215, (inp.j ? 1900 : 1300) * dt); p.x += p.vx * dt; p.y += p.vy * dt; const g = Math.min(H * T - 70, L.gy(p.x) - 26, L.gy(p.x + 90) - 26); if (p.y > g) { p.y = g; p.vy = Math.min(p.vy, -160); } if (p.y < 130) { p.y = 130; p.vy = Math.max(p.vy, 40); } p.run += p.vx * dt;
    if (p.hbuf > 0 && p.atk > .7) { p.atk = 0; p.hbuf = 0; this.emit('kornau', p.x + 60, p.y - 50); for (const e of this.ents) if (e.st === 'act' && e.x - p.x > -160 && e.x - p.x < 440 && Math.abs(e.y - p.y) < 210) { this.launch(e, 700, -260); this.addCombo(e); } for (const t of this.goktas) if (t.st === 1 && t.r < 50 && t.x - p.x > -60 && t.x - p.x < 400 && Math.abs(t.y - p.y + 40) < 150) { t.st = 0; this.puan(100); this.emit('taspat', t.x, t.y); this.foods.push({ x: t.x, y: t.y, kind: L.yemek(1, t.x / T | 0), r: 46, got: 0, t: 0, pop: 1, vy: -200, vx: 200, home: 1 }); } for (const s of this.shots) if (!s.mine && s.x > p.x - 60 && s.x < p.x + 420) s.life = 0; }
    this.cps.forEach((c, i) => { if (!c.on && c.x < p.x) { c.on = 1; if (i > this.cp) this.cp = i; if (!this.sert) p.hp = Math.min(p.maxHp, p.hp + 1); this.emit('cp', c.x, p.y - 90); } });
    // filo: arkadan ışın çizer, önce ince çizgiyle nişan alır
    const f = L.filo; if (f && p.x > f[0] * T && p.x < f[1] * T) { this.fl = (this.fl == null ? 1.4 : this.fl) - dt; if (this.fl < 0) { this.fl = this.ara(3, 2.3); this.tuzak.push({ kind: 'isinb', x: p.x, y: p.y + 4, w: 1100, h: 54, uy: 1.05, sure: .34, t: 0, git: 1 }); this.emit('bip', p.x, p.y - 100); } } for (const q of this.tuzak) if (q.git) q.x = p.x;
    if (L.goal && p.x > L.goal.x - 40) this.win();
  };
})(globalThis.GB = globalThis.GB || {});
