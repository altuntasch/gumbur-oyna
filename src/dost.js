// Yol arkadaşı: Zobu'nun peşinden yürüyen dost. Görüntüden bağımsız, oyunu etkilemez, DOM çağırmaz.
// Zobu'nun geçtiği yolu yatayda ARA kadar geriden izler; boşlukta durmaz, çok geride kalırsa yanına gelir.
(function (G) {
  const ARA = 78, HIZ = 330;
  G.DOSTLAF = { tas: ['...', '. . .', 'Kaya bir şey demedi'], koyun: ['Üşüyorum!', 'Mee!', 'Botların tanıdık geliyor'], yavru: ['Cik!', 'Acıktım!', 'Kabuğum çok rahat'], corap: ['Eşimi gördün mü?', 'Sol muyum, sağ mı?', 'Yıkanmak yok!'] };
  G.DOSTVUR = { tas: 'Tok!', koyun: 'Mee!', yavru: 'Cik!', corap: 'Nazik ol!' };
  G.Dost = class {
    constructor(tur, p, gy) { this.tur = tur; this.gy = gy; this.laf = 0; this.sus = 6; this.koy(p); }
    koy(p) { // yanında yer varsa bir adım gerisine
      const f = p.face || 1, x = p.x - f * 52, y = this.gy ? this.gy(x) : 1e5, ol = Math.abs(y - p.y) < 40; this.x = ol ? x : p.x; this.y = ol ? y : p.y; this.yon = f; this.L = [{ x: p.x, y: p.y, g: !!p.ground }]; this.hal = 'd'; this.t = 0; this.yol = 0; this.dur = 0; this.zip = 0; }
    // uyku: Zobu uyuyor mu. Dönen: söyleyeceği söz ya da null
    adim(dt, p, uyku, sevin) {
      const L = this.L, s = L[L.length - 1], ox = this.x, oy = this.y; let soz = null; this.t += dt; this.sus -= dt; this.zip = Math.max(0, this.zip - dt);
      if (p.dead) { this.hal = 'd'; this.don = 1; return null; } if (this.don) { this.don = 0; this.koy(p); return null; }
      if (Math.abs(p.x - s.x) > 60 + Math.abs(p.vx) * dt) { this.koy(p); return 'pof'; } // Zobu'nun yeri değişti: çukurdan döndü, kapıdan geçti
      if (p.ride) { L.length = 0; L.push({ x: p.x, y: p.y, g: true }); const hx = p.x - (p.face || 1) * 30; this.x += (hx - this.x) * Math.min(1, dt * 9); this.y += (p.y - this.y) * Math.min(1, dt * 14); } // hareketli zeminde yanına biner
      else {
        if (Math.abs(p.x - s.x) > 5) L.push({ x: p.x, y: p.y, g: !!p.ground }); else { s.y = p.y; s.g = !!p.ground; }
        let u = Math.abs(L[0].x - this.x); for (let i = 1; i < L.length; i++) u += Math.abs(L[i].x - L[i - 1].x);
        if (u > 900 || Math.abs(p.y - this.y) > 700) { this.koy(p); return 'pof'; }
        const bos = !L[0].g && p.ground && u > 0; let git = u > ARA || bos ? Math.min(Math.max(HIZ, Math.abs(p.vx) * 1.15) * (u > 260 ? 1.6 : 1) * dt, bos ? 99 : u - ARA) : 0;
        while (git > 0 && L.length) { const d = L[0].x - this.x, a = Math.abs(d); if (a <= git) { this.x = L[0].x; git -= a; if (L.length === 1) break; this.hy = L[0].y; this.hg = L[0].g; L.shift(); } else { this.x += Math.sign(d) * git; git = 0; } }
        const hy = L[0].y, hiz = 1150 * dt; this.y += Math.max(-hiz, Math.min(hiz, hy - this.y));
      }
      const dx = this.x - ox, dy = this.y - oy, yur = Math.abs(dx) > .3; this.yol += Math.abs(dx); if (yur && !p.ride) this.yon = Math.sign(dx); else if (!yur) this.yon = Math.sign(p.x - this.x) || this.yon;
      this.dur = yur || Math.abs(dy) > 1 ? 0 : this.dur + dt; this.hal = this.zip > 0 || !p.ride && Math.abs(dy) > 2.2 ? 'h' : yur && !p.ride ? 'k' : uyku ? 'u' : sevin && Math.floor(this.t * 4) & 1 ? 'h' : 'd';
      if (this.hal === 'd' && this.dur > 1.6 && this.sus < 0) { this.sus = 11 + this.laf % 3 * 4; soz = G.DOSTLAF[this.tur][this.laf++ % 3]; }
      return soz;
    }
    vur() { this.zip = .28; this.sus = Math.max(this.sus, 3); return G.DOSTVUR[this.tur]; } // sopa yanından geçti
    kare() { return this.hal + (this.hal === 'k' ? Math.floor(this.yol / 13) % 4 : this.hal === 'd' ? Math.floor(this.t * 1.6) % 4 : ''); }
  };
})(globalThis.GB = globalThis.GB || {});
