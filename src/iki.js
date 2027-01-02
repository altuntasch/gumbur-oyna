// GÜMBÜR — iki kişilik oyun: aynı ekranda iki kahraman. core.js'e eklenir, DOM çağırmaz. G.IKI açıkken kurulan bölüm iki kişiliktir; kapalıyken buradaki hiçbir şey çalışmaz.
// p1 taş kırar, p2 havada bir daha zıplar; ikisi de elindekiyle vurur. Adımın içinde this.p o an sırası gelendir, adım bitince hep p1'dir.
// Canlar, yemek ve puan ortak; kalpler ayrı. Biri bayılınca öteki ayaktaysa birazdan onun yanında kalkar. İkisi birden bayılırsa bir can gider.
// Tek araçlı bölümlerde (kazan, tava, UFO) ikinci oyuncu kurulmaz: this.ortak, iki kol aynı aracı kullanır.
(function (G) {
  const T = G.T, S = G.Sim.prototype, K = G.TUNE, BOS = { l: 0, r: 0, d: 0, j: 0 }, KALK = G.KALK = 4; // KALK: bayılan kaç saniyede kalkar
  S.ikiKur = function () {
    const L = this.L; if (L.kayak || L.ucus) { this.ortak = 1; return; }
    const A = this.p1 = this.p; A.kim = 0; A.no = 0; A.bj = 0; A.son = 0; const B = this.p2 = { ...A, no: 1, kim: 1 };
    A._ = this.sakla({}); if (this.uz) { this.uz.es = null; } B._ = { swing: 1e6, dw: 0, safe: { ...this.safe }, uz: this.uz && { iz: [], es: null, vakit: 0, at: 1.2, kt: 0, ses: 0 } };
    this.yanyana(); this.ipT = 0; this.lider = A;
  };
  // her oyuncunun kendi sayaçları: vuruş numarası, aşağı tuşu, güvenli yer, kask ve kuvvet süresi
  S.sakla = function (o) { o.swing = this.swing; o.dw = this.dw; o.safe = this.safe; o.uz = this.uz; return o; };
  S.sec = function (p) { if (this.p !== p) { this.sakla(this.p._); const o = p._; this.swing = o.swing; this.dw = o.dw; this.safe = o.safe; this.uz = o.uz; this.p = p; } this.held = p.bj; return p; };
  S.oteki = function (p) { return p === this.p1 ? this.p2 : this.p1; };
  S.yakin = function (x, y) { const A = this.p1, B = this.p2; return this.sec(A.dead ? B.dead ? A : B : B.dead || Math.hypot(A.x - x, A.y - y) <= Math.hypot(B.x - x, B.y - y) ? A : B); };
  S.esYeri = function (p) { const q = this.oteki(p); return q.dead ? { x: p.x - (p.x > 8 * T ? 200 : -200), y: p.y } : q; }; // dövüşte boyayı ve çorbayı öteki atar
  // q'nun yanına koyar: duvara girmez, boşluğa düşmez
  S.koy = function (p, q) { const d = q.face > 0 ? -44 : 44; p.x = q.x; p.y = q.y; p.ride = null; if (!q.ters) { this.moveX(p, d); if (Math.abs(this.L.gy(p.x) - this.L.gy(q.x)) > 30) p.x = q.x; } Object.assign(p, { vx: 0, vy: 0, ground: q.ground, face: q.face, slam: 0, ctl: 0, atk: 9, jumping: false, ters: q.ters || 0, bal: 0, asili: 0, viz: 0, air: 0 }); (p === this.p ? this : p._).safe = { ...(q === this.p ? this : q._).safe }; };
  S.yanyana = function () { this.koy(this.p2, this.p1); };
  S.cagir = function (p) { const q = this.oteki(p); if (p.dead || q.dead || this.gec || this.done || Math.hypot(p.x - q.x, p.y - q.y) < 90) return false; this.emit('espof', p.x, p.y - 40); this.koy(p, q); p.inv = Math.max(p.inv, .8); this.emit('espof', p.x, p.y - 40); this.emit('geldim', p.x, p.y - 120, { kim: p.kim }); return true; };
  S.dirilt = function (p, hp) { const q = this.oteki(p); p.dead = 0; p.bek = 0; this.koy(p, q); p.hp = Math.min(p.maxHp, hp); p.inv = 2; p.kask = 1; this.emit('kalkti', p.x, p.y - 60, { kim: p.kim }); };
  const die0 = S.die; S.die = function () { if (!this.p2) return die0.call(this); const p = this.p, q = this.oteki(p), yan = !q.dead && !this.mac, h = this.hak; die0.call(this); if (yan) { this.hak = h; p.bek = KALK * (this.sert ? 1.6 : this.kolay ? .7 : 1); } };
  const odul0 = S.odul; S.odul = function (k, f) { odul0.call(this, k, f); if (!this.p2) return; const p = this.p, q = this.oteki(p); if (k === 'kalp') q.hp = q.dead ? q.hp : q.maxHp; else if (G.SURE[k] && !q.dead) q[k] = G.SURE[k]; }; // güç ikisine birden gelir, kimse kapışmaz
  const isin0 = S.isinla; S.isinla = function (i) { const ok = isin0.call(this, i); if (ok && this.p2) { if (this.p2.dead) this.dirilt(this.p2, 2); else this.koy(this.p2, this.p1); this.p2.inv = 1.2; } return ok; };
  const resp0 = S.respawn; S.respawn = function () { if (!this.p2) return resp0.call(this); const A = this.sec(this.p1), B = this.p2; resp0.call(this); A.bek = B.bek = 0; B.dead = 0; for (const k in G.SURE) B[k] = 0; B.hp = B.maxHp; B.cift = 0; if (this.uz) { this.sec(B); this.uzDon(); this.sec(A); } this.koy(B, A); B.inv = 1.5; };
  const kapi0 = S.kapi; S.kapi = function (bak) { if (!bak || !this.p2) return kapi0.call(this); const k = kapi0.call(this); if (k) return k; this.sec(this.p2); const k2 = kapi0.call(this); this.sec(this.p1); return k2; };
  const mac0 = S.macBasla; S.macBasla = function (k) { mac0.call(this, k); if (this.p2 && !this.p2.dead) Object.assign(this.p2, { x: 5 * T, y: this.L.gy(5 * T), vx: 0, vy: 0 }); };
  S.ikisiDe = function () { return this.p2 ? !!(this.p1.dead && this.p2.dead) : !!this.p.dead; }; // ikisi de bayıldı mı

  S.baygin = function (p, dt) {
    const q = this.oteki(p); p.dead += dt; if (p.dead < 1.25) { p.vy += 2200 * dt; p.y += p.vy * dt; }
    if (q.dead) { if (p === this.p1 && p.dead > 1.25 && q.dead > 1.25) { if (this.hak > 0) this.respawn(); else if (!this.bitti) { this.bitti = 1; this.emit('bitti', p.x, p.y); } } return; }
    if (p.dead > 1.25 && (p.bek -= dt) <= 0 && (q.ground || q.viz > 0 || q.asili) && !this.gec && !this.done) this.dirilt(p, this.sert ? 1 : 2);
  };
  // ekran ikisini birden tutar: çok ayrılınca geride kalan birazdan öndekinin yanına gelir. Son tuşa basan öndedir, ikisi de koşuyorsa yolda ileride olan
  S.ip = function (dt) {
    const A = this.p1, B = this.p2, [w, h] = this.gor || [1000, 540]; if (A.dead || B.dead || this.gec) { this.ipT = 0; if (A.dead !== B.dead && (A.dead || B.dead)) this.lider = A.dead ? B : A; return; }
    const dx = Math.abs(A.x - B.x), dy = Math.abs(A.y - B.y); if (A.son - B.son > 1.2) this.lider = A; else if (B.son - A.son > 1.2) this.lider = B; else if (dx > 90) this.lider = A.x > B.x ? A : B;
    if (dx < w && dy < h) { this.ipT = 0; return; } const l = this.lider, g = this.oteki(l); if (dx > w + 140 && l.ground && (l.x - g.x) * l.vx > 0) { l.x -= l.vx * dt; l.vx *= .8; }
    if ((this.ipT += dt) > .7 && l.ground) { this.ipT = 0; this.cagir(g); }
  };
  S.stepIki = function (dt, in1, in2) {
    const A = this.p1, B = this.p2, P = [A, B], I = [in1, in2 || BOS], L = this.L;
    P.forEach((p, i) => { const q = I[i]; p.bj = q.j; if (q.jp) p.buf = K.buffer; if (q.hp) p.hbuf = .16; if (q.l || q.r || q.j || q.hp) p.son = this.t; });
    this.sec(A); if (this.freeze > 0) { this.freeze -= dt; return; } this.t += dt;
    if (this.kiler) this.kilerAdim(dt);
    if (this.done) this.done.t += dt; else { this.sure += dt; for (const p of P) { const k = Math.floor(p.x / T / 8), o = L.oda_(p.x); for (const i of [k - 1, k, k + 1]) if (i * 8 + 7 >= o.x0 && i * 8 < o.x1 && i >= 0) this.gez[i] = 1; } }
    if ((this.comboT -= dt) <= 0) this.combo = 0; if ((this.chainT -= dt) <= 0) this.chain = 0;
    for (const m of this.movers) if (m.kind !== 'mv' && m.st === 0 && B.ride === m && !B.dead) { m.st = 1; m.t = 0; this.emit('creak', m.x + m.w / 2, m.y); }
    this.stepMovers(dt); for (const m of this.movers) if (B.ride === m && !B.dead && B.ground) { this.moveX(B, m.dx); B.y = m.y; }
    const atesler = () => this.cps.reduce((a, c) => a + c.on, 0);
    for (let i = 0; i < 2; i++) {
      const p = P[i]; this.sec(p); if (p.dead) { this.baygin(p, dt); continue; }
      if (this.gec && this.gecP !== p) { p.vx = p.vy = 0; p.inv = Math.max(p.inv, .4); p.atk = 9; continue; } // kapıdan giren ötekini de götürür
      if (this.uz) this.uzOnce(dt, BOS); if (I[i].sp && !this.done) this.cagir(p);
      const g = this.gec, o = g ? g.t : 0, hd = i ? this.yuru2 : this.yuru, at = atesler(); this.stepPlayer(dt, this.done ? { l: hd < p.x - 9 ? 1 : 0, r: hd > p.x + 9 ? 1 : 0, d: 0, j: 0 } : I[i]);
      if (atesler() > at) { const q = this.oteki(p); if (q.dead) this.dirilt(q, 2); else if (!this.sert) q.hp = Math.min(q.maxHp, q.hp + 1); } // ateş ikisine de iyi gelir, bayılanı kaldırır
      if (this.gec && !g) this.gecP = p; else if (g && o < .3 && g.t >= .3) { const q = this.oteki(p); if (!q.dead) { this.koy(q, p); q.x = p.x; q.inv = Math.max(q.inv, .6); } }
    }
    if (this.mac && A.dead !== B.dead && (A.dead || B.dead)) { const o = A.dead ? B : A; o.hp = 0; o.dead = .001; o.vy = -760; o.vx = 0; } // maçta kalp ortaktır
    if (!this.done) this.ip(dt);
    this.sec(A); this.stepEnts(dt); this.stepShots(dt); this.stepHaz(dt); this.stepFoods(dt); if (this.tuzak.length) this.stepTuzak(dt); this.sec(A); if (this.saka && this.saka.length) this.sakaAdim(dt);
    const b = this.boss;
    if (this.solen) { const S_ = this.solen; this.sec(!A.dead && (B.dead || !(S_.n & 1)) ? A : B); this.stepSolen(dt); } // yemek sırayla birine atılır
    else if (this.mac) { this.sec(A); this.stepMac(dt); const h = Math.min(A.hp, B.hp); A.hp = B.hp = h; }
    else if (b) {
      const p = this.yakin(b.x, b.y), q = this.oteki(p), ta = p.ters; this.stepBoss(dt); const s = this.boss;
      if (p.ters !== ta) { q.ters = p.ters; if (!q.dead) { q.vy = 60; q.ground = false; q.slam = 0; } } // kral odayı ikisine birden çevirir
      if (s.cek && !q.dead) { this.sec(q); this.moveX(q, (q.ground ? 235 : 330) * (this.rage() ? 1.12 : 1) * dt); }
    }
    if (this.uz) { this.sec(A); this.uzSonra(dt); this.sec(B); this.uzGuc(dt); }
    if (L.goal && !this.done) for (const p of P) if (!p.dead && !this.done) { this.sec(p); this.checkGoal(dt); }
    this.sec(A); if (this.done) { for (const p of P) { if (p.dead) this.dirilt(p, 1); p.inv = 99; if (this.done.t < dt) p.vx = 0; } if (!this.done.iki) { this.done.iki = 1; const k = this.kazanan || A, o = this.oteki(k); if (!this.boss && Math.abs(o.x - k.x) + Math.abs(o.y - k.y) > 260) { this.emit('espof', o.x, o.y - 40); this.koy(o, k); this.emit('espof', o.x, o.y - 40); } } } else if (b && b.dead) A.inv = B.inv = 99;
  };
  const win0 = S.win; S.win = function () { this.kazanan = this.p; win0.call(this); };
})(globalThis.GB = globalThis.GB || {});
