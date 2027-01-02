// GÜMBÜR — oyun kuralları ve fizik. Çizim/DOM içermez; bu yüzden Node'da da çalışır ve test edilebilir.
// Olaylar sim.ev dizisine yazılır; ses ve parçacıkları main.js üretir.
(function (G) {
  const T = G.T, H = G.H;
  const ap = (v, t, d) => v < t ? Math.min(v + d, t) : Math.max(v - d, t);
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const LIQ = H * T - 78; // sıvı yüzeyi

  // Oynanış hissi ayarları tek yerde. stun en kolay bölümdeki sersemleme süresi, sim.zor ile kısalır
  const K = G.TUNE = {
    run: 430, acc: 3600, dec: 4400, airAcc: 2700, airDec: 1500, iceAcc: 1250, iceDec: 620,
    jump: 1030, cut: 380, gUp: 2650, gApex: 1700, gDown: 3300, fall: 1150,
    coyote: .1, buffer: .13, atk: .3, hitA: .05, hitB: .19, slam: 1500, inv: 1.2,
    stun: 3.6, bounce: 1320, spring: 1520,
  };
  const DEF = {
    pit: { hw: 26, h: 50, v: 95 }, dik: { hw: 32, h: 46, v: 52, spiky: 1 }, uc: { hw: 30, h: 40, fly: 1 },
    tuk: { hw: 28, h: 64, v: 0 }, boga: { hw: 36, h: 58, v: 50 }, balik: { hw: 22, h: 44, fly: 1 },
    orumcek: { hw: 28, h: 74, fly: 1 }, kurbaga: { hw: 34, h: 62, v: 0 }, paytak: { hw: 26, h: 78, v: 60 }, asirgan: { hw: 28, h: 72, v: 0, zararsiz: 1 }, korbocek: { hw: 34, h: 58, v: 46 },
  };
  // puan: küçük lokma 100, tabak 200, ziyafet 500, dev yemek 2000-5000. Art arda yedikçe çarpan büyür
  const DEGER = G.DEGER = { ...Object.fromEntries('bugday nar mantar elma muz uzum cilek kiraz portakal havuc misir domates patlican lokum cay ayran'.split(' ').map(k => [k, 100])), ...Object.fromEntries('balik simit yumurta karpuz peynir bal ananas corba pilav patates kruvasan kurabiye dondurma krep sosisli taco'.split(' ').map(k => [k, 200])), ...Object.fromEntries('but baklava lahmacun pide doner kebap kofte manti dolma kunefe pizza burger sushi ramen donut pasta'.split(' ').map(k => [k, 500])), devkarpuz: 2000, devdonut: 2000, devpizza: 3000, devburger: 3000, devbaklava: 4000, devdoner: 4000, devbut: 5000, devpasta: 5000, bozuk: 100, banknot: 200, zarf: 200, cuzdan: 500, kulce: 500, devkumbara: 3000, devkese: 5000, tup: 100, marsbiber: 100, buzlu: 100, tup2: 100, buzlu2: 200, pamuk: 200, halkas: 200, devpeynir: 4000, devpamuk: 4000 };
  const KATLAR = [[20, 4], [12, 3], [5, 2]], CANPUAN = G.CANPUAN = 100000, COKCAN = G.COKCAN = 9, SURE = G.SURE = { biber: 9, pazi: 14, tuy: 16, bumer: 16, yay: 14, sems: 18, isin: 16, kopukt: 14, tokmak: 14, gazoz: 14, yorunge: 16, cekim: 14, el: 18, bocek: 26, viz: 7 }, dev_ = k => k.startsWith('dev'), odul_ = k => k.startsWith('o-'); // CANPUAN: bir bölümde her bu kadar puanda bir can. COKCAN: en çok can

  const ZD = { kutuk: { hw: 34, h: 74, son: 1 }, kaya: { hw: 42, h: 84, son: 1 }, cali: { hw: 48, h: 62 }, kafa: { hw: 62, h: 92 }, agac: { hw: 26, h: 250 }, gizli: { hw: 30, h: 60, son: 1 }, kup: { hw: 46, h: 98, son: 1 }, totem: { hw: 44, h: 136 }, yuva: { hw: 58, h: 76, son: 1 }, kovan: { hw: 40, h: 104, son: 1 } }; // son: boşalınca kırılıp gider

  // konuklar üç dalgada gelir (+: başında tencere), hızları, sofradaki yerleri
  const KONUK = [['pit', 'kurbaga', 'dik', 'pit'], ['paytak', 'pit+', 'boga', 'kurbaga', 'dik'], ['boga', 'paytak+', 'pit', 'boga+', 'kurbaga']], HIZ = { pit: 215, kurbaga: 210, dik: 130, paytak: 180, boga: 270 }, YER = [-155, 155, -93, 93, -31, 31, 235, -400, 300, -465, 365, -530, 430, -595];

  const SILAH = G.SILAH = { ok: 1, bumer: 2, isin: 1, kopukm: 3 }; // eldeki silahtan çıkanlar. 1: ilk canavarda biter, 2: geri döner, 3: baloncuğa alır
  G.DEF = DEF; G.ZD = ZD; // sehir.js kendi canavarlarını ve eşyalarını ekler
  const KSES = { zula: .15, zpatla: .15, zbos: .1, slam: .22, clank: .12, stun: .12, bat: .12, hurt: .3, land: .03, davul: .1, tas: .1, sek: 0, devdus: .1, rafses: .1 }; // Kiler Baskını: hangi olay ne kadar ses çıkarır
  class Sim {
    constructor(idx, cpIdx = -1, dev = null) { // dev: yarım kalan bölümün kaydı
      const L = this.L = G.buildStage(idx); this.kolay = !!G.KOLAY && !L.sahne; this.sert = !!G.ZOR && !L.sahne; this.tamzor = this.sert && (!dev || !!dev.zr); this.zor = L.sahne ? 0 : this.zork(L.zor != null ? L.zor : G.zorluk(idx)); // zor: 0 ilk bölüm, 1 son bölüm
      this.sure = dev ? dev.t == null ? 9999 : dev.t : 0; this.gez = new Uint8Array(Math.ceil(L.W / 8)); if (dev && dev.g) dev.g.forEach(i => { this.gez[i] = 1; }); // sure: rozet için geçen zaman. gez: gezilen 8 karoluk parçalar, kroki bunları açar
      this.t = 0; this.freeze = 0; this.ev = []; this.shots = []; this.score = 0; this.count = 0; this.suns = 0;
      this.combo = 0; this.comboT = 0; this.deaths = 0; this.done = null; this.swing = 0; this.chain = 0; this.chainT = 0; this.hak = Infinity; // hak: kalan can, main.js verir
      this.foods = L.foods.map(f => ({ ...f, r: 40, got: 0, t: 0 }));
      this.total = this.foods.filter(f => f.kind !== 'gunes' && !odul_(f.kind)).length;
      L.cracks.forEach(c => { if (c.food) this.total++; });
      this.quota = L.boss || L.sahne || L.kayak || L.ucus ? 0 : Math.round((this.foods.filter(f => f.kind !== 'gunes' && !odul_(f.kind) && f.x < L.ana * T).length + L.cracks.filter(c => c.food && c.x < L.ana).length) * 2 / 3); // ana yoldaki açık yemeğin üçte ikisi (2 Ocak 2027'ye kadar yarısıydı); odalar ve zulalar kotaya girmez
      // zula: vurdukça yemek fırlatan şeyler. yem[i] = i. vuruşta çıkanlar. Kotaya girmez, toplam sayıya girer.
      this.zulas = (L.zulas || []).map((z, i) => ({ ...ZD[z.tip], ...z, id: i, n: 0, t: 9, sw: 0 }));
      for (const z of this.zulas) for (const y of z.yem) this.total += y.length;
      this.ents = L.ents.map((e, i) => this.mkEnt(e, i));
      this.movers = L.movers.map(m => ({ ...m, x: m.bx, y: m.by, dx: 0, dy: 0, st: 0, t: 0 }));
      this.ice = L.icicles.map(i => ({ ...i, by: i.y, st: 0, t: 0, vy: 0 }));
      this.gey = L.geysers.map(g => ({ ...g, on: 0, warn: 0 })); this.yaylar = L.yaylar.map(y => ({ ...y })); this.sokak = L.dekor.filter(o => o.ad === 'muzik' || o.ad === 'heykel').map(o => ({ d: o.i, ad: o.ad, x: o.x, y: o.y, k: 0, ok: 0 })); this.tuzak = []; this.para = 0; // tuzak: yerden çıkan ya da tepeden inen canavar vuruşları. para: bu bölümde toplanan
      this.springs = L.springs.map(s => ({ ...s, t: 9 }));
      this.cps = L.cps.map(c => ({ ...c, on: 0 }));
      this.kapilar = L.kapilar.map(k => ({ ...k, es: k.giz ? -1 : L.kapilar.findIndex(q => q !== k && q.ad === k.ad) })); this.gec = null; this.dw = 0;
      this.cp = cpIdx; if (dev) { this.count = dev.c; this.suns = dev.s; this.score = dev.p; this.deaths = dev.d; for (const i of dev.y) if (this.foods[i]) { this.foods[i].got = 9; this.foods[i].hidden = false; } if (dev.z.length === this.zulas.length) /* eski sürümün yarım kaydında kutu sayısı farklıysa kutular dolu başlar */ dev.z.forEach((n, i) => { const z = this.zulas[i]; if (z) { z.n = Math.min(n, z.yem.length); z.bos = z.n >= z.yem.length; } }); this.cps.forEach((c, i) => { if (i <= cpIdx) c.on = 1; }); }
      const s = this.spawn();
      this.p = { x: s.x, y: s.y, hw: 20, h: 78, vx: 0, vy: 0, face: 1, ground: true, coy: 0, buf: 0, hbuf: 0, atk: 9, slam: 0, inv: 0, hp: (L.boss ? 4 : 3) + this.kolay - this.sert, maxHp: (L.boss ? 4 : 3) + this.kolay - this.sert, ctl: 0, jumping: false, drop: 0, ride: null, dead: 0, run: 0, air: 0, land: 9, ye: 9, tonk: 9, biber: 0, pazi: 0, tuy: 0, cift: 0, bumer: 0, yay: 0, sems: 0 };
      if (L.kayak) { this.p.h = 118; this.p.hw = 30; } // kazanın içinde
      this.safe = { x: s.x, y: s.y }; if ((L.uzay || L.ates) && this.uzKur) this.uzKur(dev); // dördüncü sezonun kuralları uzay.js içinde
      if (L.boss) this.mkBoss(L.boss);
      if (L.kiler) { this.kiler = { sn: 60, ses: 0, x: L.kiler, hafif: 0, son: '' }; this.foods.forEach((f, i) => { f.raf = i; f.nes = 0; f.kind = this.kilerYem(i, 0); }); this.zulas.forEach((z, i) => this.kupDol(z, 0)); }
      if (G.IKI && !L.sahne && this.ikiKur) this.ikiKur(); // iki kişilik oyun: iki.js
    }
    // ── şakalar ── main.js açar (sim.saka = []), testlerin bölüm arayan botlarında kapalıdır. Can götürmezler
    kabuk() { const p = this.p, k = this.saka; if (k.filter(q => q.t === 'kabuk').length > 3) k.splice(k.findIndex(q => q.t === 'kabuk'), 1); k.push({ t: 'kabuk', x: p.x - p.face * 26, y: p.y - 50, hw: 12, h: 12, vx: -p.face * 150, vy: -240, yas: 0, yer: 0 }); }
    arilar(z) { if (!this.saka.some(q => q.t === 'ari')) { this.saka.push({ t: 'ari', x: z.x, y: z.y - 80, vx: 0, vy: 0, yas: 0, n: 0 }); this.emit('arilar', z.x, z.y - 130); } }
    sakaAdim(dt) {
      let p = this.p; const L = this.L;
      for (const q of this.saka) {
        if (this.p2) p = this.yakin(q.x, q.y);
        q.yas += dt;
        if (q.t === 'kabuk') {
          if (!q.yer) { q.vy += 1500 * dt; this.moveX(q, q.vx * dt); if (this.moveY(q, q.vy * dt) === 1) q.yer = 1; if (q.y > LIQ) q.son = 1; continue; }
          for (const e of this.ents) if (e.st === 'act' && !e.d.fly && Math.abs(e.vx) > 20 && Math.abs(e.x - q.x) < e.hw + 8 && Math.abs(e.y - q.y) < 26) { this.stunEnt(e, (Math.sign(e.vx) || 1) * 300, -430); this.emit('kay', q.x, q.y - 60); q.son = 1; break; }
          if (!q.son && q.yas > 1.2 && !p.dead && !this.done && p.ground && p.ctl <= 0 && Math.abs(p.vx) > 240 && Math.abs(p.x - q.x) < 24 && Math.abs(p.y - q.y) < 26) { // yalnız önü beş karo düzse kayar: şaka çukura atmaz
            const s = Math.sign(p.vx), c = L.cols, m = Math.floor(p.x / T); if (p.tt === 1 && [0, 1, 2, 3, 4, 5].every(k => c[m + s * k] && c[m + s * k] === c[m])) { p.ctl = .42; p.vx = s * 560; p.inv = Math.max(p.inv, .9); this.puan(100); this.emit('kay', q.x, q.y - 100, { ben: 1 }); q.son = 1; }
          }
          continue;
        }
        // arılar: biraz bekler, sonra Zobu'nun peşine düşer. Koşan kaçar; hayvana denk gelirse onu sokar, sopa dağıtır
        if (q.kac) { q.y -= 260 * dt; q.x += Math.sin(q.yas * 9) * 90 * dt; if ((q.kac += dt) > 1.6) q.son = 1; continue; }
        if (q.yas > 7 || p.dead || this.done || this.gec || Math.hypot(p.x - q.x, p.y - q.y) > 1300) { q.kac = .01; continue; } if (q.yas < .8) { q.y -= 26 * dt; continue; }
        const dx = p.x - q.x, dy = p.y - 60 - q.y, d = Math.hypot(dx, dy) || 1, v = 350; q.vx = ap(q.vx, dx / d * v, 900 * dt); q.vy = ap(q.vy, dy / d * v, 900 * dt); q.x += q.vx * dt; q.y += q.vy * dt;
        for (const e of this.ents) if (e.st === 'act' && e.tur !== 'asirgan' && Math.abs(e.x - q.x) < e.hw + 26 && q.y > e.y - e.h - 34 && q.y < e.y + 10) { this.stunEnt(e, Math.sign(q.vx) * 160, -380); this.emit('ari', e.x, e.y - e.h, { en: 1 }); if (++q.n > 2) q.kac = .01; }
        if (q.kac) continue;
        if (p.atk > K.hitA && p.atk < K.hitB && d < 150 && dx * p.face < 30) { q.kac = .01; this.puan(300); this.foods.push({ x: q.x, y: q.y, kind: 'bal', r: 46, got: 0, t: 0, pop: 1, yu: 1, vy: -420, vx: p.face * 60 }); this.emit('aridagil', q.x, q.y); }
        else if (d < 38) { q.kac = .01; p.tonk = 0; if (p.ground) { p.vy = -430; p.ground = false; } this.emit('ari', p.x, p.y - 120); }
      }
      this.saka = this.saka.filter(q => !q.son);
    }
    // ── kiler baskını ── Yürümek, zıplamak ve yemek sessizdir; vurmak, kırmak, bağırmak ses çıkarır. Uyuyana yakınsa çok, uykusu hafiflemişse daha da çok
    kilerYem(i, n) { const q = Math.sin((G.TOHUM || 1) * .37 + i * 12.9 + n * 7.7) * 43758.5; return this.L.yemek(i % 26 > 7 && i % 26 < 20 ? 1 : 0, Math.floor((q - Math.floor(q)) * 97)); }
    kupDol(z, n) { z.nes = n; z.n = 0; z.bos = false; z.dol = 0; z.yem = [2, 3, 4].map((k, a) => Array.from({ length: k }, (_, e) => this.kilerYem(30 + z.id * 11 + a * 5 + e + 8 * (a === 2), n))); }
    gurultu(v, x) { const k = this.kiler; if (this.done) return; const d = Math.abs(x - k.x) / T; k.ses += v * (d < 5 ? 1.7 : d < 10 ? 1.25 : 1) * (k.hafif > 0 ? 2.2 : 1); if (k.ses >= 1) k.son = 'uyandi'; }
    kilerAdim(dt) {
      const k = this.kiler, p = this.p; if (this.done || p.dead) return; const o = k.sn; k.sn = Math.max(0, k.sn - dt); k.ses = Math.max(0, k.ses - .07 * dt); k.hafif = Math.max(0, k.hafif - dt);
      for (const s of [47, 33, 20, 9]) if (o > s && k.sn <= s) { k.hafif = 3.4; this.emit('kipir', k.x, this.L.gy(k.x) - 90); }
      if (o > 10 && k.sn <= 10) this.emit('kilerson', p.x, p.y);
      for (const f of this.foods) if (f.raf != null && f.got) { f.dol = (f.dol || 0) + dt; if (f.dol > 8) { f.dol = 0; f.got = 0; f.t = 0; f.kind = this.kilerYem(f.raf, ++f.nes); this.emit('rafdol', f.x, f.y); } }
      for (const z of this.zulas) if (z.bos && (z.dol += dt) > 12) { this.kupDol(z, z.nes + 1); this.emit('rafdol', z.x, z.y - 50); }
      if (!k.son && k.sn <= 0) k.son = 'bitti'; if (k.son) { this.done = { t: 0 }; p.vx = 0; p.inv = 99; this.emit(k.son === 'bitti' ? 'kilerbit' : 'uyandi', k.x, this.L.gy(k.x) - 90); }
    }
    spawn() { if (this.cp >= 0) return this.cps[this.cp]; const L = this.L; const x = (L.sinir ? 13 : L.boss ? 5 : 2.5) * T; return { x, y: L.gy(x) }; }
    // ateş taşında yazılan yarım bölüm kaydı
    durum() { const n = this.L.foods.length; return { i: this.L.idx, cp: this.cp, c: this.count, s: this.suns, p: this.score, d: this.deaths, y: this.foods.slice(0, n).map((f, i) => f.got ? i : -1).filter(i => i >= 0), z: this.zulas.map(z => z.n), t: Math.round(this.sure), zr: this.tamzor ? 1 : 0, g: [...this.gez.keys()].filter(i => this.gez[i]) }; }
    // bütün puanlar buradan geçer: her CANPUAN'da bir can
    puan(n, x, y) { const o = Math.floor(this.score / CANPUAN); this.score += n; for (let i = Math.floor(this.score / CANPUAN); i > o; i--) this.canVer(); }
    canVer(odul) { if (this.hak >= COKCAN && this.hak < 1e9) { this.score += 2500; this.emit('torba', this.p.x, this.p.y - 90, { s: 2500 }); } else this.hak++; this.emit('can', this.p.x, this.p.y - 120, { odul }); }
    // yanan bir ateşe dön: krokiden seçilir, geride kalanı toplamak için
    isinla(i) { const c = this.cps[i], p = this.p; if (!c || !c.on || p.dead || this.gec || this.done || !p.ground) return false; Object.assign(p, { x: c.x, y: c.y, vx: 0, vy: 0, inv: 1.2, ride: null, slam: 0, atk: 9 }); this.shots.length = 0; this.safe = { x: p.x, y: p.y }; this.emit('warp', p.x, p.y); return true; }
    // rozetler: 1 tam sofra (bütün yemek ve üç güneş taşı), 2 hiç bayılmadan, 4 hedef sürede
    hedef() { const L = this.L; return L.kayak ? Math.ceil(L.ana * T / 480 / 5) * 5 : L.sinir ? 130 : L.mac ? 150 : L.boss ? 75 : Math.ceil(L.ana * T / K.run * 3 / 5) * 5; }
    rozet() { return (!this.L.boss && this.suns === 3 && this.count >= this.total ? 1 : 0) | (this.deaths ? 0 : 2) | (this.sure <= this.hedef() ? 4 : 0); }
    kat() { for (const [n, k] of KATLAR) if (this.chain >= n) return k; return 1; }
    acik(k) { return k.z < 0 || !!this.zulas[k.z].bos; }
    // önünde durulan mağara ağzı
    kapi() { const p = this.p; return p.ground && !p.dead && !this.done ? this.kapilar.find(k => Math.abs(k.x - p.x) < 44 && Math.abs(k.y - p.y) < 26 && this.acik(k)) : null; }
    mkEnt(e, i) { const d = DEF[e.type]; return { id: i, type: e.type, tur: d.ai || e.type, x: e.x, y: e.y, bx: e.x, by: e.y, hw: d.hw, h: d.h, d, vx: 0, vy: 0, face: -1, kas: e.kas || 0, tav: e.tav || 0, st: 'act', t: (i * .37) % 1.5, stun: 0, sw: 0, ground: false, act: '', n: 0, spin: 0 }; }
    emit(k, x, y, o) { if (this.kiler && KSES[k]) this.gurultu(KSES[k] * (k === 'land' ? o.v > 900 ? 1 : 0 : 1), x); this.ev.push({ k, x, y, ...o }); }

    // ── çarpışma ──
    grid(x, y) { const L = this.L; if (x < 0 || x >= L.W) return 1; if (this.yt) y = H - 1 - y; // yt: tavanda yürüyen için dünya baş aşağı okunur
      if (y < 0) return L.ceil[x] ? 1 : 0; if (y >= H) return 0; return L.grid[y * L.W + x]; }
    tile(x, y) { const t = this.grid(x, y); return t || ((y + .5) * T > this.L.gy((x + .5) * T) ? 1 : 0); }
    solid(x, y) { const t = this.tile(x, y); return t === 1 || t === 3; }
    gsolid(x, y) { const t = this.grid(x, y); return t === 1 || t === 3; }
    // ayağın bastığı zemin; uçurum kenarında gövdenin dışta kalan yarısı düşmesin
    ground(b, old) { if (this.yt) return 1e5; const gy = this.L.gy, c = gy(b.x); let g = c < old - 60 ? 1e5 : c; for (const s of [b.x - b.hw + 5, b.x + b.hw - 5]) { const y = gy(s); if (Math.abs(y - c) > 30 && y >= old - 14 && y < g) g = y; } return g; }
    moveX(b, dx) {
      if (!dx) return 0;
      b.x += dx;
      const a = Math.floor((b.y - b.h + 2) / T), z = Math.floor((b.y - 2) / T);
      const cx = Math.floor((b.x + (dx > 0 ? b.hw : -b.hw)) / T);
      for (let y = a; y <= z; y++) if (this.gsolid(cx, y)) { b.x = dx > 0 ? cx * T - b.hw - .01 : (cx + 1) * T + b.hw + .01; b.hitX = cx; b.hitY = y; return Math.sign(dx); }
      // uçurum yüzü: yalnızca sütun sınırlarındaki ani yükselmeler duvardır, yamaçlar değildir
      const { SL, SR, W } = this.L, s = Math.sign(dx), e = b.x + s * b.hw;
      for (let i = s > 0 ? Math.ceil(b.x / T) : Math.floor(b.x / T); s > 0 ? i * T <= e : i * T >= e; i += s) { if (i <= 0 || i >= W) break; const k = i * 8, near = s > 0 ? SR[k - 1] : SL[k], far = s > 0 ? SL[k] : SR[k - 1]; if (far < near - 14 && far < b.y - 12) { b.x = i * T - s * (b.hw + .01); b.hitX = s > 0 ? i : i - 1; b.hitY = Math.floor((b.y - 20) / T); return s; } }
      return 0;
    }
    moveY(b, dy, drop) {
      if (b.ters) return this.tersY(b, dy);
      const x0 = Math.floor((b.x - b.hw + 3) / T), x1 = Math.floor((b.x + b.hw - 3) / T), old = b.y;
      b.ride = null;
      if (dy >= 0) {
        b.y += dy; let best = null;
        for (const m of this.movers) if (m.st !== 2 && !drop && b.x + b.hw - 4 > m.x && b.x - b.hw + 4 < m.x + m.w && old <= m.y + 6 && b.y >= m.y) { best = m.y; b.ride = m; }
        const ty = Math.floor(b.y / T);
        for (let x = x0; x <= x1; x++) { const t = this.grid(x, ty); if (((t === 1 || t === 3) && old <= ty * T + 24) || (t === 2 && !drop && old <= ty * T + 1)) { if (best == null || ty * T < best) { best = ty * T; b.ride = null; } b.tx = x; b.ty = ty; b.tt = t; if (x === Math.floor(b.x / T)) break; } }
        const g = this.ground(b, old); if (b.y + (b.ground && !b.ride ? 9 : 0) >= g && (best == null || g < best)) { best = g; b.ride = null; b.tt = 1; }
        if (best != null) { b.y = best; return 1; }
        return 0;
      }
      b.y += dy;
      const ty = Math.floor((b.y - b.h) / T);
      for (let x = x0; x <= x1; x++) if (this.gsolid(x, ty)) {
        if (b === this.p) { // köşe düzeltmesi: başını kıl payı çarpan oyuncuyu yana kaydır
          const R = (x + 1) * T - (b.x - b.hw), Lf = (b.x + b.hw) - x * T;
          if (R < 18 && !this.gsolid(x + 1, ty)) { b.x += R; return 0; }
          if (Lf < 18 && !this.gsolid(x - 1, ty)) { b.x -= Lf; return 0; }
        }
        b.y = (ty + 1) * T + b.h; return -1;
      }
      return 0;
    }
    crack(x, y, dir) {
      const L = this.L; if (this.tile(x, y) !== 3) return false;
      L.grid[y * L.W + x] = 0;
      const c = L.cracks.find(c => c.x === x && c.y === y); if (c) c.gone = 1;
      this.emit('crack', (x + .5) * T, (y + .5) * T, { dir }); this.puan(50);
      if (c && c.food) this.foods.push({ x: (x + .5) * T, y: (y + .5) * T, kind: c.food, r: 46, got: 0, t: 0, pop: 1, vy: -420, vx: dir * 60 });
      return true;
    }

    // ── ana adım ──
    oyuncular() { return this.p2 ? [this.p1, this.p2] : [this.p]; }
    step(dt, inp, in2) {
      if (this.p2) return this.stepIki(dt, inp, in2);
      const p = this.p;
      if (inp.jp) p.buf = K.buffer;
      if (inp.hp) p.hbuf = .16;
      if (this.freeze > 0) { this.freeze -= dt; return; }
      this.t += dt;
      if (this.kiler) this.kilerAdim(dt); if (this.done) { this.done.t += dt; } else if (!this.L.sahne) { this.sure += dt; const k = Math.floor(p.x / T / 8), o = this.L.oda_(p.x); for (const i of [k - 1, k, k + 1]) if (i * 8 + 7 >= o.x0 && i * 8 < o.x1 && i >= 0) this.gez[i] = 1; }
      if ((this.comboT -= dt) <= 0) this.combo = 0;
      if ((this.chainT -= dt) <= 0) this.chain = 0;
      this.stepMovers(dt); if (this.uz) this.uzOnce(dt, inp);
      if (p.dead) { p.dead += dt; p.vy += 2200 * dt; p.y += p.vy * dt; if (p.dead > 1.25) { if (this.hak > 0) this.respawn(); else if (!this.bitti) { this.bitti = 1; this.emit('bitti', p.x, p.y); } } }
      else if (this.L.ucus) this.stepUcus(dt, inp);
      else this.stepPlayer(dt, this.done ? { l: this.yuru < p.x - 9 ? 1 : 0, r: this.yuru > p.x + 9 ? 1 : 0, d: 0, j: 0 } : inp); // yuru: bitiş sahnesinde gidilecek yer
      this.stepEnts(dt); this.stepShots(dt); this.stepHaz(dt); this.stepFoods(dt); if (this.tuzak.length) this.stepTuzak(dt); if (this.saka && this.saka.length) this.sakaAdim(dt);
      if (this.solen) this.stepSolen(dt); else if (this.mac) this.stepMac(dt); else if (this.boss) this.stepBoss(dt);
      if (this.uz) this.uzSonra(dt);
      if (this.L.goal && !this.done && !p.dead) this.checkGoal(dt);
    }
    respawn() {
      const p = this.p, s = this.spawn(); this.deaths++;
      Object.assign(p, { x: s.x, y: s.y, vx: 0, vy: 0, hp: p.maxHp, dead: 0, biber: 0, pazi: 0, tuy: 0, cift: 0, bumer: 0, yay: 0, sems: 0, ters: 0, inv: 1.5, slam: 0, atk: 9, ctl: 0, ride: null });
      for (const k in SURE) p[k] = 0; this.shots.length = 0; this.tuzak.length = 0; this.safe = { x: s.x, y: s.y }; if (this.uz) this.uzDon();
      for (const e of this.ents) if (e.st === 'act') { e.x = e.bx; e.y = e.by; e.vx = e.vy = 0; e.act = ''; }
      if (this.solen) { this.solen.tabak = Math.max(this.solen.tabak, 6); for (const e of this.ents) if (e.st === 'stun') { e.st = 'act'; e.x = e.bx; e.y = e.by; e.act = ''; } }
      else if (this.boss && !this.boss.dead) { const h = this.boss; this.mkBoss(this.L.boss); this.boss.hp = Math.min(this.boss.max, h.hp + 1); if (this.mac) { this.boss.hp = h.hp; this.kur_kaz(this.boss); } }
      this.emit('respawn', p.x, p.y);
    }
    hurt(from) {
      const p = this.p; if (p.inv > 0 || p.biber > 0 || p.dead || this.done) return;
      if (this.uz && this.uzKoru(from)) return;
      p.hp--; p.inv = K.inv; p.slam = 0; p.atk = 9; p.ctl = .24; p.jumping = false;
      p.vx = this.L.kayak ? 240 : (p.x < from ? -1 : 1) * 390; p.vy = this.L.kayak ? -330 : -500; p.ground = false; this.freeze = .07; this.combo = 0;
      this.emit('hurt', p.x, p.y - 40);
      if (p.hp <= 0) this.die();
    }
    die() { const p = this.p; if (!this.kolay) this.hak--; p.dead = .001; p.vy = -760; p.vx = 0; this.emit('die', p.x, p.y - 40); }

    stepMovers(dt) {
      const p = this.p;
      for (const m of this.movers) {
        const ox = m.x, oy = m.y;
        if (m.kind === 'mv') { const a = (this.t / m.per + m.ph) * 2 * Math.PI; m.x = m.bx + (1 - Math.cos(a)) / 2 * m.ax * 1; m.y = m.by - (1 - Math.cos(a)) / 2 * m.ay; }
        else {
          if (m.st === 0 && p.ride === m && !p.dead) { m.st = 1; m.t = 0; this.emit('creak', m.x + m.w / 2, m.y); }
          if (m.st === 1 && (m.t += dt) > .6) { m.st = 2; m.t = 0; m.fy = 0; this.emit('crumble', m.x + m.w / 2, m.y); }
          if (m.st === 2) { m.t += dt; m.fy += 900 * m.t * dt; if (m.t > 2.2) { m.st = 0; m.t = 0; } }
        }
        m.dx = m.x - ox; m.dy = m.y - oy;
        if (p.ride === m && !p.dead && p.ground) { this.moveX(p, m.dx); p.y = m.y; }
      }
    }

    stepPlayer(dt, inp) {
      const p = this.p, L = this.L;
      if (this.gec) { // mağaraya giriyor
        const g = this.gec, o = g.t; g.t += dt; p.vx = p.vy = 0; p.atk = 9; if (o < .3 && g.t >= .3 && g.k.es < 0) { this.emit('gizliyol', p.x, p.y, { ad: g.k.giz }); p.ground = true; } else if (o < .3 && g.t >= .3) { const k = this.kapilar[g.k.es]; if (k.z >= 0) { const z = this.zulas[k.z]; z.n = z.yem.length; z.bos = true; z.t = 9; } p.x = k.x; p.y = k.y; p.ground = true; p.ride = null; this.safe = { x: p.x, y: p.y }; this.emit('kapi2', p.x, p.y); } if (g.t > .6) { this.gec = null; p.inv = 0; } return;
      }
      { const k = inp.d && !this.dw && p.ctl <= 0 && !p.slam && this.kapi(); this.dw = inp.d; if (k) { this.gec = { t: 0, k }; p.inv = 9; p.vx = 0; p.buf = p.hbuf = 0; p.x += (k.x - p.x) * .5; this.emit('kapi', k.x, k.y); return; } }
      p.inv -= dt; p.buf -= dt; p.hbuf -= dt; p.coy -= dt; p.ctl -= dt; p.drop -= dt; p.atk += dt; p.land += dt; p.ye += dt; p.tonk += dt; for (const k in SURE) if (p[k] > 0 && (p[k] -= dt) <= 0) { p[k] = 0; this.emit('gucbitti', p.x, p.y - 90, { g: k }); } const kos = K.run * (p.biber > 0 ? 1.3 : 1);
      const kay = L.kayak && !this.done, want = kay ? 1 : p.ctl > 0 ? 0 : (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
      const ice = p.ground && (L.tur(p.x) === 3 || L.tur(p.x) === 5) && !p.ride && p.tt === 1;
      if (kay) this.kay(p, inp, dt); else if (p.slam) p.vx = ap(p.vx, 0, 3000 * dt);
      else if (want) {
        const turn = p.vx * want < 0;
        p.vx = ap(p.vx, want * kos, (p.ground ? (ice ? K.iceAcc : K.acc) * (turn ? 1.5 : 1) : K.airAcc) * dt);
        if (p.atk > .2) p.face = want;
      } else if (p.ctl <= 0) p.vx = ap(p.vx, 0, (p.ground ? (ice ? K.iceDec : K.dec) : K.airDec) * dt);

      if (p.ground) { p.coy = K.coyote; p.cift = 0; }
      if (p.buf > 0 && p.ctl <= 0 && !p.slam) {
        if (inp.d && p.ground && (p.tt === 2 || p.ride)) { p.drop = .18; p.buf = 0; p.ground = false; p.ride = null; }
        else if (p.coy > 0) { p.vy = -K.jump * this.zc(p.x); p.jumping = true; p.ground = false; p.ride = null; p.buf = p.coy = 0; this.emit('jump', p.x, p.y); }
        else if (this.uz && this.uzZipla(p)) { }
        else if ((p.tuy > 0 || p.kim) && !p.ground && !p.cift) { p.cift = 1; p.vy = -K.jump * .94 * this.zc(p.x); p.jumping = true; p.buf = 0; this.emit('cift', p.x, p.y); }
      }
      if (p.jumping && !inp.j && p.vy < -K.cut * this.zc(p.x)) { p.vy = -K.cut * this.zc(p.x); p.jumping = false; }
      if (p.vy >= 0) p.jumping = false;
      // vuruş / gümleme
      if (p.hbuf > 0 && p.ctl <= 0) {
        if (!p.ground && inp.d && !p.slam) { p.slam = .001; p.vy = -260; p.hbuf = 0; p.jumping = false; this.emit('slamup', p.x, p.y); }
        else if (p.atk > K.atk && !p.slam) { p.atk = 0; p.hbuf = 0; this.swing++; if (want) p.face = want; if (this.silahli(p)) this.firlat(p); if (!p.ground && p.vy > -100) p.vy = Math.min(p.vy, 60); this.emit('swing', p.x, p.y); }
      }
      if (p.slam) { p.slam += dt; if (p.slam > .13) p.vy = K.slam; else p.vy += 1800 * dt; }
      else { const yc = this.yc(p.x); p.vy = Math.min(K.fall * Math.min(1, yc * 1.5), p.vy + (p.vy < 0 ? (p.vy > -150 && inp.j ? K.gApex : K.gUp) : K.gDown) * yc * dt); } if (p.sems > 0 && inp.j && p.vy > 210 && !p.slam) p.vy = 210; // şemsiye: zıplama basılı kaldıkça süzülür
      if (this.uz) this.uzHiz(dt, inp);

      if (this.moveX(p, p.vx * dt) && Math.abs(p.vx) > 0) { if (kay && this.tile(p.hitX, p.hitY) === 3) { for (let y = 0; y < H; y++) this.crack(p.hitX, y, 1); this.hurt(p.x + 40); } else p.vx = 0; }
      if (L.sinir) p.x = cl(p.x, L.sinir[0] * T + 30, L.sinir[1] * T - 30);
      const was = p.ground, vy = p.vy;
      let r = this.moveY(p, p.vy * dt, p.drop > 0);
      if (r === 1 && p.slam > .13) { // gümleme çatlak blokları deler
        const y = Math.floor((p.ters ? p.y - p.h - 6 : p.y) / T); let any = false;
        for (let x = Math.floor((p.x - p.hw) / T); x <= Math.floor((p.x + p.hw) / T); x++) any = (!p.kim || L.ates) && this.crack(x, y, 0) || any;
        if (any) { this.freeze = .04; r = 0; }
      }
      if (this.uz) r = this.uzYer(r, inp);
      if (r !== 1 && p.vy < 0 && !p.ters && !p.ride && !kay) { const y = L.gy(p.x); if (y < p.y && p.y - y < 48) p.y = y; } // yokuş yukarı minik zıplamada ayak toprağa girmez
      if (kay && r !== 1 && L.gy(p.x) < p.y) { p.y = L.gy(p.x); r = 1; } // yükselirken yamaca değdi
      if (r === 1 && vy > 60 && !p.slam && !p.ters && this.yaylar.length) { const y = this.yaylar.find(q => Math.abs(q.y - p.y) < 3 && Math.abs(q.x - p.x) < q.r + 12); if (y) { p.vy = -K.spring; p.ground = false; p.jumping = false; p.coy = 0; p.y -= 2; y.t = 0; r = 0; this.emit('tente', p.x, p.y); } }
      for (const y of this.yaylar) y.t += dt;
      for (const q of this.sokak) { const yak = !p.dead && p.ground && Math.abs(p.x - q.x) < 110 && Math.abs(p.y - q.y) < 90 && Math.abs(p.vx) < 60; if (yak && !q.k) this.emit('sokak', q.x, q.y, { ad: q.ad, ilk: 1 }); q.k = yak ? q.k + dt : 0; if (!q.ok && q.k > 1.6) { q.ok = 1; this.para += 5; this.puan(500); this.emit('sokak', q.x, q.y, { ad: q.ad }); } }
      p.ground = r === 1; if (p.ground && L.bantlar.length) for (const q of L.bantlar) if (p.x > q.x0 && p.x < q.x1 && Math.abs(p.y - q.y) < 6) this.moveX(p, q.v * dt);
      if (p.ground) {
        p.vy = 0; p.air = 0; p.run += Math.abs(p.vx) * dt;
        if (!was) { p.land = 0; this.emit(p.slam ? 'slam' : 'land', p.x, p.y, { v: vy }); if (p.slam) this.shock(p.x, p.y); }
        p.slam = 0;
        const cx = Math.floor(p.x / T);
        if (!p.ride && p.tt === 1 && L.cols[cx] && L.cols[cx - 1] && L.cols[cx + 1] && Math.abs(p.y - L.gy(p.x)) < 2 && !this.gey.some(g => Math.abs(g.x - p.x) < 90) && (!kay || [1, 2, 3, 4, 5, 6, 7].every(k => L.cols[cx + k]))) this.safe = { x: p.x, y: p.y };
      } else { p.air += dt; if (r === -1) p.vy = 0; }
      // yaylı mantar
      for (const z of this.zulas) z.t += dt;
      for (const s of this.springs) { s.t += dt; if (!p.ters && Math.abs(p.x - s.x) < 44 && p.y > s.y - 40 && p.y <= s.y + 2 && (vy > 60 || kay && p.ground)) { p.vy = -K.spring * (L.ates ? this.zc(p.x) : 1); p.y = s.y - 41; p.ground = false; p.jumping = false; p.slam = 0; p.coy = 0; s.t = 0; this.emit('spring', s.x, s.y); } }
      if (p.atk > K.hitA && p.atk < K.hitB) this.hitbox();
      // kontrol noktası
      this.cps.forEach((c, i) => { if (!c.on && !p.ters && Math.abs(c.x - p.x) < 60 && Math.abs(c.y - p.y) < 200) { c.on = 1; if (i > this.cp) this.cp = i; if (!this.sert) p.hp = Math.min(p.maxHp, p.hp + 1); this.emit('cp', c.x, c.y - 90, { son: c.son }); c.ts = this.t; } });
      // sıvıya düşme
      if (p.y - 26 > (L.ates ? this.suY(p.x) : LIQ) || p.ters && p.y < -40) {
        p.ters = 0;
        this.emit('splash', p.x, LIQ); p.hp--; p.slam = 0; this.combo = 0;
        if (p.hp <= 0) this.die(); else { p.x = this.safe.x; p.y = this.safe.y; p.vx = p.vy = 0; p.inv = 1.6; p.ctl = .2; this.emit('warp', p.x, p.y); }
      }
    }
    // kazan kayağı: yokuş aşağı hızlanır, yukarı yavaşlar. İleri biraz iter, geri frenler; hiç durmaz
    kay(p, inp, dt) {
      const uz = this.L.sonsuz ? p.x / T : 0; if (uz) this.zor = this.zork(Math.min(1, .25 + uz / 1800)); // sonsuz kayak gittikçe hızlanır
      const g = this.L.gy, a = g(p.x - 30), b = g(p.x + 30), e = a < 1e4 && b < 1e4 ? (b - a) / 60 : 0, h = cl(480 + (p.ground ? 260 * e : 0), 340, 640) * (p.biber > 0 ? 1.2 : 1) * (1 + Math.min(.3, uz / 3400)) + (inp.r ? 80 : 0) - (inp.l ? 170 : 0);
      p.vx = ap(p.vx, h, (p.vx < 300 ? 1500 : p.ground ? 700 : 420) * dt); p.face = 1;
    }
    box(e, x0, y0, x1, y1) { return e.x + e.hw > x0 && e.x - e.hw < x1 && e.y > y0 && e.y - e.h < y1; }
    hitbox() {
      const p = this.p, f = p.face, uz = p.pazi > 0 || p.tokmak > 0 ? 160 : 100, x0 = f > 0 ? p.x - 14 : p.x - uz, x1 = f > 0 ? p.x + uz : p.x + 14, y0 = p.ters ? p.y - p.h - 6 : p.y - (p.pazi > 0 ? 170 : this.L.kayak ? 190 : 124), y1 = p.ters ? p.y + 46 : p.y + 6;
      let hit = 0; const W = p.no ? 'sw2' : 'sw'; // her oyuncunun vuruşu ayrı sayılır
      for (const e of this.ents) {
        if (e[W] === this.swing || e.st === 'gone' || e.st === 'otur' || e.st === 'fly' || e.st === 'balon' || !this.box(e, x0, y0, x1, y1)) continue;
        e[W] = this.swing; hit = 1;
        if (e.kas && !p.pazi && e.st === 'act') { this.kask(e, f); this.freeze = .05; continue; }
        if (e.st === 'stun' || (p.pazi > 0 && e.tur !== 'asirgan')) { this.launch(e, f * 860, -330); this.freeze = .06; this.addCombo(e); this.emit('bat', e.x, e.y - e.h / 2, { dir: f }); }
        else { this.stunEnt(e, f * 210, -340); this.freeze = .05; }
      }
      for (const s of this.shots) if (!s.mine && s.bat && s.x + s.r > x0 && s.x - s.r < x1 && s.y + s.r > y0 - 20 && s.y - s.r < y1 + 10) {
        s.mine = 1; s.vx = f * 900; s.vy = -160; s.g = 420; s.life = 2; hit = 1; this.freeze = .05;
        if (this.boss) { const b = this.boss, dx = b.x - s.x, dy = b.y - b.h / 2 - s.y, d = Math.hypot(dx, dy) || 1; if ((dx * f > 0 || b.type === 'dede') && (!b.gizli || b.type === 'mudur')) { s.vx = dx / d * 950; s.vy = dy / d * 950; s.g = 0; } }
        this.emit('bat', s.x, s.y, { dir: f });
      }
      for (let x = Math.floor(x0 / T); x <= Math.floor(x1 / T); x++) for (let y = Math.floor(y0 / T); y <= Math.floor((y1 - 10) / T); y++) if (this.tile(x, y) === 3) { if (p.kim && !this.L.ates) { if (p.sert !== this.swing) { p.sert = this.swing; hit = 1; this.emit('sert', (x + .5) * T, (y + .5) * T, { dir: f }); } } else { this.crack(x, y, f); hit = 1; this.freeze = .035; } }
      for (const o of this.foods) if (o.hidden && Math.abs(o.x - (x0 + x1) / 2) < 84 && o.y > y0 - 60 && o.y < y1 + 20) { o.hidden = false; o.pop = 1; o.vy = -300; o.vx = 0; o.t = 0; hit = 1; this.emit('secret', o.x, o.y); this.puan(200); }
      for (const z of this.zulas) if (z[W] !== this.swing && z.x + z.hw + 24 > x0 && z.x - z.hw - 24 < x1 && z.y > y0 && z.y - z.h < y1 + 8) { z[W] = this.swing; if (this.zula(z, f)) { hit = 1; this.freeze = .045; } }
      for (const o of [...this.springs, ...this.cps]) if (o[W] !== this.swing && Math.abs(o.x - (x0 + x1) / 2) < 84 && Math.abs(o.y - p.y) < 90) { o[W] = this.swing; hit = 1; this.freeze = .035; if ('t' in o) { o.t = .05; this.emit('davul', o.x, o.y - 40); } else { this.emit('tas', o.x, o.y - 80); if (o.on && !o.yem) { o.yem = 1; this.foods.push({ x: o.x, y: o.y - 150, kind: 'bal', r: 46, got: 0, t: 0, pop: 1, yu: 1, vy: -420, vx: -f * 90 }); } } }
      const b = this.boss;
      if (b && !b.dead && !b.gizli && b[W] !== this.swing && this.box(b, x0, y0, x1, y1)) { b[W] = this.swing; hit = 1; this.hitBoss(p.pazi > 0 ? 2 : 1); }
      if (hit && p.clank !== this.swing) p.clank = this.swing;
      else if (p.clank !== this.swing) { const cx = Math.floor((p.x + f * 62) / T), cy = Math.floor((p.y - 40) / T); if (this.tile(cx, cy) === 1) { p.clank = this.swing; p.vx = -f * 150; this.emit('clank', f > 0 ? cx * T : (cx + 1) * T, p.y - 46); } }
    }
    // ── zula ──
    zula(z, dir) {
      if (z.bos && z.son) return false;
      z.t = 0; z.dir = dir;
      if (z.bos) { this.emit('zbos', z.x, z.y - z.h * .5, { tip: z.tip }); return true; }
      const ye = z.yem[z.n++], tepe = z.tip === 'agac'; z.bos = z.n >= z.yem.length;
      ye.forEach((kind, i) => {
        const q = Math.sin(z.id * 12.9 + z.n * 7.3 + i * 4.1), yan = ye.length > 1 ? (i / (ye.length - 1) - .5) * 2 : q * .5;
        this.foods.push({ x: z.x + yan * (tepe ? 42 : 14), y: z.y - (tepe ? 232 : z.tip === 'gizli' ? 24 : z.h * .8), kind, r: 46, got: 0, t: 0, pop: 1, yu: 1, home: this.L.kayak ? 1 : 0, tepe, buy: kind === 'but' && z.son && z.bos && ye.length === 1 ? 1.6 : 1, vy: tepe ? -90 - 60 * Math.abs(q) : dev_(kind) ? -720 : -560 - 130 * Math.abs(q), vx: yan * 170 + (tepe ? 0 : dir * 40) });
      });
      if (z.bos && z.odul) this.foods.push({ x: z.x, y: z.y - z.h * .8, kind: 'o-' + z.odul, r: 50, got: 0, t: 0, pop: 1, yu: 1, vy: -760 * Math.sqrt(Math.min(1, this.yc(z.x))), vx: z.odul === 'kart' || z.odul === 'resim' || z.odul === 'parca' ? 0 : dir * 70 });
      if (z.bos && z.tip === 'kovan' && this.saka) this.arilar(z);
      this.puan(50); this.emit(z.bos && z.son ? 'zpatla' : 'zula', z.x, z.y - z.h * .5, { tip: z.tip, dir, n: ye.length });
      return true;
    }
    addCombo(e) { this.combo++; this.comboT = 2.4; const s = 100 * this.combo; this.puan(s); this.emit('combo', e.x, e.y - e.h - 10, { n: this.combo, s }); }
    stunEnt(e, vx, vy) { if (e.tasi) { e.tasi = 0; this.solen.tabak++; this.emit('geri', e.x, e.y - e.h); } if (e.kas) { e.kas = 0; this.emit('kask', e.x, e.y - e.h, { dir: Math.sign(vx) || 1 }); } e.st = 'stun'; e.stun = K.stun - this.zor; e.vx = vx; e.vy = vy; e.ground = false; e.act = ''; this.puan(50); this.emit('stun', e.x, e.y - e.h / 2); if (!e.dustu) { e.dustu = 1; const n = e.tur === 'asirgan' ? 6 : 1; for (let i = 0; i < n; i++) this.foods.push({ x: e.x, y: e.y - e.h, kind: this.L.yemek(n > 1 ? 1 + (i & 1) : +(e.tur === 'boga'), e.id * 3 + i), r: 46, got: 0, t: 0, pop: 1, yu: 1, home: this.L.kayak ? 1 : 0, vy: -600 - (i % 3) * 70, vx: vx * .5 + (n > 1 ? (i - 2.5) * 70 : 0) }); } }
    kask(e, f) { e.kas = 0; e.sars = .42; e.vx = f * 260; e.vy = -240; e.act = ''; e.t = 0; if (e.tur === 'paytak') e.h = e.d.h; this.puan(50); this.emit('kask', e.x, e.y - e.h, { dir: f }); } // başındaki tencere düşer, kendisi bir an sendeler
    launch(e, vx, vy) { e.kas = 0; e.st = 'fly'; e.vx = vx; e.vy = vy; e.t = 0; e.n = 0; }
    poof(e, food = true) {
      e.st = 'gone'; this.emit('poof', e.x, e.y - e.h / 2);
      if (food) this.foods.push({ x: e.x, y: e.y - 30, kind: e.tur === 'asirgan' ? 'o-torba' : e.tur === 'balik' ? 'balik' : e.tur === 'korbocek' ? e.type === 'misir' ? 'misir' : 'kebap' : this.L.yemek(1, e.id * 5 + 2), r: 46, got: 0, t: 0, pop: 1, vy: -460, vx: 0, home: 1 });
    }
    shock(x, y) {
      for (const z of this.zulas) if (Math.abs(z.x - x) < 130 && Math.abs(z.y - y) < 110) this.zula(z, Math.sign(z.x - x) || 1);
      for (const e of this.ents) if (e.st === 'act' && !e.d.fly && Math.abs(e.x - x) < 150 && Math.abs(e.y - y) < 60) this.stunEnt(e, Math.sign(e.x - x) * 160, -460);
      const b = this.boss; if (b && !b.dead && b.open > 0 && Math.abs(b.x - x) < b.hw + 60 && Math.abs(b.y - y) < 80) this.hitBoss(1);
    }

    stepEnts(dt) {
      let p = this.p;
      for (const e of this.ents) {
        if (e.st === 'gone' || e.st === 'otur') continue;
        if (this.p2) p = this.yakin(e.x, e.y); // iki kişide herkes en yakınındakiyle uğraşır
        const far = Math.abs(e.x - p.x);
        if (far > 1500 && e.st === 'act') continue;
        e.t += dt;
        if (e.st === 'act' && e.sars > 0) { e.sars -= dt; e.vy += 2600 * dt; if (this.moveX(e, e.vx * dt)) e.vx = 0; if (this.moveY(e, e.vy * dt) === 1) { e.vy = 0; e.vx = ap(e.vx, 0, 900 * dt); } }
        else if (e.st === 'balon') { this.balonda(e, dt); continue; }
        else if (e.st === 'act') { if (e.konuk || e.d.fly || e.tav || !this.nobet(e, dt, p)) this['ai_' + (e.konuk ? 'konuk' : e.tur)](e, dt, p.x - e.x, p.y - e.y); }
        else if (e.st === 'stun') {
          e.stun -= dt; e.vy += 2600 * dt;
          if (this.moveX(e, e.vx * dt)) e.vx *= -.5;
          const r = this.moveY(e, e.vy * dt); if (r === 1) { e.vy = e.vy > 380 ? -e.vy * .3 : 0; e.vx = ap(e.vx, 0, 900 * dt); } else if (r === -1) e.vy = 0;
          if (e.tur === 'korbocek' && (e.fit = (e.fit || 0) + dt) > 1.7) { this.patla(e); continue; }
          if (e.stun <= 0) { e.st = 'act'; e.act = ''; e.t = 0; e.vx = 0; e.kiz = 1; if (e.d.fly) { e.act = 'rise'; } this.emit('wake', e.x, e.y - e.h); }
        } else if (e.konuk) { this.yerine(e, dt); continue; }
        else { // vurulup uçan yaratık: önüne geleni devirir
          e.vy += 1500 * dt; e.spin += dt * 16 * Math.sign(e.vx || 1);
          const s = this.moveX(e, e.vx * dt);
          if (s) { if (this.crack(e.hitX, e.hitY, s)) { this.freeze = .03; e.vx *= .8; } else { e.vx *= -.55; e.n++; this.emit('thud', e.x, e.y - 20); } }
          const r = this.moveY(e, e.vy * dt); if (r === 1) { e.vy = -Math.min(420, Math.abs(e.vy) * .6 + 90); e.n += .5; e.vx *= .9; } else if (r === -1) e.vy = 0;
          for (const z of this.zulas) if (z.sw !== e && Math.abs(z.x - e.x) < z.hw + e.hw && e.y > z.y - z.h && e.y - e.h < z.y) { z.sw = e; this.zula(z, Math.sign(e.vx) || 1); }
          for (const o of this.ents) if (o !== e && (o.st === 'act' || o.st === 'stun') && Math.abs(o.x - e.x) < o.hw + e.hw + 8 && Math.abs((o.y - o.h / 2) - (e.y - e.h / 2)) < (o.h + e.h) / 2 + 8) { this.launch(o, e.vx * .92, -380); this.addCombo(o); this.freeze = .05; this.emit('bat', o.x, o.y - o.h / 2, { dir: Math.sign(e.vx) }); }
          if (e.tur === 'korbocek' && (e.n >= 1 || e.t > .9)) { this.patla(e); continue; }
          if (e.t > 1.25 || e.n >= 2) this.poof(e);
        }
        if (e.st !== 'gone' && e.tur !== 'balik' && e.y - 20 > LIQ) { this.emit('splash', e.x, LIQ); this.poof(e, false); continue; }
        // temas
        if (p.dead || e.st === 'fly' || e.st === 'gone' || this.done || e.sars > 0) continue;
        if (!this.box(e, p.x - p.hw + 3, p.y - p.h + 8, p.x + p.hw - 3, p.y + 2)) continue;
        const above = p.vy > 40 && (p.ters ? p.y - p.h > e.y - e.h * .65 : p.y < e.y - e.h * .35);
        if (e.st === 'stun') { if (above && e.d.bin && this.bin(e)) continue; if (above) { p.vy = -K.bounce; p.jumping = false; p.slam = 0; p.coy = 0; p.ground = false; e.stun = Math.max(e.stun, 1.6); e.sq = this.t; this.emit('boing', e.x, e.y - e.h); } continue; }
        if (p.biber > 0) { this.launch(e, (Math.sign(p.vx) || p.face) * 820, -420); this.addCombo(e); this.freeze = .04; this.emit('bat', e.x, e.y - e.h / 2, { dir: p.face }); continue; }
        if (p.slam > .1) { this.stunEnt(e, 0, -200); p.vy = -900; p.slam = 0; p.jumping = false; this.freeze = .06; continue; }
        if (above && e.kas) { this.kask(e, Math.sign(e.x - p.x) || 1); p.vy = -(this.held ? 900 : 640); p.jumping = false; this.freeze = .04; continue; }
        if (above && !e.d.spiky) { this.stunEnt(e, 0, 0); p.vy = -(this.held ? 900 : 640); p.jumping = false; this.freeze = .04; this.emit('stomp', e.x, e.y - e.h); continue; }
        if (!e.d.zararsiz && !e.pasif) this.hurt(e.x);
      }
    }
    yc() { return 1; } zc() { return 1; } // yer çekimi ve zıplama çarpanı: uzayda bölgeye göre değişir
    silahli(p) { return p.bumer > 0 || p.yay > 0; }
    walk(e, dt, v) {
      e.vy += 2600 * dt; e.vx = e.face * v;
      const hit = this.moveX(e, e.vx * dt), r = this.moveY(e, e.vy * dt); e.ground = r === 1; if (r) e.vy = 0;
      const fx = Math.floor((e.x + e.face * (e.hw + 4)) / T), fy = Math.floor((e.y + 4) / T);
      const edge = e.ground && !this.grid(fx, fy) && this.L.gy(e.x + e.face * (e.hw + 4)) - e.y > 46;
      const gey = this.gey.some(g => Math.abs(g.x - (e.x + e.face * 50)) < 26);
      return hit ? 2 : (edge || gey) ? 1 : 0;
    }
    // Kenarda nöbet yok: oyuncu uçurumun ya da duvarın ötesindeyken kenara dayanan hayvan yarım saniyede vazgeçer, sırtını dönüp uzaklaşır. Atlanacak yer boş kalır
    nobet(e, dt, p) {
      if (e.bik > 0) { e.bik -= dt; if (this.walk(e, dt, Math.max(e.d.v, 95))) e.face *= -1; if (e.bik <= 0) { e.ken = 0; e.t = 0; } return true; }
      if (e.act && e.act !== 'rest' && e.act !== 'warn' || !e.ground) return false; const dx = p.x - e.x, s = Math.sign(dx) || 1, x = e.x + s * (e.tur === 'kurbaga' ? 125 : e.hw + 10), y = this.L.gy(x);
      const uc = y - e.y > 46 && !this.grid(Math.floor(x / T), Math.floor((e.y + 4) / T)) || y < e.y - 46 || this.solid(Math.floor(x / T), Math.floor((e.y - 30) / T)); // önü boşluk ya da duvar
      if (!uc || Math.abs(dx) < e.hw + 4 || Math.abs(dx) > 900) { e.ken = 0; return false; }
      if ((e.ken = (e.ken || 0) + dt) < .45) return false; e.ken = 0; e.h = e.d.h;
      if (e.d.v > 0) { e.bik = 2; e.act = ''; e.face = -s; return true; }
      if (e.tur === 'kurbaga') { const g = k => this.L.gy(e.x - s * 230 * k); if ([.3, .55, .74].every(k => Math.abs(g(k) - e.y) < 110)) { e.face = -s; e.hv = -s * 230; e.vy = -860; e.act = 'hop'; e.t = 0; e.ground = false; return true; } }
      return false;
    }
    zork(z) { return this.kolay ? z * .4 : this.sert ? Math.min(1.25, z + .35) : z; } // Rahat, Normal, Zor
    ara(a, b) { return a + (b - a) * this.zor; } // ilk bölümden son bölüme giden değer
    kiz(e) { return e.kiz ? 1.2 : 1; } // uyanan hayvan öfkelidir
    // yırtıcı: görünce kovalar, yaklaşınca çömelip üstüne atlar
    ai_pit(e, dt, dx, dy) {
      const s = Math.sign(dx) || 1, gor = Math.abs(dx) < this.ara(360, 500) && Math.abs(dy) < 130;
      if (e.act === 'hop') { e.vy += 2300 * dt; if (this.moveX(e, e.hv * dt)) e.hv = 0; const r = this.moveY(e, e.vy * dt); if (r === -1) e.vy = 0; if (r === 1 && e.t > .1) { e.vy = 0; e.act = 'rest'; e.t = 0; } }
      else if (e.act === 'warn') { this.walk(e, dt, 0); if (e.t > this.ara(.34, .24) && e.ground) { const v = e.face * this.ara(380, 460), n = [.2, .4, .6].map(k => this.L.gy(e.x + v * k)); e.hv = n.every(y => Math.abs(y - e.y) < 150) ? v : 0; e.vy = -640; e.act = 'hop'; e.t = 0; e.ground = false; this.emit('atla', e.x, e.y - 40); } }
      else if (e.act === 'rest') { this.walk(e, dt, 0); if (e.t > this.ara(.8, .45)) { e.act = ''; e.t = 0; } }
      else if (gor && !this.p.dead) { e.face = s; const k = this.walk(e, dt, Math.abs(dx) > 30 ? this.ara(190, 270) * this.kiz(e) : 0); if (k === 1) e.x -= e.vx * dt; if (Math.abs(dx) < 190 && e.t > .5 && e.ground) { e.act = 'warn'; e.t = 0; } }
      else if (this.walk(e, dt, e.d.v)) e.face *= -1;
    }
    // zırhlı: ağır ağır ama bırakmadan üstüne yürür
    ai_dik(e, dt, dx, dy) { if (Math.abs(dx) < this.ara(380, 520) && Math.abs(dx) > 20 && Math.abs(dy) < 100) { e.face = Math.sign(dx); if (this.walk(e, dt, this.ara(105, 165) * this.kiz(e)) === 1) e.x -= e.vx * dt; } else if (this.walk(e, dt, e.d.v)) e.face *= -1; }
    ai_tuk(e, dt, dx, dy) {
      this.walk(e, dt, 0); if (Math.abs(dx) > 10) e.face = Math.sign(dx);
      const near = Math.abs(dx) < 700 && Math.abs(dy) < 420, ara = this.ara(1.8, 1.25);
      if (!near) { e.t = Math.min(e.t, .9); return; }
      if (e.t > ara || (e.ik && e.t > .3)) { e.ik = !e.ik && this.zor > .4; e.t = 0; const ft = .85, g = 900, on = this.p.vx * ft * .4; this.shots.push({ kind: e.d.at || 'tohum', x: e.x + e.face * 22, y: e.y - 58, vx: cl((dx + on) / ft, -620, 620), vy: cl((dy + 20) / ft - g * ft / 2, -620, -120), g, r: 15, bat: 1, life: 3 }); this.emit('spit', e.x, e.y - 58); } // sonraki bölümlerde arka arkaya iki tane
    }
    ai_boga(e, dt, dx, dy) {
      if (e.act === 'warn') { this.walk(e, dt, 0); if (e.t > this.ara(.5, .36)) { e.act = 'run'; e.t = 0; this.emit('charge', e.x, e.y); } }
      else if (e.act === 'run') {
        const r = this.walk(e, dt, this.ara(570, 690));
        if (r === 2) { this.stunEnt(e, -e.face * 200, -380); e.stun = 2.4; this.emit('thud', e.x, e.y - 30, { big: 1 }); }
        else if (r === 1 || e.t > 1.7) { e.act = 'rest'; e.t = 0; }
      } else if (e.act === 'rest') { this.walk(e, dt, 0); if (e.t > this.ara(.75, .4)) { e.act = ''; e.face *= -1; } }
      else { if (this.walk(e, dt, e.d.v)) e.face *= -1; if (Math.abs(dx) < this.ara(450, 560) && Math.abs(dy) < 90 && e.ground) { e.face = Math.sign(dx) || 1; e.act = 'warn'; e.t = 0; this.emit('snort', e.x, e.y - 50); } }
    }
    ai_uc(e, dt, dx, dy) {
      if (e.act === 'swoop') {
        e.k += dt / this.ara(1.08, .88); const a = e.k * Math.PI; e.x = e.sx + e.dir * 420 * e.k; e.y = e.sy + Math.sin(a) * e.dep;
        if (this.solid(Math.floor((e.x + e.dir * 34) / T), Math.floor((e.y - 20) / T)) || e.k >= 1) { e.act = 'rise'; e.t = 0; }
      } else if (e.act === 'rise') { const v = this.ara(1.2, 1.7); e.x += cl(e.bx - e.x, -150 * v * dt, 150 * v * dt); e.y += cl(e.by - e.y, -190 * v * dt, 190 * v * dt); e.face = Math.sign(e.bx - e.x) || e.face; if (Math.abs(e.x - e.bx) < 4 && Math.abs(e.y - e.by) < 4) { e.act = ''; e.t = 0; } }
      else if (e.act === 'aim') { e.y += Math.sin(e.t * 40) * .6; if (e.t > this.ara(.38, .3)) { e.act = 'swoop'; e.k = 0; e.sx = e.x; e.sy = e.y; e.dir = e.face; e.dep = cl(this.p.y - e.y - 18, 40, 330); this.emit('screech', e.x, e.y); } }
      else { e.x = e.bx + Math.sin(this.t * .9 + e.id) * 70; e.y = e.by + Math.sin(this.t * 2.2 + e.id) * 14; e.face = dx > 0 ? 1 : -1; if (e.t > this.ara(1, .5) && Math.abs(dx) < this.ara(350, 420) && Math.abs(dx) > 60 && dy > 0 && dy < 420) { e.act = 'aim'; e.t = 0; e.bx2 = 0; } }
    }
    // örümcek: ipinden sarkar, altına gelince hızla iner, yavaşça geri çıkar
    ai_orumcek(e, dt, dx, dy) {
      if (e.act === 'warn') { e.y = e.by + Math.sin(e.t * 46) * 2; if (e.t > this.ara(.34, .26)) { e.act = 'in'; e.t = 0; e.hd = Math.min(this.L.gy(e.x) - 14, this.p.y - 6, e.by + 420); this.emit('ip', e.x, e.y); } }
      else if (e.act === 'in') { e.y = Math.min(e.hd, e.y + this.ara(880, 1080) * dt); if (e.y >= e.hd) { e.y = e.hd; e.act = 'dur'; e.t = 0; } }
      else if (e.act === 'dur') { e.y = e.hd + Math.sin(e.t * 9) * 5 * Math.exp(-e.t * 2); if (e.t > .7) { e.act = 'rise'; e.t = 0; } }
      else if (e.act === 'rise') { const v = this.ara(170, 260); e.x += cl(e.bx - e.x, -200 * dt, 200 * dt); e.y += cl(e.by - e.y, -v * dt, v * dt); if (Math.abs(e.y - e.by) < 3 && Math.abs(e.x - e.bx) < 3) { e.act = ''; e.t = 0; } }
      else { e.y = e.by + Math.sin(this.t * 1.7 + e.id) * 10; if (e.t > .4 && Math.abs(dx) < 140 && dy > 20 && dy < 520) { e.act = 'warn'; e.t = 0; } }
    }
    // kurbağa: şişer, oyuncuya doğru zıplar; önü boşluksa yerinde sıçrar
    ai_kurbaga(e, dt, dx, dy) {
      if (e.act === 'hop') { e.vy += 2300 * dt; if (this.moveX(e, e.hv * dt)) e.hv *= -.4; const r = this.moveY(e, e.vy * dt); if (r === -1) e.vy = 0; if (r === 1 && e.t > .1) { e.vy = 0; e.act = ''; e.t = 0; this.emit('sicra', e.x, e.y); } return; }
      this.walk(e, dt, 0); if (Math.abs(dx) > 12) e.face = Math.sign(dx); const yak = Math.abs(dx) < 640 && Math.abs(dy) < 360, hz = this.ara(360, 430);
      if (e.act === 'warn') { if (e.t > this.ara(.32, .24) && e.ground) { const v = cl(dx / .74, -hz, hz), y = this.L.gy(e.x + v * .74), y2 = this.L.gy(e.x + v * .37); e.hv = y < 1e4 && y2 < 1e4 && Math.abs(y - e.y) < 150 ? v : 0; e.vy = -860; e.act = 'hop'; e.t = 0; e.ground = false; this.emit('vrak', e.x, e.y - 40, { ad: e.type }); } }
      else if (yak && e.t > this.ara(.65, .35)) { e.act = 'warn'; e.t = 0; }
    }
    // paytak: oyuncuyu görünce kendini karnının üstüne atıp kayar
    ai_paytak(e, dt, dx, dy) {
      if (e.act === 'warn') { this.walk(e, dt, 0); if (e.t > this.ara(.42, .28)) { e.act = 'run'; e.t = 0; e.h = e.d.hr || 46; this.emit('kay', e.x, e.y); } }
      else if (e.act === 'run') { const r = this.walk(e, dt, this.ara(620, 720) * Math.max(.25, 1 - Math.max(0, e.t - .9))); if (r === 2) { e.h = e.d.h; this.stunEnt(e, -e.face * 160, -320); this.emit('thud', e.x, e.y - 20); } else if (r === 1 || e.t > 1.6) { e.act = 'rest'; e.t = 0; e.h = e.d.h; } }
      else if (e.act === 'rest') { this.walk(e, dt, 0); if (e.t > this.ara(.7, .4)) { e.act = ''; e.t = 0; } }
      else { e.h = e.d.h; if (this.walk(e, dt, e.d.v)) e.face *= -1; if (e.t > .35 && Math.abs(dx) < 520 && Math.abs(dy) < 80 && e.ground) { e.face = Math.sign(dx) || 1; e.act = 'warn'; e.t = 0; this.emit('vik', e.x, e.y - 60, { ad: e.type }); } }
    }
    // aşırgan: zararsız yemek hırsızı. Kaçar; vurulunca torbası dökülür
    ai_asirgan(e, dt, dx, dy) {
      const yak = Math.abs(dx) < 430 && Math.abs(dy) < 260;
      if (e.act === 'hop') { e.vy += 2300 * dt; if (this.moveX(e, e.face * 440 * dt)) e.act = 'kac'; const r = this.moveY(e, e.vy * dt); if (r) { e.vy = 0; if (r === 1 && e.t > .1) { e.act = 'kac'; e.t = 0; } } }
      else if (e.act === 'kac') { if (!e.don_ && e.t > .5) { e.face = -Math.sign(dx) || 1; } e.don_ = Math.max(0, (e.don_ || 0) - dt); if (this.walk(e, dt, 350) && e.ground) { e.face *= -1; e.don_ = 1.4; if (Math.abs(dx) < 260) { e.act = 'hop'; e.vy = -900; e.t = 0; this.emit('hihi', e.x, e.y - 70); } } if (!yak && Math.abs(dx) > 760) { e.act = ''; e.t = 0; } }
      else { this.walk(e, dt, 0); if (yak) { e.act = 'kac'; e.t = .6; e.face = -Math.sign(dx) || 1; this.emit('hihi', e.x, e.y - 70); } }
    }
    // kor böceği: yaklaşınca fitili yanar, yanarken peşinden koşar, sonra patlar. Vurup uzağa yollanabilir, çatlak taşı da kırar
    ai_korbocek(e, dt, dx, dy) {
      if (e.act === 'warn') { if (Math.abs(dx) > 30) e.face = Math.sign(dx); if (this.walk(e, dt, Math.abs(dx) > 30 ? this.ara(120, 200) : 0) === 1) e.x -= e.vx * dt; if (e.t > 1.05) this.patla(e); }
      else { if (this.walk(e, dt, e.d.v)) e.face *= -1; if (Math.abs(dx) < 260 && Math.abs(dy) < 120) { e.face = Math.sign(dx) || 1; e.act = 'warn'; e.t = 0; this.emit('fitil', e.x, e.y - 50); } }
    }
    patla(e) {
      const x = e.x, y = e.y - 26; e.st = 'gone'; this.emit('patla', x, y); this.freeze = .05;
      for (const p of this.oyuncular()) if (Math.abs(p.x - x) < 125 && Math.abs(p.y - 40 - y) < 125) { if (this.p2) this.sec(p); this.hurt(x); }
      for (const o of this.ents) if (o !== e && (o.st === 'act' || o.st === 'stun') && Math.hypot(o.x - x, o.y - 30 - y) < 175) { this.launch(o, (Math.sign(o.x - x) || 1) * 620, -520); this.addCombo(o); }
      for (const z of this.zulas) if (Math.abs(z.x - x) < 150 && Math.abs(z.y - 40 - y) < 140) this.zula(z, Math.sign(z.x - x) || 1);
      const cx = Math.floor(x / T), cy = Math.floor(y / T); for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) this.crack(cx + i, cy + j, Math.sign(i) || 1);
      this.foods.push({ x, y, kind: e.type === 'misir' ? 'misir' : 'kebap', r: 46, got: 0, t: 0, pop: 1, yu: 1, vy: -560, vx: 0 });
    }
    ai_balik(e, dt) { const P = this.ara(2.3, 1.8), k = ((this.t + e.id * .6) % P) / 1.15; if (k < 1) { const q = 4 * k * (1 - k); if (e.y > LIQ + 40 && k < .2) this.emit('blip', e.x, LIQ); e.y = LIQ + 60 - q * (LIQ + 60 - e.by + 130); e.vy = k < .5 ? -1 : 1; e.x = e.bx; } else { e.y = LIQ + 300; } }

    stepShots(dt) {
      let p = this.p;
      for (const s of this.shots) {
        if (this.p2) p = this.yakin(s.x, s.y + 40);
        s.life -= dt; s.age = (s.age || 0) + dt; if (s.don) { s.vx -= s.don * 2300 * dt; if (s.age > .35 && Math.hypot(s.x - p.x, s.y - p.y + 40) < 46) s.life = 0; } s.vy += (s.g || 0) * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        const tx = Math.floor(s.x / T), ty = Math.floor(s.y / T);
        if (s.kind === 'dalga') { if (this.solid(tx, Math.floor((s.y - 10) / T))) s.life = 0; }
        else if (this.solid(tx, ty)) { if (s.mine) { this.crack(tx, ty, Math.sign(s.vx)); if (s.don) s.don = 0; } s.life = 0; this.emit('pop', s.x, s.y, { kind: s.kind }); }
        if (s.life <= 0) continue;
        if (s.mine) {
          for (const e of this.ents) if (e.st === 'act' && Math.abs(e.x - s.x) < e.hw + s.r && s.y > e.y - e.h - s.r && s.y < e.y + s.r) { if (SILAH[s.kind]) { if (s.vur === e) break; s.vur = e; if (s.dev && e.tur !== 'asirgan') { this.launch(e, Math.sign(s.vx) * 860, -330); this.freeze = .05; this.addCombo(e); this.emit('bat', e.x, e.y - e.h / 2, { dir: Math.sign(s.vx) }); } else if (SILAH[s.kind] === 3) this.balonla(e); else if (e.st === 'act') this.stunEnt(e, Math.sign(s.vx) * 200, -300); if (SILAH[s.kind] === 2) break; } else this.stunEnt(e, Math.sign(s.vx) * 200, -360); s.life = 0; this.emit('pop', s.x, s.y, { kind: s.kind }); break; }
          const b = this.boss; if (b && b.type === 'dede') { if (!b.gizli && !b.dead && s.x > b.x - 210 && s.y > b.y - b.h) { s.life = 0; if (s.kind === 'yemek') this.besle(s); } } else if (b && !b.dead && Math.abs(b.x - s.x) < b.hw + s.r && s.y > b.y - b.h - s.r && s.y < b.y + s.r) { s.life = 0; this.emit('pop', s.x, s.y, { kind: s.kind }); if (SILAH[s.kind]) { if (b.open > 0) this.hitBoss(s.dev ? 2 : 1); } else if (!(b.open > 0)) { if (b.type === 'kozkanat' && !b.top || b.day && (b.dol = (b.dol || 0) + 1) < b.day) { b.top = 1; b.flash = 0; this.freeze = .06; this.emit('bosshit', s.x, s.y, { dir: Math.sign(s.vx) || 1, top: 1 }); } else this.dazeBoss(b.type === 'kozkanat' ? 2.3 : b.arka ? 2.2 : 2.6); } } // Közkanat iki topta düşer
        } else if (s.kind === 'yemek') { if (!p.dead && Math.abs(p.x - s.x) < p.hw + 14 && s.y > p.y - p.h && s.y < p.y) { s.life = 0; p.ye = 0; this.puan(100); this.emit('yedi', p.x, p.y - 100); } } // misafirinkini kendi yer
        else if (!p.dead && Math.abs(p.x - s.x) < p.hw + s.r - 5 && s.y + s.r - 5 > p.y - p.h && s.y - s.r + 5 < p.y) { this.hurt(s.x - s.vx * .1); if (s.kind !== 'dalga') { s.life = 0; this.emit('pop', s.x, s.y, { kind: s.kind }); } }
      }
      this.shots = this.shots.filter(s => s.life > 0 && s.y < H * T + 100);
    }
    stepHaz(dt) {
      let p = this.p;
      for (const i of this.ice) {
        if (this.p2) p = this.yakin(i.x, i.y + 78);
        i.t += dt;
        if (i.st === 0 && Math.abs(p.x + p.vx * .35 - i.x) < 70 && p.y > i.y && !p.dead) { i.st = 1; i.t = 0; this.emit('creak', i.x, i.y + 30); }
        else if (i.st === 1 && i.t > .5) { i.st = 2; i.vy = 0; }
        else if (i.st === 2) {
          i.vy += 2200 * dt; i.y += i.vy * dt;
          if (Math.abs(p.x - i.x) < p.hw + 13 && i.y + 78 > p.y - p.h && i.y < p.y) { this.hurt(i.x); i.st = 3; i.t = 0; this.emit('shatter', i.x, i.y + 60); }
          for (const e of this.ents) if (e.st === 'act' && Math.abs(e.x - i.x) < e.hw + 12 && i.y + 78 > e.y - e.h && i.y < e.y) { this.stunEnt(e, 0, -200); i.st = 3; i.t = 0; this.emit('shatter', i.x, i.y + 60); }
          if (i.st === 2 && (this.solid(Math.floor(i.x / T), Math.floor((i.y + 76) / T)) && i.y > i.by + 40 || i.y > LIQ)) { i.st = 3; i.t = 0; this.emit('shatter', i.x, i.y + 60, { ad: i.ad }); if (i.ad && !i.bir) { i.bir = 1; this.foods.push({ x: i.x, y: i.y + 30, kind: this.L.yemek(i.ad === 'tavanl' ? 0 : 1, i.x / T | 0), r: 46, got: 0, t: 0, pop: 1, yu: 1, vy: -480, vx: 60 * (Math.sign(p.x - i.x) || 1) }); } } // düşen eşya ilk kırılışında içindekini saçar
        } else if (i.st === 3 && i.t > 3) { i.st = 0; i.y = i.by; i.vy = 0; i.t = 0; }
      }
      for (const g of this.gey) {
        if (this.p2) p = this.yakin(g.x, g.y);
        const k = ((this.t / 3.2 + g.ph) % 1) * 3.2, was = g.on; g.warn = k > 1.4 && k < 2.1 ? (k - 1.4) / .7 : 0; g.on = k >= 2.1 ? Math.min(1, (k - 2.1) * 8) * Math.min(1, (3.2 - k) * 6) : 0;
        if (g.on && !was) this.emit('geyser', g.x, g.y);
        if (g.on > .4 && !p.dead && Math.abs(p.x - g.x) < p.hw + 18 && p.y > g.y - 215 && p.y <= g.y + 4) this.hurt(g.x);
      }
    }
    stepFoods(dt) {
      let p = this.p;
      for (const f of this.foods) {
        if (f.got) { f.got += dt; continue; }
        f.t += dt; if (f.hidden) continue; if (this.p2) p = this.yakin(f.x, f.y + 40);
        if (f.pop) {
          f.vy += 1500 * this.yc(f.x) * dt; const b = { x: f.x, y: f.y + 20, hw: 14, h: 30 };
          if (f.yu && f.vx) { const L = this.L, k = Math.floor((f.x + Math.sign(f.vx) * 26) / T); if (!L.cols[k] || k >= L.W - 1) f.vx *= -1; }
          if (this.moveX(b, (f.vx || 0) * dt) && f.yu) f.vx *= -.6;
          if (this.moveY(b, f.vy * dt) === 1) { if (f.yu) { if (dev_(f.kind) && f.vy > 160) { this.emit('devdus', f.x, f.y + 20); f.vy = f.dus ? 0 : -200; f.dus = 1; f.iniT = 0; f.vx = 0; } else if (f.vy > 160) { this.emit('sek', f.x, f.y + 20, { v: f.vy }); f.vy *= -.52; f.vx *= .72; } else { f.vy = 0; f.vx = ap(f.vx, 0, 260 * dt); } } else f.vy = f.vy > 200 ? -f.vy * .35 : 0; }
          if (f.yu && !dev_(f.kind) && !odul_(f.kind)) f.don = (f.don || 0) + f.vx * dt / 24; f.x = b.x; f.y = b.y - 20;
          if (f.home && f.t > .45) { const dx = p.x - f.x, dy = p.y - 40 - f.y, d = Math.hypot(dx, dy); if (d < 520) { f.x += dx / d * 900 * dt; f.y += dy / d * 900 * dt; f.vy = 0; } }
          if (f.y > LIQ + 60) { f.got = 9; continue; }
        }
        if (p.dead || (f.pop && f.t < (f.yu ? .34 : .22))) continue;
        if (Math.abs(f.x - p.x) < p.hw + (dev_(f.kind) ? 84 : f.r - 8) && f.y > p.y - p.h - 26 && f.y < p.y + 24) {
          if (dev_(f.kind)) { if ((f.isT = (f.isT || 0) - dt) > 0) continue; f.isir = (f.isir || 0) + 1; f.isT = .12; p.ye = 0; this.chain++; this.chainT = 1.6; const s = DEGER[f.kind] / 5; this.puan(s); this.emit('isir', f.x, f.y - 60, { s, n: f.isir, kind: f.kind }); if (f.isir < 5) continue; }
          f.got = .001;
          if (f.kind === 'gunes') { this.suns++; this.puan(1000); this.emit('sun', f.x, f.y, { n: this.suns }); }
          else if (odul_(f.kind)) this.odul(f.kind.slice(2), f);
          else {
            const pr = G.PARA && G.PARA[f.kind]; if (pr) { this.para += pr; this.emit('para', f.x, f.y, { n: pr }); } else p.ye = 0; if (f.tepe && f.vy > 240 && f.y < p.y - 60) { p.tonk = 0; this.emit('tonk', p.x, p.y - 100); } if (f.buy > 1) { this.puan(500); this.emit('koca', p.x, p.y - 110); }
            this.count++; if (this.saka && f.kind === 'muz') this.kabuk(); if (dev_(f.kind)) this.emit('ziyafet', p.x, p.y - 120, { kind: f.kind, s: DEGER[f.kind] }); else { const o = this.kat(); this.chain++; this.chainT = 1.6; const m = this.kat(), s = (DEGER[f.kind] || 100) * m; this.puan(s); this.emit('eat', f.x, f.y, { kind: f.kind, n: this.chain, s, m }); if (m > o) this.emit('kat', p.x, p.y - 130, { m }); }
            if (this.count === this.quota) this.emit('quota', p.x, p.y - 110);
          }
        }
      }
    }
    odul(k, f) { // canlar, kalpler, altın torbası ve süreli güçler
      const p = this.p; if (k === 'can') return this.canVer(1); if (k === 'kalp') { p.hp = p.maxHp; this.emit('tamkalp', f.x, f.y); return; } if (k === 'torba') { this.puan(2500); this.emit('torba', f.x, f.y, { s: 2500 }); return; }
      p[k] = SURE[k]; this.emit('guc', p.x, p.y - 120, { g: k });
    }
    checkGoal(dt) {
      if (this.L.sahne || this.L.ucus) return; // ana sayfadaki kazan bölüm sonu değil
      const g = this.L.goal, p = this.p; this.goalMsg = (this.goalMsg || 0) - dt;
      if (this.L.kayak) { if (p.x > g.x - 90 && p.ground) this.win(); return; } // kazan sütunun üstünden uçarsa da biter
      if (Math.abs(p.x - g.x) < 90 && p.y > g.y - 170) {
        const q = this.p2 && this.oteki(p); // iki kişide ikisi de kazana gelmeden bitmez
        if (this.count >= this.quota && q && !q.dead && Math.abs(q.x - g.x) > 420) { if (this.goalMsg <= 0) { this.goalMsg = 2.5; this.emit('bekle', p.x, p.y - 120, { kim: q.kim }); } }
        else if (this.count >= this.quota) { if (p.ground) this.win(); }
        else if (this.goalMsg <= 0) { this.goalMsg = 2.5; this.emit('need', g.x, g.y - 190, { n: this.quota - this.count }); }
      }
    }
    prim() { const L = this.L, y = this.total ? Math.min(100, Math.round(this.count / this.total * 100)) : 100, R = []; if (!L.boss) R.push(['yemek', y, y >= 100 ? 10000 : y * 50]); if (!this.deaths) R.push(['ayakta', 0, 3000]); if (L.boss) { R.push(['saglam', this.p.hp, this.p.hp * 1000]); if (this.solen) R.push(['tabak', this.solen.tabak, this.solen.tabak * 500]); } else if (this.suns === 3) R.push(['gunes', 3, 3000]); return R; } // bölüm sonu primleri
    win() { this.rz = this.rozet(); this.primler = this.prim(); for (const q of this.primler) this.puan(q[2]); this.done = { t: 0 }; this.p.vx = 0; this.p.inv = 99; this.emit('win', this.p.x, this.p.y); }

    // ── Bölüm sonu canavarları ──
    mkBoss(b) {
      const d = { gurgur: { hw: 92, h: 150, hp: 10 }, buzdis: { hw: 110, h: 172, hp: 12 }, kozkanat: { hw: 78, h: 120, hp: 18 }, dede: { hw: 120, h: 270, hp: 8 } }[b.type] || G.BOYUT[b.type];
      this.boss = { type: b.type, x: b.x, y: b.y, floor: b.y, hw: d.hw, h: d.h, hp: d.hp, max: d.hp, day: d.day || 0, dol: 0, vx: 0, vy: 0, face: -1, st: 'intro', t: 0, n: 0, open: 0, hits: 0, sw: 0, flash: 9, dead: 0, ground: true };
      if (b.type === 'kozkanat') { this.boss.y = b.y - 420; }
      if (this['kur_' + b.type]) this['kur_' + b.type](this.boss);
      if (b.type === 'dede') { this.boss.gizli = 1; this.solen = { d: 0, n: 0, t: -2.4, tabak: 8, kol: 0, m: b.x }; }
    }
    // ── Büyük Şölen ── konuklar sofraya koşar; sersemletip yerine uçur, yoksa tabak kapar. Sonunda Dağ Dede gelir, Gonca'nın attığı yemekleri ona yolla
    stepSolen(dt) {
      const S = this.solen, b = this.boss, p = this.p, y = this.L.gy(S.m), W = KONUK[S.d]; b.t += dt;
      if (b.dead) { b.dead += dt; if (b.dead > 2.6 && !this.done) this.win(); return; }
      if (this.done || p.dead) return; S.t += dt;
      if (W) {
        if (S.n < W.length && S.t > 0) { const sol = (S.n + S.d) & 1, e = this.mkEnt({ type: W[S.n].replace('+', ''), x: (sol ? 7 : 37) * T, y, kas: W[S.n].endsWith('+') ? 1 : 0 }, this.ents.length); e.konuk = 1; e.t = 0; this.ents.push(e); if (!S.n) this.emit('dalgaK', S.m, y - 330, { n: S.d + 1 }); S.n++; S.t = -[2.3, 2, 1.7][S.d]; }
        else if (S.n === W.length && this.ents.every(e => e.st === 'otur')) { S.d++; S.n = 0; S.t = -2; if (!KONUK[S.d]) { b.gizli = 0; b.x = 41 * T; b.st = 'yur'; b.t = 0; this.emit('gumgum', S.m, y - 330); } }
        if (S.tabak <= 0) { S.tabak = 6; this.emit('bosaldi', S.m, y - 200); for (const q of this.oyuncular()) if (!q.dead) { if (this.p2) this.sec(q); q.hp = 0; this.die(); } }
      } else if (b.st === 'yur') { b.x -= 170 * dt; const k = Math.floor(b.t / .72); if (k !== b.k) { b.k = k; this.emit('slam', b.x - 60, y, { big: 1 }); } if (b.x <= 33 * T) { b.x = 33 * T; b.st = 'ac'; b.t = 0; S.t = -1.6; b.k = 0; this.emit('acim', b.x - 190, y - 330); } }
      else { // ac: aç. Gonca atar, Dede sabırsızca ayağını vurur
        b.ye = (b.ye || 0) - dt; const R = b.hp <= 4; if (S.t > 0) { S.t = R ? -1.25 : -1.6; S.n++; const x0 = S.m - 300, ft = .95, g = 900, hx = p.x + (p.x < x0 ? 0 : 30), D = this.L.yemek; this.shots.push({ kind: 'yemek', ad: D(S.n % 3, S.n * 3), x: x0, y: y - 130, vx: cl((hx - x0) / ft, -700, 900), vy: (p.y - 70 - (y - 130)) / ft - g * ft / 2, g, r: 22, bat: 1, life: 4 }); this.emit('atti', x0, y - 130); }
        if (b.t > (R ? 2.5 : 3.4)) { b.t = 0; this.shots.push({ kind: 'dalga', x: b.x - 170, y, vx: R ? -500 : -430, vy: 0, g: 0, r: 26, life: 3.4 }); this.emit('slam', b.x - 120, y, { big: 1 }); }
      }
    }
    besle(s) { const b = this.boss; b.hp--; b.ye = .7; b.flash = 0; this.puan(500); this.freeze = .05; this.emit('besle', s.x, s.y, { ad: s.ad, n: b.max - b.hp }); if (b.hp <= 0) { b.dead = .4; b.st = 'mut'; this.shots.length = 0; this.p.inv = 99; this.puan(5000); this.emit('doydu', b.x - 190, b.y - 330); } }
    // sofraya koşar, tabağı kapar, kenarda yer, yeniden gelir
    ai_konuk(e, dt) {
      const S = this.solen, d = S.m - e.x, v = HIZ[e.type] * this.kiz(e), son = [this.L.sinir[0] * T + 70, this.L.sinir[1] * T - 70];
      if (e.act === 'ye') { this.walk(e, dt, 0); if (e.t > 1.6) { e.act = ''; e.tasi = 0; } return; }
      if (e.ground && e.t > .75 && (e.type === 'kurbaga' || e.type === 'pit')) { e.vy = e.type === 'pit' ? -420 : -760; e.t = 0; e.ground = false; }
      if (e.act === 'kac') { e.face = Math.sign(-d) || 1; this.walk(e, dt, v * 1.2); if (e.x < son[0] || e.x > son[1]) { e.act = 'ye'; e.t = 0; this.emit('yiyor', e.x, e.y - e.h); } return; }
      e.face = Math.sign(d) || 1; this.walk(e, dt, v); if (Math.abs(d) < 170) { e.act = 'kac'; e.tasi = 1; S.tabak--; this.emit('kap', e.x, e.y - e.h); }
    }
    yerine(e, dt) { // vurulan konuk döne döne sofradaki yerine uçar, yolundakini de uçurur
      const S = this.solen; if (e.kol == null) { e.kol = S.kol++; e.x0 = e.x; e.y0 = e.y; e.t = 0; if (e.tasi) { e.tasi = 0; S.tabak++; } } const k = Math.min(1, e.t / .62), x1 = S.m + YER[e.kol % YER.length], y1 = this.L.gy(S.m);
      e.x = e.x0 + (x1 - e.x0) * k; e.y = e.y0 + (y1 - e.y0) * k - Math.sin(k * Math.PI) * 230; e.spin = k * Math.PI * 2 / .8 * Math.sign(x1 - e.x0 || 1);
      for (const o of this.ents) if (o !== e && (o.st === 'act' || o.st === 'stun') && Math.abs(o.x - e.x) < o.hw + e.hw && Math.abs(o.y - e.y) < 80) { this.launch(o, 0, 0); this.addCombo(o); this.emit('bat', o.x, o.y - 30, { dir: 1 }); }
      if (k >= 1) { e.st = 'otur'; e.y = y1; e.face = Math.sign(S.m - e.x) || 1; this.emit('otur', e.x, e.y - e.h, { n: S.kol }); }
    }
    rage() { return this.boss.hp <= this.boss.max * .55; }
    bst(s) { const b = this.boss; b.st = s; b.t = 0; }
    dazeBoss(t) { const b = this.boss; b.open = t * (this.kolay ? 1.35 : this.sert ? .85 : 1); b.hits = 0; b.top = 0; b.dol = 0; b.vx = 0; this.bst('daze'); this.emit('daze', b.x, b.y - b.h); }
    hitBoss(n) {
      const b = this.boss, p = this.p;
      if (b.type === 'dede') { this.emit('hihi', p.x + 40, p.y - 130); return; }
      if (!(b.open > 0)) { p.vx = -p.face * 420; this.emit('tink', (p.x + b.x) / 2, p.y - 60); return; }
      b.hp -= n; b.hits += n; b.flash = 0; this.freeze = .08; this.puan(250); this.emit('bosshit', (p.x + b.x) / 2, p.y - 60, { dir: p.face });
      if (b.hp <= 0) { b.dead = .001; b.open = 0; this.shots.length = 0; this.freeze = .35; this.puan(5000); p.inv = 99; this.emit('bossdie', b.x, b.y - b.h / 2); }
      else if (b.hits >= 4) { b.open = 0; this.bst('angry'); this.emit('roar', b.x, b.y - b.h); }
    }
    waves(x, y, v = 430) { for (const s of [-1, 1]) this.shots.push({ kind: 'dalga', x: x + s * 60, y: y, vx: s * v, vy: 0, g: 0, r: 26, life: 1.25 }); }
    stepBoss(dt) {
      const b = this.boss, p = this.p, dx = p.x - b.x; b.t += dt; b.flash += dt;
      if (b.dead) { b.dead += dt; if (b.y < b.floor) { b.vy += 1500 * dt; b.y = Math.min(b.floor, b.y + b.vy * dt); } if (b.dead > 2.6 && !this.done) this.win(); return; }
      if (this.done) return;
      if (b.open > 0) { b.gizli = 0; b.open -= dt; if (b.type === 'kozkanat' && b.y < b.floor) { b.vy += 2600 * dt; b.y = Math.min(b.floor, b.y + b.vy * dt); if (b.y === b.floor) { this.emit('slam', b.x, b.y); } } else if (b.y < b.floor) { b.vy += 2600 * dt; b.y = Math.min(b.floor, b.y + b.vy * dt); } if (b.open <= 0) this.bst('angry'); }
      else this['bs_' + b.type](b, dt, dx);
      if (!b.serbest) b.x = cl(b.x, 2 * T + b.hw, 26 * T - b.hw);
      if (!p.dead && !b.arka && !(b.open > 0) && b.st !== 'intro' && b.st !== 'angry' && this.box(b, p.x - p.hw + 8, p.y - p.h + 14, p.x + p.hw - 8, p.y - 2)) {
        if (p.vy > 60 && p.y < b.y - b.h * .55) { p.vy = -900; p.jumping = false; p.slam = 0; p.vx = (p.x < b.x ? -1 : 1) * 260; this.emit('boing', p.x, p.y); }
        else this.hurt(b.x);
      }
    }
    fall(b, dt) { b.vy += 2600 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y >= b.floor) { b.y = b.floor; b.vy = 0; b.vx = 0; return true; } return false; }
    bs_gurgur(b, dt, dx) { // zıplar → dalga; yorulunca açık verir. Baloncuğu geri vur!
      const R = this.rage();
      if (b.st === 'intro') { if (b.t > 1.6) { this.bst('idle'); this.emit('roar', b.x, b.y - b.h); } }
      else if (b.st === 'angry') { if (b.t < .02) { b.vy = -900; b.vx = (b.x > 14 * T ? -1 : 1) * 520; } if (this.fall(b, dt) && b.t > .1) { b.n = 0; this.waves(b.x, b.y); this.emit('slam', b.x, b.y, { big: 1 }); this.bst('idle'); } }
      else if (b.st === 'idle') { b.face = Math.sign(dx) || 1; if (b.t > (R ? .42 : .66)) { if (b.n < (R ? 4 : 3)) { b.n++; b.vy = -1080; b.vx = cl(dx / .83, -520, 520); this.bst('hop'); this.emit('croak', b.x, b.y - b.h); } else this.bst('spit'); } }
      else if (b.st === 'hop') { if (this.fall(b, dt)) { this.waves(b.x, b.y, R ? 500 : 430); this.emit('slam', b.x, b.y, { big: 1 }); this.bst('idle'); } }
      else if (b.st === 'spit') { const N = R ? 4 : 3, k = Math.floor((b.t - .5) / .42); b.face = Math.sign(dx) || 1; if (b.t > .5 && k >= (b.k || 0) && k < N) { b.k = k + 1; const ft = .95, g = 900; this.shots.push({ kind: 'balon', x: b.x + b.face * 60, y: b.y - 110, vx: cl(dx / ft, -620, 620), vy: (p => (p - (b.y - 110)) / ft - g * ft / 2)(this.p.y - 40), g, r: 22, bat: 1, life: 3 }); this.emit('spit', b.x, b.y - 110); } if (b.t > .7 + N * .42) { b.k = 0; b.n = 0; this.dazeBoss(R ? 2.1 : 2.6); } }
      else this.bst('idle');
    }
    bs_buzdis(b, dt, dx) { // koşar → duvara toslayınca açık verir. Kartopunu geri vur!
      const R = this.rage();
      if (b.st === 'intro') { if (b.t > 1.6) { this.bst('warn'); this.emit('roar', b.x, b.y - b.h); } }
      else if (b.st === 'angry') { if (b.t > .8) this.bst('throw'); b.face = Math.sign(dx) || 1; }
      else if (b.st === 'warn') { if (b.t < .1) b.face = Math.sign(dx) || 1; if (b.t > (R ? .55 : .76)) { this.bst('run'); this.emit('charge', b.x, b.y); } }
      else if (b.st === 'run') {
        b.vx = b.face * (R ? 790 : 650); b.x += b.vx * dt;
        if (b.x <= 2 * T + b.hw || b.x >= 26 * T - b.hw) {
          this.emit('slam', b.x + b.face * b.hw, b.y - 60, { big: 1 });
          const n = R ? 6 : 4; for (let i = 0; i < n; i++) this.shots.push({ kind: 'sarkit', x: (3 + ((i * 6.1 + this.t * 7) % 22)) * T, y: 150 - i * 90, vx: 0, vy: 0, g: 900, r: 20, life: 4 });
          if (R && b.n < 1) { b.n++; b.face *= -1; this.bst('warn'); b.t = .15; } else { b.n = 0; this.dazeBoss(R ? 2.2 : 2.8); }
        }
      } else if (b.st === 'throw') { const N = R ? 4 : 3, k = Math.floor((b.t - .4) / .6); b.face = Math.sign(dx) || 1; if (b.t > .4 && k >= (b.k || 0) && k < N) { b.k = k + 1; const ft = .9, g = 1000; this.shots.push({ kind: 'kartopu', x: b.x + b.face * 100, y: b.y - 120, vx: cl(dx / ft, -700, 700), vy: (this.p.y - 40 - (b.y - 120)) / ft - g * ft / 2, g, r: 24, bat: 1, life: 3 }); this.emit('spit', b.x, b.y - 120); } if (b.t > .8 + N * .6) { b.k = 0; this.bst('warn'); } }
      else this.bst('warn');
    }
    bs_kozkanat(b, dt, dx) { // uçar, koştuğun yere ateş atar, iki kez (öfkelenince üç kez, üçlü ateşle) dalar → gagası saplanınca açık verir
      const R = this.rage(), hy = b.floor - 360;
      const hover = v => { const tx = cl(this.p.x + Math.sin(this.t * 1.3) * 260, 4 * T, 24 * T); b.x += cl(tx - b.x, -v * dt, v * dt); b.y += cl(hy + Math.sin(this.t * 3) * 18 - b.y, -520 * dt, 520 * dt); b.face = Math.sign(dx) || 1; };
      if (b.st === 'intro') { hover(60); if (b.t > 1.6) { this.bst('rain'); this.emit('roar', b.x, b.y - b.h); } }
      else if (b.st === 'angry') { hover(260); if (b.t >= .5 && b.t - dt < .5) { this.waves(b.x, b.floor, 460); this.emit('slam', b.x, b.floor, { big: 1 }); } if (b.t > 1.1) this.bst('rain'); } // havalanırken kanat dalgası
      else if (b.st === 'rain') { hover(230); const N = R ? 6 : 5, iv = R ? .38 : .5, k = Math.floor((b.t - .4) / iv); if (b.t > .4 && k >= (b.k || 0) && k < N) { b.k = k + 1; const sx = b.x + b.face * 50, sy = b.y - 50, ex = this.p.x + this.p.vx * .3 - sx, ey = this.p.y - 40 - sy, a = Math.atan2(ey, ex), v = R ? 500 : 460; for (const q of R && k % 2 ? [-.3, 0, .3] : [0]) this.shots.push({ kind: 'ates', x: sx, y: sy, vx: Math.cos(a + q) * v, vy: Math.sin(a + q) * v, g: 0, r: 20, bat: 1, life: 3 }); this.emit('fire', sx, sy); } if (b.t > .6 + N * iv) { b.k = 0; this.bst('aim'); } }
      else if (b.st === 'aim') { if (b.t < .3) { hover(500); b.tx = this.p.x; b.sx = b.x; b.sy = b.y; } if (b.t > (R ? .55 : .7)) { b.sx = b.x; b.sy = b.y; this.bst('dive'); this.emit('screech', b.x, b.y); } }
      else if (b.st === 'dive') { const k = Math.min(1, b.t / .5); b.x = b.sx + (b.tx - b.sx) * k; b.y = b.sy + (b.floor - b.sy) * k * k; if (k >= 1) { b.y = b.floor; b.vy = 0; this.waves(b.x, b.y, R ? 560 : 490); for (const q of R ? [-430, -210, 210, 430] : [-300, 300]) this.shots.push({ kind: 'ates', x: b.x, y: b.y - 60, vx: q, vy: -820, g: 1500, r: 20, bat: 1, life: 2 }); this.emit('slam', b.x, b.y, { big: 1 }); if (b.n < (R ? 2 : 1)) { b.n++; this.bst('up'); } else { b.n = 0; this.dazeBoss(R ? 1.9 : 2.3); } } }
      else if (b.st === 'up') { hover(200); if (b.t > .8) this.bst('aim'); }
      else this.bst('rain');
    }
  }
  G.Sim = Sim; G.LIQ = LIQ;
})(globalThis.GB = globalThis.GB || {});
