// GÜMBÜR — bölüm verisi. Her bölüm soldan sağa, küçük parçalar halinde kurulur.
// Yeni bölüm eklemek için STAGES dizisine bir kayıt eklemek yeterli.
(function (G) {
  const T = 64, H = 16; // karo boyu (birim), bölüm yüksekliği (karo)
  G.T = T; G.H = H;

  class Builder {
    constructor(theme) {
      Object.assign(this, { theme, cols: [], ceil: [], h: 4, m: 0, c: 0, one: [], boxes: [], cracks: [], movers: [], foods: [], ents: [], tips: [], cps: [], springs: [], icicles: [], geysers: [], zulas: [], kartlar: [], gizK: [], kapilar: [], bolgeler: [], odalar: [], oduller: [], dekor: [], bantlar: [], yaylar: [], goal: null, boss: null });
    }
    _push(n, h) { this.m = this.cols.length; for (let i = 0; i < n; i++) { this.cols.push(h); this.ceil.push(this.c); } return this; }
    X(dx) { return (this.m + dx + .5) * T; }
    Y(up) { return this.kot ? -up * T : (H - this.h - up) * T; } // kayakta yükseklik yamaçtan sayılır, surface() ekler
    // zemin: n karo geniş, h karo yüksek
    g(n, h = this.h) { this.h = h; return this._push(n, h); }
    gap(n, h = this.h) { this._push(n, 0); if (this.kot) { this.h = h; this.kot.push([this.cols.length, h]); } return this; }
    // kazan kayağı: n karo boyunca h yüksekliğine inen ya da çıkan yamaç. Bir kez kullanılınca bütün bölüm kayak olur
    yo(n, h = this.h) { if (!this.kot) this.kot = [[this.cols.length, this.h]]; const a = this.h, m = this.cols.length; this.m = m; this.h = h; for (let i = 0; i < n; i++) { this.cols.push(Math.round(a + (h - a) * (i + .5) / n)); this.ceil.push(this.c); } this.kot.push([m + n, h]); return this; }
    roof(c) { this.c = c; return this; }
    // tek yönlü platform, ada, çatlak blok
    p(dx, up, w) { this.one.push({ x: this.m + dx, y: H - this.h - up, w }); return this; }
    box(dx, up, w, th = 1) { this.boxes.push({ x: this.m + dx, y: H - this.h - up, w, th }); return this; }
    br(dx, up, w = 1, hh = 1, food) { for (let i = 0; i < w; i++) for (let j = 0; j < hh; j++) this.cracks.push({ x: this.m + dx + i, y: H - this.h - 1 - up - j, food }); return this; }
    // hareketli / ufalanan platform
    mv(dx, up, w, ax, ay, per = 4, ph = 0) { this.movers.push({ kind: 'mv', bx: (this.m + dx) * T, by: this.Y(up), w: w * T, ax: ax * T, ay: ay * T, per, ph }); return this; }
    cr(dx, up, w = 2) { this.movers.push({ kind: 'cr', bx: (this.m + dx) * T, by: this.Y(up), w: w * T, ax: 0, ay: 0, per: 1, ph: 0 }); return this; }
    f(dx, up, kind, n = 1, step = 1) { for (let i = 0; i < n; i++) this.foods.push({ x: this.X(dx + i * step), y: this.Y(up + .5), kind }); return this; }
    arc(dx, up, n, kind = 'bugday', w = 1) { for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) : .5; this.foods.push({ x: this.X(dx + i * w), y: this.Y(up + .5 + Math.sin(k * Math.PI) * 1.3), kind }); } return this; }
    hid(dx, up, kind = 'bal') { this.foods.push({ x: this.X(dx), y: this.Y(up + .5), kind, hidden: true }); return this; }
    // zula: vurdukça yemek fırlatır. yem: her vuruş boşlukla ayrılır, aynı vuruşta çıkanlar + ile. tip: kutuk kaya cali kafa agac gizli kup totem yuva kovan
    z(dx, tip, yem, up = 0) { this.zulas.push({ x: this.X(dx), y: this.Y(up), up, tip, yem: yem.split(' ').map(q => q.split('+')) }); return this; }
    sun(dx, up) { this.foods.push({ x: this.X(dx), y: this.Y(up + .5), kind: 'gunes' }); return this; }
    // ödül: can, kalp, torba, biber, pazi, tuy. Kotaya ve yemek yüzdesine girmez
    o(dx, up, kind) { this.oduller.push({ x: this.X(dx), y: this.Y(up + .5), kind: 'o-' + kind }); return this; }
    e(type, dx, up = 0) { this.ents.push({ type, x: this.X(dx), y: this.Y(up) }); return this; }
    cp(dx) { this.cps.push({ x: this.X(dx), y: this.Y(0) }); return this; }
    sp(dx, up = 0) { this.springs.push({ x: this.X(dx), y: this.Y(up) }); return this; }
    // ad verilirse gökten ya da tavandan düşen eşya: zcamasir, zkoli, saksi…
    ic(dx, up, ad) { this.icicles.push({ x: this.X(dx), y: up == null ? this.c * T : this.Y(up), ad }); return this; }
    // şehir eşyası: taksi, otobüs, tente… Ölçüsü ve gizli basamakları G.DEKOR içinde
    d(dx, ad, up = 0) { const q = G.DEKOR[ad], x = this.m + dx; this.dekor.push({ ad, i: this.dekor.length, x: (x + q.w / 2) * T, x0: x, w: q.w, y: this.Y(up), up }); for (const [a, h, w] of q.b || []) { this.one.push({ x: x + a, y: H - this.h - up - h, w, dek: 1 }); if (q.yay) this.yaylar.push({ x: (x + q.w / 2) * T, r: q.yay[1], y: (H - this.h - up - q.yay[0]) * T, t: 9, d: this.dekor.length - 1 }); } return this; }
    // yürüyen bant: üstündekini v hızıyla taşır
    bant(dx, w, v) { this.bantlar.push({ x0: (this.m + dx) * T, x1: (this.m + dx + w) * T, y: this.Y(0), v }); return this; }
    gy(dx, ph = 0) { this.geysers.push({ x: this.X(dx), y: this.Y(0), ph }); return this; }
    tip(dx, id) { this.tips.push({ x: this.X(dx), id }); return this; }
    // bölge: buradan başlayarak ışık ve toprak. tür: 0 kıyı, 1 gün batımı, 2 ay ışığı, 3 kar, 4 mağara, 5 buz mağarası, 6 kor
    b(k) { this.bolgeler.push([this.cols.length, k]); return this; }
    // mağara ağzı: aynı adı taşıyan iki kapı birbirine çıkar. giz: önündeki kaya kırılınca görünür
    kapi(dx, ad, up = 0, giz) { const k = { x: this.X(dx), y: this.Y(up), up, ad, z: -1 }; if (giz) { k.z = this.zulas.length; this.z(dx, 'kaya', giz, up); } this.kapilar.push(k); return this; }
    // gizli bölüme çıkan kapı: eşi yoktur, bir kayanın ardındadır. En sona eklenir, eski yarım kayıtların sırası bozulmaz
    gkapi(dx, up, yem, ad = 'bulut', tip = 'kaya') { this.gizK.push({ x: this.X(dx), y: this.Y(up), up, yem, ad, tip }); return this; }
    // oda: ana yolun sağına eklenen ayrı yer, yalnız kapıdan girilir. En az 26 karo geniş olmalı (kamera içinde kalır)
    oda(k, f) { if (!this.ana) this.ana = this.cols.length; this.c = 0; this._push(2, 30); const x0 = this.cols.length; this.b(k); this.h = 4; f(this); this.odalar.push({ x0, x1: this.cols.length, k }); this.c = 0; return this; }
    // uzay: tavanda gezen (tavan yüksekliği o anki roof), ışık sütunu (yon 1 tavana, 0 yere düşürür), hava akımı, gök taşı, saklı UFO parçası
    tv(type, dx) { this.ents.push({ type, x: this.X(dx), y: this.c * T + 76, tav: 1 }); return this; }
    isik(dx, yon) { (this.isiklar = this.isiklar || []).push({ x: this.X(dx), yon, y0: this.c * T, y1: this.Y(0) }); return this; }
    ak(dx, w, up0, up1, vx, vy) { (this.akimlar = this.akimlar || []).push({ x0: (this.m + dx) * T, x1: (this.m + dx + w) * T, y0: this.Y(up1), y1: this.Y(up0), vx, vy }); return this; }
    // Ateş Sönünce: gelgitle yükselen kütük, sarmaşık (up: ucunun yüksekliği, uz: boyu karo)
    gel(dx, w = 2) { this.movers.push({ kind: 'mv', bx: (this.m + dx) * T, by: H * T - 98, w: w * T, ax: 0, ay: 110, per: 9, ph: 0 }); return this; }
    sar(dx, up, uz = 4) { (this.sarmasik = this.sarmasik || []).push({ x: this.X(dx), y: this.Y(up + uz), L: uz * T }); return this; }
    gt(dx, up, r = 40, s = 0, f = 1, vx = 0) { const x = this.X(dx), y = this.Y(up + .5); (this.goktaslar = this.goktaslar || []).push({ x, x0: x, y, by: y, r, s, f, vx, tip: this.goktaslar.length % 3 }); return this; }
    // bitiş: dx'te bayraklı geçit durur, geçince son kayıt olur; kazan on iki karo ilerideki sakin yolun sonundadır. Kayakta ve ipli bulutta geçit yoktur
    end(dx, tur) { if (!this.kot && tur !== 'ip') { const x = this.X(dx), y = this.Y(0), son = this.cols.length - this.m; this.gecit = { x, y }; this.cps.push({ x, y, son: 1 }); this._push(13, this.h); this.sonyol = [this.m, this.m + 13]; dx -= son - 12; } this.goal = { x: this.X(dx), y: this.Y(0), tur }; return this; }
    // mağara duvarındaki resmin yeri: oyuncu i. bölümün resmini bulduysa görünür
    duvarda(dx, up, i) { (this.resimler = this.resimler || []).push({ x: this.X(dx), y: this.Y(up), i }); return this; }
    arena(type, plats) { this.g(2, 13).g(24, 4); if (plats) plats(this); this.boss = { type, x: this.X(18), y: this.Y(0) }; const m = this.m; this.g(2, 13); this.m = m; this.h = 4; return this; }
  }

  G.Builder = Builder;
  G.zorluk = i => Math.min(1, i / 9); // 0 ilk bölüm, 1 onuncu ve sonrası. Bölüm eklenince eskilerin zorluğu değişmesin diye sabit
  G.LANDS = ['Nar Vadisi', 'Kırağı Diyarı', 'Kor Dağı'];
  // sd: zeminin inişli çıkışlı biçimini belirleyen sayı. Değişirse bölüm yeniden denenmeli.
  G.STAGES = [
    // ───────── 1. DİYAR ─────────
    { name: 'Nar Vadisi', theme: 0, sd: 0, make: b => b.b(0)
      .g(14).tip(2, 'move').f(7, 1, 'bugday', 4).z(12, 'cali', 'nar+nar mantar')
      .g(6, 5).tip(-2, 'jump').f(1, 1, 'bugday', 3)
      .g(12, 4).tip(1, 'hit').e('pit', 7).f(3, 1, 'mantar').f(10, 1, 'mantar')
      .gap(2).arc(-1, 1, 4)
      .g(13).e('pit', 4).e('pit', 7).tip(1, 'bat').p(4, 2, 4).f(4, 2, 'nar', 4).hid(11, 2, 'bal').z(2, 'kutuk', 'nar mantar+mantar but')
      .g(10, 4).tip(1, 'zula').z(3, 'agac', 'karpuz nar+nar karpuz').z(7, 'gizli', 'simit+simit', 3).f(4, 1, 'mantar', 3)
      .g(5, 6).tip(1, 'kroki').f(1, 1, 'bugday', 3)
      .g(9, 4).br(5, 0, 1, 4, 'nar').tip(1, 'break').f(7, 1, 'mantar', 2)
      .gap(3).arc(-1, 2, 5)
      .g(12).cp(2).e('pit', 7).e('pit', 10).p(5, 2, 3).p(8, 4, 3).f(8, 4, 'nar', 3).p(5, 7, 2).o(5.5, 7, 'torba')
      .g(12, 5).tip(2, 'kapi').kapi(6, 'a').f(1, 1, 'bugday', 3).z(10, 'cali', 'mantar+mantar bal')
      .gap(4).mv(0, 0, 2, 2, 0, 4).f(1, 2, 'bugday', 2)
      .g(14, 4).tip(1, 'slam').br(5, 0, 3, 1, 'bal').box(4, 5, 5).sun(6, 5).sp(2).e('uc', 10, 3).f(10, 1, 'mantar', 3)
      .g(4, 6).g(4, 8).f(1, 1, 'nar', 2)
      .g(12, 5).e('dik', 6).tip(1, 'spike').f(3, 1, 'mantar').p(7, 2, 3).f(7, 2, 'bugday', 3)
      .gap(3).p(1, 1, 1).f(1, 1, 'nar')
      .g(10, 5).cp(1).e('tuk', 8).tip(3, 'seed').f(5, 1, 'mantar', 2)
      .g(3, 7).f(1, 1, 'bugday')
      .gap(4).p(1, -1, 2).arc(0, 1, 4, 'nar')
      .g(16, 4).e('pit', 4).e('dik', 8).e('pit', 11).tip(2, 'bounce').p(8, 3, 2).p(3, 5, 4).sun(4, 5).f(5, 5, 'bal', 2).f(12, 1, 'bugday', 3)
      .g(24, 4).sp(2).box(4, 6, 4).f(4, 6, 'nar', 3).p(10, 7, 3).f(10, 7, 'simit', 3).p(15, 7, 5).z(18, 'kutuk', 'cay simit+simit but', 7).e('boga', 12).o(8, 1, 'biber').f(9, 1, 'bugday', 4).z(21, 'kafa', 'yumurta but simit+simit')
      .g(6, 6).hid(2, 2, 'bal').f(1, 1, 'mantar', 3)
      .gap(3).arc(-1, 2, 5)
      .g(12, 5).e('uc', 4, 3).e('asirgan', 9).f(6, 1, 'nar', 3).kapi(2, 'b')
      .g(14, 4).z(4, 'kaya', 'mantar baklava+baklava karpuz but').end(9)
      .oda(4, b => b.roof(3).g(9, 4).kapi(2, 'a').f(5, 1, 'mantar', 3).z(7, 'gizli', 'baklava+cay', 2)
        .g(7, 6).e('orumcek', 4, 5.2).f(1, 1, 'bal', 2)
        .gap(4).mv(0, 0, 2, 2, 0, 3.6).arc(-1, 2, 6, 'nar')
        .g(12, 5).e('uc', 5, 3).p(3, 2, 3).p(6, 4, 3).sun(7, 4).z(10, 'kaya', 'yumurta karpuz+karpuz but').f(3, 1, 'mantar', 3)
        .g(9, 4).e('dik', 3).o(5, 3, 'kalp').o(1, 3, 'torba').kapi(6, 'b').f(1, 1, 'simit', 3)) },
    { name: 'Kemik Geçidi', theme: 0, sd: 1, make: b => b.b(1)
      .g(10).f(4, 1, 'bugday', 3).e('pit', 8).z(2, 'kafa', 'nar mantar+mantar but')
      .g(4, 6).g(6, 8).e('tuk', 4).f(1, 1, 'mantar', 2)
      .gap(3).arc(-1, 1, 5)
      .g(8, 6).e('uc', 4, 3).f(2, 1, 'nar', 3).z(6, 'kutuk', 'simit cay+mantar but')
      .gap(6).e('balik', 1).mv(1, 0, 2, 1.5, 0, 4).f(2, 2, 'bugday', 2).e('balik', 4.5)
      .g(12, 5).cp(1).e('dik', 6).e('pit', 9).p(3, 2, 3).p(6, 4, 3).sun(7, 4).p(9, 7, 2).o(9.5, 7, 'torba').f(3, 2, 'mantar', 3)
      .gap(3).p(1, 2, 1).f(1, 2, 'nar')
      .g(5, 7).f(1, 1, 'bugday', 3)
      .g(12, 4).tip(1, 'boga').e('boga', 8).f(2, 1, 'mantar', 2).p(4, 3, 3).f(4, 3, 'nar', 3).z(1, 'cali', 'nar+nar mantar+nar')
      .g(9, 5).e('asirgan', 2).kapi(4, 'a', 0, 'yumurta baklava+baklava').z(7, 'gizli', 'karpuz+karpuz', 2)
      .g(3, 7).hid(1, 2, 'bal')
      .gap(4).mv(1, 0, 2, 0, 1.5, 3.4).f(1, 3, 'bugday', 2)
      .g(9, 7).cp(1).e('tuk', 7).e('kurbaga', 4).f(3, 1, 'mantar', 3)
      .gap(3).e('balik', 1)
      .g(4, 6).gap(3).e('balik', 1).arc(0, 2, 3, 'nar')
      .g(4, 6).gap(3).e('balik', 1)
      .roof(3).g(14, 5).e('orumcek', 2, 6.2).e('pit', 5).e('pit', 7).e('dik', 11).o(3, 1, 'pazi').p(4, 3, 6).f(4, 3, 'bugday', 6).br(12, 0, 1, 3, 'nar')
      .roof(0).g(8, 5).sp(2).box(4, 6, 4).f(4, 6, 'bal', 4).f(5, 1, 'mantar', 2)
      .gap(3).p(0, 6, 3).f(0, 6, 'nar', 3).g(6, 5).p(1, 7, 4).kapi(3, 'c', 7).z(3, 'agac', 'karpuz yumurta+nar karpuz').f(1, 1, 'bugday', 2)
      .gap(7).cp(-5).mv(0, 0, 2, 1, 0, 3.6).mv(4, 1, 2, 1, 0, 3.6, .5).arc(1, 2, 5)
      .g(10, 6).e('uc', 3, 3).e('uc', 7, 3).e('boga', 8).f(2, 1, 'nar', 3).kapi(1, 'b')
      .g(4, 4).br(0, 0, 4, 1, 'bal').g(6, 6).f(1, 1, 'mantar', 3)
      .g(4, 8).f(0, 1, 'bugday', 3)
      .g(14, 4).p(0, 2, 2).e('dik', 3).kapi(5, 'd').end(10)
      .oda(4, b => b.roof(3).g(8, 5).kapi(2, 'a').f(4, 1, 'mantar', 3)
        .gap(3).p(1, 1, 1).f(1, 1, 'nar')
        .g(7, 6).e('tuk', 5).z(2, 'kafa', 'but simit+simit')
        .g(6, 4).e('orumcek', 5, 7.2).br(2, 0, 1, 4, 'bal').f(3, 1, 'yumurta', 3)
        .gap(5).cr(0, 1, 2).cr(3, 2, 2).arc(0, 3, 5, 'mantar')
        .g(6, 7).o(4, 3, 'can').sun(3, 1).z(1, 'gizli', 'cay+simit+cay', 1)
        .g(9, 4).e('pit', 3).e('pit', 5).kapi(6, 'b').f(2, 1, 'nar', 3))
      .oda(1, b => b.g(6, 5).kapi(2, 'c').f(3, 1, 'bal', 2)
        .gap(3).p(0, 1, 3).f(0, 1, 'simit', 3).gap(3).mv(0, 2, 2, 1, 0, 3).gap(3).p(0, 3, 3).f(0, 3, 'baklava', 3).e('uc', 1, 6)
        .gap(3).mv(0, 3, 2, 0, 2, 3).f(0, 5, 'nar', 2).gap(4).p(0, 5, 4).sun(2, 5).z(1, 'kutuk', 'cay+cay but', 5)
        .gap(4).p(1, 3, 2).f(1, 3, 'karpuz', 2).p(1, 6, 2).o(1.5, 6, 'kalp')
        .g(7, 5).kapi(4, 'd').z(2, 'cali', 'bal nar+nar')) },
    { name: 'Derin Orman', theme: 0, sd: 40, make: b => b.b(0)
      // sisli kıyı
      .g(13).z(5, 'kutuk', 'nar mantar+mantar but').f(6, 1, 'nar', 4).z(11, 'cali', 'nar+nar mantar+nar')
      .g(6, 5).f(1, 1, 'mantar', 3)
      .g(13, 4).tip(3, 'raptor').z(2, 'agac', 'karpuz nar+nar karpuz').e('pit', 8).p(4, 2, 4).f(4, 2, 'nar', 4).z(6, 'gizli', 'simit+simit', 3).hid(11, 2)
      .gap(3).arc(-1, 1, 5, 'mantar')
      .g(12, 5).z(1, 'kaya', 'yumurta yumurta+yumurta baklava but').e('pit', 5).e('kurbaga', 9).p(3, 2, 3).p(7, 4, 3).sun(8, 4).p(4, 7, 2).o(4.5, 7, 'torba').f(3, 2, 'mantar', 3).z(11, 'gizli', 'cay+cay')
      .g(5, 7).f(1, 1, 'nar', 3).z(2, 'cali', 'mantar+mantar bal')
      .gap(6).mv(0, 0, 2, 1.5, 0, 3.8).mv(4, 0, 2, 0, 1.2, 3.4).f(1, 2, 'mantar', 4)
      // gün batımı ovası
      .b(1).g(15, 6).cp(2).tip(5, 'boga').z(4, 'kafa', 'yumurta but simit+simit').e('boga', 11).p(6, 3, 3).f(6, 3, 'nar', 3).z(7, 'gizli', 'baklava+cay+baklava', 4).z(14, 'agac', 'nar karpuz+nar')
      .g(9, 4).br(6, 0, 1, 4, 'bal').f(2, 1, 'mantar', 3).z(3, 'gizli', 'but')
      .gap(3).p(1, 1, 1).f(1, 1, 'nar')
      .g(11, 5).e('uc', 5, 3).e('dik', 8).o(3, 3, 'torba').tip(3, 'spike').f(2, 1, 'mantar', 2).z(1, 'kutuk', 'simit cay+mantar but').z(10, 'cali', 'nar mantar+mantar')
      .g(8, 5).sp(2).box(4, 6, 4).f(4, 6, 'bal', 4).gkapi(7, 6, 'nar+nar', 'resimli').e('pit', 6).z(4, 'kaya', 'mantar baklava+baklava karpuz but')
      .gap(6).cr(0, 0, 2).cr(3, 1, 2).arc(0, 2, 6, 'nar')
      // ay ışığında bataklık
      .b(2).g(13, 6).cp(2).e('kurbaga', 7).e('kurbaga', 10).o(2, 3, 'tuy').p(6, 3, 4).f(6, 3, 'mantar', 4).z(4, 'agac', 'karpuz yumurta+nar karpuz').z(12, 'gizli', 'simit+cay+simit')
      .g(9, 6).kapi(4, 'a', 0, 'mantar baklava+baklava').f(6, 1, 'nar', 2).e('asirgan', 7)
      .g(4, 8).f(1, 1, 'nar', 2).hid(2, 2)
      .gap(4).mv(1, 0, 2, 0, 1.6, 3.2).f(1, 2, 'mantar', 2)
      .g(12, 6).e('boga', 8).e('uc', 4, 3).p(4, 3, 3).sun(5, 4.6).p(8, 6, 2).o(8.5, 6, 'can').f(1, 1, 'nar', 2).z(2, 'kafa', 'cay baklava+baklava but').z(11, 'kutuk', 'nar+nar mantar but')
      .g(5, 4).f(1, 1, 'mantar', 3).z(2, 'gizli', 'karpuz+karpuz')
      .g(4, 6).gap(3).arc(-1, 2, 5, 'nar')
      .g(18, 5).kapi(3, 'b').e('dik', 7).e('kurbaga', 9).f(5, 1, 'mantar', 2).z(1, 'cali', 'bal nar+nar').z(11, 'kaya', 'simit cay+baklava karpuz+karpuz but').end(14)
      .oda(4, b => b.roof(4).g(7, 5).kapi(2, 'a').f(4, 1, 'mantar', 2)
        .g(6, 3).e('orumcek', 4, 7.2).z(1, 'gizli', 'bal+bal', 1).f(3, 1, 'nar', 2)
        .roof(3).gap(4).mv(0, 0, 2, 2, 0, 3).e('balik', 3).f(1, 2, 'simit', 2)
        .g(5, 5).sp(2).box(4, 5, 4).z(6, 'kaya', 'yumurta+yumurta but', 5).g(6, 4).e('dik', 3).f(1, 1, 'bal', 3)
        .gap(3).p(0, 6, 3).f(0, 6, 'nar', 3).g(8, 5).p(1, 5, 3).sun(2, 5).e('tuk', 5).o(4, 3, 'kalp').kapi(6, 'b')) },
    { name: 'Gurgur Bataklığı', theme: 0, sd: 2, make: b => b.b(2).arena('gurgur', a => a.p(3, 3, 4).p(17, 3, 4)) },
    // ───────── 2. DİYAR ─────────
    { name: 'Kırağı Yamacı', theme: 1, sd: 3, make: b => b.b(3)
      .g(12).tip(2, 'ice').f(6, 1, 'bugday', 4).z(4, 'cali', 'nar+nar mantar')
      .g(6, 6).e('paytak', 4).f(1, 1, 'balik', 2)
      .g(5, 8).f(1, 1, 'mantar', 3)
      .gap(3).arc(-1, 1, 5, 'balik')
      .g(10, 6).e('uc', 5, 3).e('dik', 7).f(3, 1, 'nar', 2).z(1, 'kutuk', 'cay+cay simit but')
      .gap(3).p(1, 2, 1).f(1, 2, 'balik')
      .g(10, 7).cp(1).e('tuk', 8).p(3, 3, 3).f(3, 3, 'mantar', 3).hid(5, 1, 'bal')
      .g(12, 4).e('boga', 8).p(2, 2, 3).p(6, 4, 3).sun(7, 4).p(3, 7, 2).o(3.5, 7, 'torba').f(3, 1, 'balik', 3).z(11, 'gizli', 'baklava+baklava', 1)
      .g(9, 5).kapi(4, 'a').f(6, 1, 'nar', 2)
      .g(3, 6).gap(4).e('balik', 1).e('balik', 3).mv(1, 0, 2, 1, 0, 3.4).f(1, 2, 'bugday', 2)
      .g(4, 6).gap(4).mv(1, 0, 2, 0, 2, 4).f(1, 3, 'nar', 2)
      .g(8, 8).cp(1).e('paytak', 4).e('paytak', 6).f(3, 1, 'bugday', 3)
      .g(9, 5).br(6, 0, 1, 4, 'nar').e('dik', 3).f(2, 1, 'balik', 2).hid(8, 2)
      .g(20, 5).sp(3).box(5, 6, 4).f(5, 6, 'bal', 2).z(8, 'kafa', 'but yumurta+yumurta', 6).p(11, 6, 3).f(11, 6, 'balik', 3).p(16, 7, 3).f(16, 7, 'simit', 3).e('paytak', 10).e('boga', 14).o(4, 1, 'pazi').f(10, 1, 'bugday', 4).z(18, 'agac', 'karpuz nar+nar karpuz')
      .gap(6).cr(1, 0, 2).cr(4, 1, 1).tip(-3, 'crumble').arc(0, 2, 6)
      .g(10, 6).e('uc', 3, 3).e('tuk', 8).o(5, 3, 'torba').f(2, 1, 'mantar', 3)
      .gap(3).e('balik', 1)
      .g(12, 6).cp(1).e('boga', 9).e('pit', 5).p(4, 3, 4).f(4, 3, 'nar', 4).z(11, 'kaya', 'mantar baklava+baklava but')
      .g(10, 6).kapi(4, 'b').f(1, 1, 'balik', 2).e('asirgan', 6).z(8, 'cali', 'nar bal')
      .g(4, 8).g(3, 10).f(0, 1, 'bugday', 3)
      .gap(4).p(1, -1, 2).arc(0, 0, 4, 'balik')
      .g(8, 7).e('dik', 3).br(5, 0, 3, 1, 'bal').sun(6, 3.5)
      .g(14, 5).e('paytak', 4).e('uc', 6, 3).z(7, 'kutuk', 'simit+simit but').end(11)
      .oda(5, b => b.roof(3).g(8, 5).kapi(2, 'a').f(4, 1, 'balik', 3)
        .g(6, 7).ic(3).e('orumcek', 5, 4.4).f(1, 1, 'nar', 2)
        .gap(3).arc(-1, 1, 5, 'balik')
        .g(10, 5).ic(3).ic(6).e('dik', 7).p(2, 2, 2).p(5, 4, 3).sun(6, 4).z(9, 'gizli', 'cay+simit+cay', 1).f(2, 1, 'mantar', 4)
        .gap(4).mv(1, 0, 2, 0, 1.6, 3).f(1, 2, 'bal', 2)
        .g(9, 6).e('tuk', 3).o(4, 3, 'kalp').o(8, 1, 'torba').kapi(6, 'b').z(2, 'kaya', 'yumurta karpuz+karpuz but')) },
    { name: 'Buz Mağarası', theme: 1, sd: 4, make: b => b.b(3)
      .g(8).f(4, 1, 'bugday', 3).z(2, 'cali', 'nar mantar+mantar')
      .b(5).roof(4).g(12, 4).tip(1, 'icicle').ic(5).ic(8).e('paytak', 9).f(3, 1, 'mantar', 3)
      .roof(3).g(6, 6).ic(3).e('orumcek', 5, 5.2).f(1, 1, 'balik', 3)
      .roof(4).gap(3).arc(-1, 1, 5)
      .g(10, 5).e('dik', 5).ic(3).ic(7).p(4, 3, 3).f(4, 3, 'nar', 3).p(7, 6, 2).o(7.5, 6, 'can').z(9, 'kutuk', 'cay+cay but')
      .gap(6).cp(-1).mv(0, 0, 2, 1, 0, 3.4).mv(4, 0, 2, 0, 1.2, 3).f(2, 2, 'balik', 2)
      .roof(3).g(12, 5).e('tuk', 9).e('uc', 4, 3).ic(6).f(2, 1, 'mantar', 3).hid(11, 2).z(3, 'gizli', 'baklava+baklava', 1)
      .g(10, 5).kapi(4, 'a', 0, 'simit karpuz+karpuz').f(7, 1, 'balik', 2)
      .g(8, 7).ic(2).ic(4).ic(6).f(1, 1, 'bugday', 6)
      .roof(2).gap(4).cr(1, 0, 2).f(1, 2, 'nar', 2)
      .g(5, 7).cp(1).e('orumcek', 3.4, 5.4).f(3, 1, 'balik')
      .g(14, 4).e('boga', 10).e('paytak', 5).ic(4).ic(8).p(3, 2, 2).p(6, 4, 3).p(10, 6, 2).sun(11, 6).f(6, 4, 'mantar', 3).z(1, 'kafa', 'yumurta but simit+simit')
      .g(4, 6).br(2, 0, 1, 4, 'nar')
      .gap(3).e('balik', 1).g(3, 6).ic(1).gap(3).e('balik', 1).arc(0, 2, 3, 'balik')
      .g(8, 6).cp(1).e('dik', 5).sp(6).f(3, 1, 'bugday', 2)
      .g(8, 9).f(1, 1, 'nar', 3).br(4, 0, 1, 2, 'bal').sun(6, 1)
      .roof(3).gap(8).cr(1, -1, 2).cr(4, -2, 2).cr(6, -2, 1).f(1, 1, 'balik', 5)
      .g(12, 6).e('uc', 3, 3).e('orumcek', 7, 5.2).e('tuk', 10).o(6, 3, 'biber').ic(5).f(3, 1, 'mantar', 3).z(2, 'kaya', 'nar baklava+cay but')
      .g(9, 6).kapi(4, 'b').e('asirgan', 6).f(6, 1, 'mantar', 2)
      .g(9, 4).cp(1).br(4, 0, 3, 2, 'bugday').e('paytak', 7).hid(2, 2)
      .g(4, 6).gap(4).mv(1, 0, 2, 0, 1.5, 3).e('balik', 0).f(1, 3, 'nar', 2)
      .g(6, 6).e('boga', 4).box(2, 4, 3).f(2, 4, 'bal', 3)
      .roof(0).b(3).g(14, 4).z(4, 'agac', 'karpuz nar+nar karpuz').end(9).f(3, 1, 'balik', 3)
      .oda(4, b => b.roof(3).g(8, 4).kapi(2, 'a').f(4, 1, 'mantar', 3)
        .g(6, 6).e('pit', 2).z(4, 'kutuk', 'nar+nar simit but')
        .g(6, 8).f(1, 1, 'bal', 3).e('tuk', 4).o(5, 1, 'torba')
        .gap(4).cr(1, -1, 2).arc(0, 1, 4, 'karpuz')
        .g(12, 4).e('boga', 7).p(2, 3, 3).p(6, 5, 3).sun(7, 5).z(10, 'gizli', 'baklava+cay+baklava', 1).f(2, 1, 'nar', 3)
        .g(8, 5).e('dik', 2).o(3, 3, 'torba').o(7, 1, 'kalp').kapi(5, 'b').f(1, 1, 'simit', 3)) },
    { name: 'Buzdiş Geçidi', theme: 1, sd: 5, make: b => b.b(3).arena('buzdis', a => a.p(4, 3, 4).p(16, 3, 4)) },
    // ───────── 3. DİYAR ─────────
    { name: 'Bazalt Merdiven', theme: 2, sd: 6, make: b => b.b(1)
      .g(10).tip(2, 'geyser').f(4, 1, 'bugday', 3).gy(8, 0).z(2, 'kutuk', 'nar mantar+mantar but')
      .g(4, 6).g(4, 8).f(1, 1, 'nar', 2).e('korbocek', 2)
      .gap(3).e('balik', 1).arc(-1, 1, 5)
      .g(10, 7).gy(3, 0).gy(6, .5).e('dik', 8).p(7, 3, 2).p(3, 5, 2).o(3.5, 5, 'torba').f(4, 1, 'mantar', 2)
      .gap(5).cr(0, 0, 2).cr(3, 1, 2).arc(0, 2, 5)
      .g(9, 7).cp(1).e('uc', 4, 3).e('tuk', 7).f(3, 1, 'balik', 3).z(5, 'gizli', 'simit+cay', 1)
      .g(12, 4).e('boga', 9).o(5, 1, 'pazi').p(3, 2, 2).p(6, 4, 3).p(10, 6, 2).f(6, 4, 'nar', 3).sun(10, 6).f(2, 1, 'bugday', 3).z(1, 'kafa', 'yumurta but simit+simit')
      .g(9, 5).kapi(4, 'a').f(6, 1, 'mantar', 2)
      .gap(6).mv(0, 0, 2, 1, 0, 3).mv(4, 1, 2, 0, 1, 3).e('balik', 3).f(1, 2, 'mantar', 4)
      .g(6, 6).cp(1).gy(4, .3).f(2, 1, 'bugday')
      .g(6, 8).br(2, 0, 1, 4, 'nar').e('dik', 4)
      .b(6).g(6, 5).sp(3).box(6, 7, 3).f(6, 7, 'bal', 3).f(1, 1, 'mantar', 2)
      .gap(4).p(1, 1, 2).p(1, 7, 2).f(1, 7, 'baklava', 2).f(1, 1, 'balik', 2).e('balik', 0).e('balik', 3)
      .g(8, 5).p(0, 8, 5).kapi(2, 'c', 8).z(5, 'agac', 'karpuz yumurta+nar karpuz').f(1, 1, 'nar', 3)
      .roof(3).g(12, 5).e('pit', 3).e('korbocek', 5).e('pit', 7).e('uc', 9, 3).gy(10, .2).p(4, 3, 4).f(4, 3, 'bugday', 4)
      .roof(0).g(3, 7).gap(3).g(3, 8).gap(3).f(1, 2, 'nar').g(3, 9).f(1, 1, 'nar')
      .gap(4).cr(1, -1, 2).f(1, 1, 'mantar', 2)
      .g(10, 6).cp(1).e('boga', 7).e('tuk', 9).hid(4, 2).f(3, 1, 'balik', 3).z(2, 'kaya', 'mantar baklava+baklava but')
      .g(9, 6).kapi(4, 'b').e('asirgan', 6).f(1, 1, 'nar', 2)
      .g(5, 4).br(0, 0, 5, 1, 'bal').g(5, 6).f(1, 1, 'simit', 3)
      .gap(5).mv(0, 0, 2, 1.5, 0, 2.8).arc(0, 2, 5)
      .g(16, 5).gy(3, 0).gy(5, .33).e('korbocek', 7).kapi(9, 'd').z(15, 'cali', 'nar+nar bal').end(12)
      .oda(4, b => b.roof(3).g(8, 5).kapi(2, 'a').f(4, 1, 'mantar', 3)
        .g(7, 4).gy(3, 0).e('orumcek', 5, 7.2).f(1, 1, 'nar', 2)
        .g(5, 6).z(2, 'kutuk', 'yumurta+yumurta but').gap(5).cr(0, 0, 2).cr(3, 1, 2).e('balik', 2).arc(0, 2, 5, 'balik')
        .g(8, 6).e('uc', 4, 3).br(5, 0, 1, 4, 'bal').sun(6, 1).f(1, 1, 'karpuz', 3)
        .g(9, 4).e('dik', 3).o(4, 3, 'torba').o(8, 1, 'kalp').kapi(6, 'b').z(1, 'gizli', 'baklava+baklava', 1).f(2, 1, 'simit', 3))
      .oda(6, b => b.g(6, 6).kapi(2, 'c').f(4, 1, 'bal', 2)
        .gap(4).mv(0, 0, 2, 2, 0, 3).gap(3).p(0, 1, 3).f(0, 1, 'nar', 3).gap(3).mv(0, 1, 2, 0, 2, 3).gap(4).p(0, 4, 4).sun(2, 4).z(1, 'kaya', 'cay baklava+baklava but', 4).e('uc', 2, 7)
        .gap(3).cr(0, 3, 2).o(1, 6, 'tuy').gap(3).cr(0, 2, 2).f(0, 3, 'simit', 2)
        .g(8, 6).kapi(5, 'd').e('kurbaga', 3).z(1, 'cali', 'nar mantar+mantar')) },
    { name: 'Kor Nehri', theme: 2, sd: 7, make: b => b.b(6)
      .g(8).f(4, 1, 'bugday', 3).z(3, 'cali', 'nar+nar mantar')
      .gap(3).e('balik', 1).g(3, 5).gap(3).e('balik', 1).g(3, 6).f(1, 1, 'nar')
      .gap(6).mv(0, 0, 2, 1, 0, 3).mv(4, 0, 2, 0, 1.5, 3, .3).f(1, 2, 'balik', 4)
      .g(10, 6).cp(1).e('tuk', 5).e('korbocek', 8).gy(3, 0).f(4, 1, 'mantar', 3)
      .g(4, 8).e('kurbaga', 2).gap(4).cr(1, 0, 1).cr(3, 1, 1).f(1, 1, 'nar').f(3, 2, 'nar')
      .g(12, 8).e('boga', 9).e('uc', 5, 3).p(3, 3, 3).f(3, 3, 'bugday', 3).sun(4, 4.5).p(7, 6, 2).o(7.5, 6, 'torba').z(11, 'kafa', 'but simit+simit')
      .roof(4).g(10, 5).gy(2, 0).gy(5, .33).gy(8, .66).f(1, 1, 'balik', 8).hid(9, 2)
      .g(9, 5).kapi(4, 'a', 0, 'yumurta karpuz+karpuz').f(6, 1, 'mantar', 2)
      .gap(3).e('balik', 1)
      .roof(0).g(8, 5).cp(1).br(4, 0, 2, 3, 'nar').e('korbocek', 6).f(2, 1, 'mantar')
      .gap(8).cr(0, 0, 2).cr(3, 1, 2).cr(6, 2, 2).arc(0, 2, 8)
      .g(8, 7).e('uc', 5, 3).e('dik', 6).o(4, 3, 'tuy').f(2, 1, 'bugday', 3)
      .g(22, 4).sp(4).box(6, 6, 4).f(6, 6, 'bal', 4).p(12, 7, 3).f(12, 7, 'simit', 3).p(17, 7, 4).z(18, 'kutuk', 'cay baklava+baklava but', 7).e('pit', 3).e('boga', 13).e('uc', 17, 3).z(10, 'agac', 'karpuz nar+nar karpuz').f(14, 1, 'bugday', 4)
      .g(4, 6).gap(5).mv(0, 0, 2, 1.5, 0, 2.6).e('balik', 2).f(1, 2, 'nar', 3)
      .g(12, 6).cp(1).e('pit', 4).e('korbocek', 6).e('dik', 8).e('tuk', 11).o(3, 1, 'torba').gy(9, .4).p(3, 3, 6).f(3, 3, 'mantar', 6)
      .g(9, 6).e('asirgan', 6).kapi(4, 'b').z(7, 'gizli', 'simit+cay+simit', 1).f(1, 1, 'nar', 2)
      .g(3, 8).gap(4).mv(1, 0, 2, 0, 2, 3).f(1, 3, 'balik', 2)
      .g(6, 9).e('boga', 4).br(4, 3, 2, 1, 'bal').sun(5, 4)
      .gap(6).cr(1, -1, 2).cr(4, -2, 2).e('balik', 3).f(1, 1, 'bugday', 4)
      .g(16, 5).cp(1).gy(4, 0).e('korbocek', 6).gy(8, .5).e('uc', 9, 3).z(10, 'kaya', 'mantar baklava+baklava karpuz but').end(13)
      .oda(6, b => b.roof(3).g(8, 5).kapi(2, 'a').f(4, 1, 'nar', 3)
        .gap(3).e('balik', 1).p(1, 1, 1).f(1, 1, 'bal')
        .g(9, 6).gy(2, 0).gy(5, .5).e('dik', 7).z(8, 'kafa', 'yumurta+yumurta but')
        .gap(6).cr(0, 0, 2).cr(3, 1, 2).e('balik', 2).e('balik', 5).arc(0, 2, 6, 'karpuz')
        .g(8, 7).e('orumcek', 5, 4.6).p(2, 3, 3).sun(3, 3).f(2, 1, 'simit', 3)
        .g(9, 4).e('pit', 2).e('pit', 4).o(4, 3, 'can').o(8, 1, 'kalp').kapi(6, 'b').z(1, 'gizli', 'baklava+cay', 2)) },
    { name: 'Közkanat Yuvası', theme: 2, sd: 8, make: b => b.b(6).arena('kozkanat', a => a.p(4, 3, 3).p(17, 3, 3)) },
    // ───────── EVE DÖNÜŞ ─────────
    { name: 'Kazan Kayağı', theme: 2, sd: 9, zor: .45, make: b => { b.h = 13; return b.b(6)
      // Kor Dağı'nın dik yamacı
      .yo(10).tip(3, 'kayak').f(7, 1, 'nar', 3).yo(18, 8).f(3, 1, 'bugday', 12).yo(9).e('pit', 6).tip(1, 'vurkay').yo(8, 10).f(1, 1, 'mantar', 5)
      .gap(3, 9).arc(-1, 2, 5).yo(16, 5).f(3, 1, 'nar', 10).z(13, 'kaya', 'karpuz nar+nar').yo(8).br(5, 0, 1, 2, 'bal').tip(0, 'kirkay').yo(9, 9).f(2, 1, 'bugday', 6)
      .gap(4, 8).arc(0, 2, 4, 'nar').yo(12, 8).cp(2).e('korbocek', 9).f(4, 1, 'mantar', 3).yo(14, 4).f(2, 1, 'bugday', 10).yo(8).sp(2).f(3, 5, 'simit', 6).sun(5, 7).z(6, 'kutuk', 'but simit+simit').yo(8, 7).gy(7, .2)
      .yo(9, 7).e('uc', 5, 3).f(3, 1, 'nar', 5).gap(3, 6).arc(-1, 2, 5)
      // dağın içinden
      .b(4).roof(2).yo(12, 6).cp(2).ic(8).f(5, 1, 'mantar', 6).yo(12, 3).f(1, 1, 'nar', 10).yo(8).e('dik', 5).ic(2).yo(9, 7).f(1, 1, 'bugday', 6)
      .gap(3, 6).arc(-1, 1, 5, 'mantar').yo(12, 3).z(8, 'kup', 'cay baklava+cay').f(2, 1, 'nar', 5).yo(10, 3).br(4, 0, 1, 3, 'bal').e('pit', 8).yo(8, 6).o(4, 2, 'kalp')
      // karlı bayır
      .roof(0).b(3).yo(9, 6).cp(2).f(4, 1, 'mantar', 4).yo(10, 12).f(2, 1, 'nar', 7).yo(5).o(2, 1, 'biber').yo(20, 4).f(2, 1, 'bugday', 16).e('pit', 9).e('pit', 13).yo(6).e('paytak', 4)
      .yo(8, 8).gap(4, 7).arc(0, 2, 4, 'nar').yo(10, 7).e('kurbaga', 7).sp(2).f(4, 6, 'baklava', 5).sun(6, 8).yo(14, 3).f(3, 1, 'mantar', 9).yo(8).z(4, 'agac', 'karpuz nar+nar').yo(10, 9).f(2, 1, 'simit', 6)
      .gap(3, 9).arc(-1, 2, 5).yo(4).gap(3, 8).arc(-1, 2, 5).yo(14, 4).f(3, 1, 'nar', 9).e('uc', 10, 4)
      // Nar Vadisi göründü
      .b(1).yo(10, 4).cp(2).e('boga', 9).f(4, 1, 'bugday', 4).yo(9, 8).o(5, 1, 'tuy').yo(12, 4).f(2, 1, 'mantar', 8).gap(4, 4).arc(0, 2, 4).yo(9).br(5, 0, 2, 2, 'nar').z(2, 'kovan', 'bal+bal nar').yo(9, 9).f(2, 1, 'nar', 6)
      .gap(5, 7).arc(0, 2, 5, 'simit').yo(14, 3).f(4, 1, 'bugday', 9).e('dik', 11).yo(8).sp(3).f(4, 6, 'but', 4).sun(6, 8).e('pit', 7).yo(9, 8).f(1, 1, 'mantar', 7).gap(3, 7).arc(-1, 2, 5).yo(18, 4).f(2, 1, 'nar', 14).e('pit', 15).yo(22).f(3, 1, 'simit', 6).end(14); } },
    { name: 'Büyük Şölen', theme: 0, sd: 10, make: b => { b.g(8, 4).b(2).g(28).g(8); b.m = 8; b.sinir = [8, 36]; b.boss = { type: 'dede', x: 22 * T, y: b.Y(0) }; return b; } },
  ];
  // bölüm olmayan sahneler: ana sayfa ve üstünde yürünen harita
  const YOL = [4, 5, 4, 4, 6, 7, 6, 5, 7, 8, 6, 4];
  G.SAHNE = {
    title: { name: '', theme: 0, sd: 0, make: b => b.b(1).g(9, 5).g(20, 4).g(9, 5) },
    harita: { name: '', theme: 0, sd: 11, make: b => { b.b(0).g(4, 4); b.duraklar = []; YOL.forEach((h, i) => { if (i === 3) b.b(2); if (i === 4) b.b(3); if (i === 7) b.b(6); if (i === 10) b.b(0); b.g(9, h); const x = b.X(4); b.duraklar.push(x); b.cps.push({ x: x + 70, y: b.Y(0) }); if (i % 3 === 1) b.z(7, ['agac', 'cali', 'kutuk'][i % 9 / 3 | 0], 'nar'); }); b.g(6, 4); return b; } },
  };

  // Ek oyunlar: Sonsuz Kayak (kazan) ve Market Arabası (Taşpolis). Yol G.TOHUM sayısından kurulur: aynı sayı aynı yolu verir. YER: [bölge, yoldakiler, zulalar, tavanlı mı]. Parçalar 11. bölümde denenmiş ölçülerdir, her parça düzlükle biter
  const sonsuz = (b, YER, ucar, tip, son_) => {
    let s = (G.TOHUM || 1) * 7919 % 2147483646 + 1; const R = () => (s = s * 48271 % 2147483647) / 2147483647, sec = a => a[Math.floor(R() * a.length)], n = (a, k) => a + Math.floor(R() * (k - a + 1));
    const UZ = 3000; let y = 0, mag = 0, son = '', d = 0;
    const H_ = k => Math.max(3, Math.min(mag ? 6 : 11, b.h + k)), yol = (a, k = 0) => b.yo(a, H_(k)), L1 = () => sec(['bugday', 'nar', 'mantar']), L2 = () => sec(['simit', 'karpuz', 'baklava']), can = () => sec(YER[y][1].split(' '));
    const inis = () => b.h >= (mag ? 5 : 8) ? -n(2, 4) : b.h <= 4 ? n(2, 4) : sec([-3, -2, 2, 3]); // yükseklik iki uçta geri döner
    const P = {
      duz: () => { const u = n(9, 13); yol(u, inis()).f(2, 1, L1(), u - 5); },
      cukur: () => { b.gap(3, H_(-1)).arc(-1, 2, 5, L1()); yol(8).f(4, 1, L1(), 3); },
      hayvan: () => { yol(11, sec([-1, 0, 1])).e(can(), 6).f(1, 1, L1(), 3).f(8, 1, L1(), 2); },
      duvar: () => { yol(10).br(5, 0, 1, 2 + (d > .5 && R() < .5), sec(['bal', 'but'])).f(1, 1, L1(), 3); },
      zula: () => { yol(11).z(6, sec(YER[y][2].split(' ')), L2() + '+nar nar+nar').f(1, 1, L1(), 3); },
      tepe: () => { const k = b.h < 7 ? 3 : -3; yol(9, k).f(2, 1, L1(), 6); yol(9, -k).f(2, 1, L1(), 6); },
      yay: () => { yol(11).sp(3).f(5, mag ? 3 : 6, L2(), 5); },
      ucan: () => { yol(11, sec([-2, 2])).e(ucar[y] || 'uc', 6, 3).f(2, 1, L1(), 6); },
      ikili: () => { b.gap(3, H_(0)).arc(-1, 2, 5, L1()); yol(6); b.gap(3, H_(-1)).arc(-1, 2, 5, L1()); yol(8); },
      suru: () => { yol(17, sec([-2, 0, 2])).e(can(), 5).e(can(), 12).f(1, 1, L1(), 3).f(7, 1, L1(), 4); },
      genis: () => { b.gap(4, H_(-2)).arc(0, 2, 4, L2()); yol(9).f(4, 1, L1(), 4); },
      tuzak: () => { b.gap(3, H_(-1)).arc(-1, 2, 5, L1()); yol(12).e(can(), 8); },
      sarkit: () => { if (!mag) return P.ucan(); yol(12).ic(4).ic(9).f(1, 1, L1(), 9); },
      ucurum: () => { b.gap(5, H_(-3)).arc(0, 2, 5, L2()); yol(10); },
    };
    const K = [['duz', 'cukur', 'hayvan', 'duvar', 'zula', 'tepe'], ['cukur', 'hayvan', 'duvar', 'zula', 'yay', 'ucan', 'ikili', 'suru'], ['duvar', 'zula', 'yay', 'ikili', 'suru', 'genis', 'tuzak', 'sarkit', 'ucurum']];
    b.h = 9; b.b(YER[0][0]).yo(14).tip(3, tip).f(6, 1, 'nar', 5); let bol = 220, od = 90;
    while (b.cols.length < UZ) {
      const x = b.cols.length; d = x / UZ; if (x > bol) { bol += n(190, 260); y = (y + 1) % YER.length; mag = YER[y][3]; b.roof(0); if (mag) yol(14, 5 - b.h); b.b(YER[y][0]); if (mag) b.roof(2); yol(8, mag ? 0 : 3); }
      if (x > od) { od += n(110, 150); yol(8).o(4, 2, sec(['kalp', 'kalp', 'biber', 'pazi', 'tuy', 'torba'])); }
      const t = Math.min(2, Math.floor(x / 380 + R() * .9)), k = sec(R() < .25 ? K[0] : K[t]); if (k === son) continue; son = k; P[k]();
    }
    b.roof(0); b.b(son_); return b.yo(24, 4).end(14); };
  G.EKSTRA = {
    sonsuz: { name: 'Sonsuz Kayak', theme: 2, sd: 9, zor: .3, sof: 'nar elma uzum cilek portakal misir|simit karpuz dondurma kurabiye taco|kebap pizza baklava burger donut|devpizza', make: b => sonsuz(b, [[6, 'pit dik korbocek', 'kaya kutuk'], [4, 'pit dik pit', 'kup kafa', 1], [3, 'pit paytak kurbaga', 'agac kup'], [1, 'pit boga kurbaga', 'kovan kutuk']], [], 'kayak', 1) },
    araba: { name: 'Market Arabası', theme: 0, sd: 34, zor: .3, sof: 'bozuk elma muz domates misir|simit karpuz dondurma banknot|doner burger pizza cuzdan|devburger', make: b => sonsuz(b, [[7, 'kaykay para saat', 'cop otomat simit'], [8, 'fare bavul fare', 'cop otomat', 1], [10, 'para kaykay misir', 'cop kulube otomat'], [12, 'yengec karpuz yengec', 'kum palmiye dolap'], [13, 'saat para kaykay', 'posta otomat cop']], ['guvercin', 0, 'gozluk', 'marti', 'guvercin'], 'arabak', 7) },
    // Gizli bölüm: 3. bölümdeki saklı kapıdan girilir. Duvarlarında oyuncunun bulduğu mağara resimleri asılıdır; sonunda herkes duvara elini basar
    resimli: { giz: 1, name: 'Resimli Mağara', theme: 0, sd: 27, zor: .4, sof: 'nar mantar elma uzum kiraz|simit karpuz yumurta peynir|baklava but kofte pide|devkarpuz devbut', make: b => b.b(4).roof(3)
      .g(15, 4).tip(3, 'resimli').f(4, 1, 'nar', 4).duvarda(10, 3.6, 0)
      .gap(3).arc(-1, 1, 5)
      .g(13, 5).e('pit', 9).f(1, 1, 'mantar', 3).duvarda(6, 3.4, 1)
      .g(5, 7).z(2, 'kafa', 'nar+nar simit+simit but').gap(4).mv(0, 0, 2, 2, 0, 3.6).arc(0, 2, 4)
      .g(13, 4).e('dik', 9).f(3, 1, 'nar', 5).duvarda(5, 3.6, 2)
      .g(8, 5).sp(1).p(3, 4, 4).f(3, 4, 'baklava', 4).o(7, 1, 'torba')
      .gap(3).p(1, 2, 1).f(1, 2, 'nar')
      .g(13, 4).cp(1).duvarda(7, 3.6, 3).e('kurbaga', 10).f(4, 1, 'mantar', 4)
      .b(5).gap(5).cr(0, 0, 2).cr(3, 1, 2).arc(0, 2, 5)
      .g(13, 5).duvarda(5, 3.4, 4).e('paytak', 9).z(11, 'kaya', 'nar+nar karpuz+simit but').f(2, 1, 'simit', 3)
      .g(12, 4).duvarda(6, 3.6, 5).f(3, 1, 'nar', 5).ic(10, null)
      .gap(4).mv(1, 0, 2, 0, 1.6, 3.2).f(1, 3, 'nar', 2)
      .g(13, 5).duvarda(6, 3.4, 6).e('dik', 9).f(2, 1, 'mantar', 3)
      .b(4).g(6, 7).sun(3, 3).gap(4).mv(0, 0, 2, 2, 0, 3.4).arc(0, 2, 4)
      .g(13, 4).cp(1).duvarda(7, 3.6, 7).e('pit', 10).f(4, 1, 'nar', 4)
      .gap(3).p(1, 1, 1).f(1, 1, 'nar')
      .g(13, 5).duvarda(6, 3.4, 8).e('korbocek', 9).f(2, 1, 'simit', 3)
      .g(8, 4).br(3, 0, 1, 4, 'bal').sun(6, 1.5)
      .g(13, 5).duvarda(6, 3.4, 9).e('tuk', 10).f(2, 1, 'mantar', 4).z(1, 'totem', 'nar+nar simit but')
      .gap(5).cr(0, 0, 2).cr(3, 0, 2).arc(0, 2, 5)
      .g(13, 4).duvarda(6, 3.6, 10).f(3, 1, 'nar', 5).o(11, 1, 'kalp')
      .g(13, 5).duvarda(6, 3.4, 11).e('dik', 10).f(2, 1, 'baklava', 3)
      .g(5, 6).sun(2, 3).g(9, 4).end(5, 'elizi') },
    // Gizli bölüm: Taşpolis'in ilk bölümündeki saklı koliden çıkılır. Vadiye düşen eşyalar buradan gelmiştir; sonundaki ipi çekince yenileri düşer
    bulut: { giz: 1, name: 'Bulutların Üstü', theme: 0, sd: 21, zor: .55, sof: 'nar uzum kiraz cilek portakal|simit peynir kurabiye lokum krep|pasta donut kunefe dondurma baklava|devpasta devdonut', make: b => b.b(21)
      .g(13).tip(3, 'bulut').f(5, 1, 'nar', 4).z(10, 'koli', 'nar+nar simit+simit but')
      .gap(3).arc(-1, 1, 5)
      .g(10, 5).f(2, 1, 'mantar', 3).e('corap', 7).p(5, 3, 3).f(5, 3, 'simit', 3)
      .gap(6).mv(0, 0, 2, 1.5, 0, 3.8).mv(4, 0, 2, 0, 1.2, 3.4).f(1, 2, 'nar', 4)
      .g(8, 7).z(2, 'dolap', 'simit karpuz+karpuz but').e('marti', 6, 3).f(4, 1, 'mantar', 3)
      .gap(7).cr(0, 0, 2).cr(3, 1, 2).cr(6, 0, 1).arc(0, 2, 7, 'baklava')
      .g(12, 6).cp(2).sp(5).box(7, 6, 4).f(7, 6, 'baklava', 4).sun(9, 8).e('corap', 9).o(10, 1, 'torba')
      .gap(4).p(1, 2, 2).f(1, 2, 'nar', 2)
      .g(5, 9).z(2, 'bavul', 'nar+nar karpuz+simit').f(0, 1, 'mantar', 2)
      .gap(8).mv(0, -1, 2, 0, 1.6, 3.2).mv(4, 0, 2, 1.6, 0, 3.6).e('marti', 4, 3).arc(0, 2, 8, 'simit')
      .g(13, 6).e('saat', 9).f(2, 1, 'nar', 4).p(3, 3, 3).p(7, 5, 3).z(8, 'gizli', 'baklava+baklava+baklava', 5).f(3, 3, 'mantar', 3).o(4, 5, 'tuy')
      .gap(3).arc(-1, 2, 5, 'nar').g(3, 8).gap(3).arc(-1, 2, 5, 'nar').g(3, 5).gap(3).arc(-1, 2, 5, 'nar')
      .g(11, 7).cp(2).e('corap', 6).e('bulut', 8, 5).z(9, 'koli', 'simit+simit karpuz+karpuz but').f(4, 1, 'mantar', 3)
      .gap(9).cr(0, 1, 2).mv(3, 2, 2, 0, 1.4, 3).cr(7, 1, 2).f(3, 5, 'baklava', 2).sun(4, 6.4)
      .g(8, 6).sp(3).p(3, 6, 5).f(3, 6, 'karpuz', 5).o(7.5, 6, 'kalp').e('marti', 5, 3).f(5, 1, 'nar', 2)
      .gap(4).mv(1, 0, 2, 1, 0, 3).f(1, 2, 'mantar', 2)
      .g(12, 5).e('saat', 8).br(4, 0, 1, 3, 'bal').z(1, 'dolap', 'nar+nar simit+simit but').f(6, 1, 'simit', 3)
      .g(4, 8).f(1, 1, 'nar', 2).gap(6).mv(1, -1, 3, 0, 1.5, 3.6).sun(2, 4).arc(0, 1, 6, 'nar')
      .g(18, 5).cp(2).e('corap', 6).z(8, 'bavul', 'karpuz+karpuz simit+nar+simit').f(4, 1, 'mantar', 3).end(14, 'ip') },
    // Kiler Baskını: tek oda, 60 saniye. Ortada uyuyan biri var (b.kiler: yeri). Raftakiler ve küpler kendiliğinden dolar, sayıları core.js içindeki kilerAdim verir
    kiler: { name: 'Kiler Baskını', theme: 0, sd: 5, zor: .2, sof: 'elma nar kiraz uzum armut|peynir simit lahmacun pide kurabiye|kebap baklava pizza burger pasta|devpasta'.replace(' armut', ''), make: b => {
      b.b(4).roof(3).g(40, 4); b.kiler = 20 * T; b.tip(4, 'kiler');
      b.p(4, 3, 5).p(11, 5, 4).p(4, 7, 5).p(16, 7, 8).p(25, 5, 4).p(31, 3, 5).p(31, 7, 5);
      b.f(4, 3, 'elma', 5).f(11, 5, 'peynir', 4).f(4, 7, 'baklava', 5).f(17, 7, 'pasta', 6).f(25, 5, 'peynir', 4).f(31, 3, 'elma', 5).f(31, 7, 'baklava', 5).f(8, 1, 'nar', 3, 1.5).f(27, 1, 'nar', 3, 1.5);
      for (const [x, t, u] of [[1, 'kup', 0], [13, 'kup', 0], [17, 'totem', 0], [23, 'totem', 0], [26, 'kup', 0], [38, 'kup', 0], [12.5, 'kup', 5], [26.5, 'kup', 5]]) b.z(x, t, 'nar+nar simit+simit', u);
      return b; } },
  };
  G.bolum = i => G.STAGES[i] || G.EKSTRA[i];

  // Zemin karo değil, 8 birimlik hücrelerden oluşan bir yükseklik eğrisidir (her hücrenin sol ve sağ yüksekliği ayrı: uçurumlar keskin kalır).
  // Gonca'nın siparişi: bölüm → [ne, kaç]. Çoğu saklı yerlerden çıkar, ama hiçbiri hepsini istemez (tools/siparis testi: olanın en çok %60'ı)
  // mağara resimleri: bölüm → Gonca'nın açıklaması ({0} kahraman, {1} bekleyen). Yedisi kayalardan, dördü canavarlardan ve şölenden, biri kayaktan. Taşpolis'inkiler (kartpostallar) taspolis.js içinde
  G.KART = { 0: '{0} bir günde bütün bu narları yemiş. Çekirdekleri ayrıca saymış.', 1: 'Boynuzlu koşuyor, {0} kaçıyor. Kendisi tersini anlatıyor.', 2: 'Derin Orman. {0} kaybolmuş, kaybolduğu yeri doğru çizmiş.', 3: 'Gurgur bu kadar büyük değildi. {0} çizerken hâlâ korkuyormuş.', 4: 'Paytak kayıyor, {0} da kayıyor. İkisi de isteyerek değil.', 5: '{0} buzu yalamış. Resmi, dili çözülene kadar çizmiş.', 6: 'Buzdiş kartopu atıyor. Hiçbirini tutamadı, ama öyle çizmemiş.', 7: '{0} beşe kadar saymış, gerisini nokta yapmış.', 8: 'Kor Nehri. Etler kendi kendine pişiyor, {0} sevinçten uçuyor.', 9: 'Közkanat kazanı kaçırıyor. Kazan boştu, {0} yine de ağladı.', 10: 'Kazanla dağdan indik. Ben frene basıyordum, fren yoktu.', 11: 'Büyük Şölen. Herkes duvara elini bastı, dede ayağını bastı.' };
  G.ZH = { cop: 108, posta: 124, otomat: 176, simit: 152, koli: 132, bavul: 150, sebil: 178, foto: 124, cuval: 126, kasa: 110, kasa2: 110, kum: 132, palmiye: 250, kulube: 218, masa: 114, dolap: 204, camasir: 122, atm: 200, kapsul: 106, uydu: 126, mantaru: 114, kristalz: 114, tencerez: 100, kavanozz: 110, yumurtau: 94, robotz: 138, otomatu: 176, konteyner: 84, sandik: 98, midyea: 102, mantarm: 118, fici: 104 }; // şehir zulalarının boyu
  const VOID = 1e5, rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const TEPELI = { 12: 1, 21: 1, 22: 1, 24: 1, 25: 1, 27: 1, 30: 1, 34: 1, 35: 1, 36: 1, 37: 1, 38: 1, 39: 1, 40: 1, 41: 1, 42: 1, 45: 1 }; // şehrin ve gemilerin zemini düz, ötekiler dalgalı
  function surface(b, idx, W) {
    const N = W * 8, SL = new Float32Array(N), SR = new Float32Array(N), c = b.cols;
    for (let k = 0; k < N; k++) SL[k] = SR[k] = c[k >> 3] ? (H - c[k >> 3]) * T : VOID;
    b.SL = SL; b.SR = SR;
    b.gy = x => { if (x < 0) x = 0; let k = x / 8 | 0; if (k >= N) k = N - 1; const f = x / 8 - k; return SL[k] + (SR[k] - SL[k]) * Math.min(1, f); };
    if (b.boss || b.kiler) return;
    if (b.kot) { // kayak: düğümler arası yumuşak yamaç; boşlukların üstünde de tanımlıdır, nesneler ona oturur
      const K = b.kot, yo = x => { x /= T; let i = 0; while (i < K.length - 2 && K[i + 1][0] <= x) i++; const [x0, h0] = K[i], [x1, h1] = K[i + 1], t = Math.max(0, Math.min(1, (x - x0) / (x1 - x0))); return (H - h0 - (h1 - h0) * t * t * (3 - 2 * t)) * T; };
      for (let k = 0; k < N; k++) if (c[k >> 3]) { SL[k] = yo(k * 8); SR[k] = yo(k * 8 + 7.99); }
      for (const o of [...b.foods, ...b.ents, ...b.cps, ...b.springs, ...b.geysers, ...b.zulas, b.goal]) o.y += yo(o.x); return;
    }
    // üstünde sabit nesne olan sütunlar düz kalır
    const flat = new Uint8Array(W), mark = (x, r) => { for (let i = Math.floor(x / T) - r; i <= Math.floor(x / T) + r; i++) if (i >= 0 && i < W) flat[i] = 1; };
    for (const o of [...b.springs, ...b.cps, ...b.geysers, ...b.kapilar.filter(k => !k.up)]) mark(o.x, 1); if (b.goal) { mark(b.goal.x, 3); if (b.gecit) mark(b.gecit.x, 3); } for (const o of b.dekor) for (let i = o.x0 - 1; i <= o.x0 + o.w; i++) mark((i + .5) * T, 0); for (const o of b.bantlar) for (let x = o.x0 - T / 2; x <= o.x1 + T; x += T) mark(x, 0);
    for (const o of b.cracks) if (c[o.x] && H - c[o.x] - o.y <= 4) mark(o.x * T + 9, 1);
    mark(2.5 * T, 1);
    const used = new Uint8Array(W);
    // iki karoya kadar olan basamakların çoğu yamaca dönüşür
    for (let i = 1; i < W; i++) { const d = c[i] - c[i - 1]; if (!c[i] || !c[i - 1] || !d || Math.abs(d) > 2 || rnd(i * 5.3 + idx) > .82) continue;
      const up = d > 0, h = Math.abs(d), n = h === 1 ? 2 : 3; let ok = true; for (let k = 0; k <= n; k++) { const q = up ? i - 1 - k : i + k; if (q < 0 || q >= W || c[q] !== c[up ? i - 1 : i] || flat[q] || used[q]) { ok = false; break; } } if (!ok) continue;
      const x0 = up ? (i - n) * 8 : i * 8, L = n * 8, low = (H - Math.min(c[i], c[i - 1])) * T, f = t => { t = up ? t : 1 - t; return low - h * T * (t * t * (3 - 2 * t) * .6 + t * .4); };
      for (let k = 0; k < L; k++) { SL[x0 + k] = f(k / L); SR[x0 + k] = f((k + 1) / L); } for (let k = 0; k < n; k++) used[up ? i - 1 - k : i + k] = 1; }
    // düzlükler tepecik ya da çukura döner
    let i = 0; while (i < W) { const bz = b.tur((i + .5) * T); if (!c[i] || flat[i] || used[i] || (bz > 6 && !TEPELI[bz])) { i++; continue; } // kaldırım düz, kumsal dalgalı
      let j = i; while (j < W && c[j] === c[i] && !flat[j] && !used[j]) j++; let a = i; while (j - a >= 3) { const n = Math.min(j - a, 4 + Math.floor(rnd(a * 3.1 + idx) * 4)), A = Math.min(46, n * 8.5) * (rnd(a * 7.7 + idx) < .7 ? 1 : -.55) * (.6 + rnd(a + .5) * .5), L = n * 8, f = t => A * Math.sin(Math.PI * t) ** 2; for (let k = 0; k < L; k++) { SL[a * 8 + k] -= f(k / L); SR[a * 8 + k] -= f((k + 1) / L); } a += n; } i = j; }
    for (const f of b.foods) { const y = b.gy(f.x); if (y < VOID) f.y = Math.min(f.y, y - 34); }
    for (const z of b.zulas) { const y = b.gy(z.x); if (y < VOID && z.up <= 0) z.y = y; }
    for (const k of b.kapilar) { const y = b.gy(k.x); if (y < VOID && !k.up) k.y = y; }
    for (const e of b.ents) { const y = b.gy(e.x); if (y < VOID && !UCAR[e.type] && e.type !== 'kamera' && !e.tav) e.y = Math.min(e.y, y); }
  }
  // Her bölümün kendi sofrası: küçük lokmalar, tabaklar, ziyafetler, dev yemekler. Bölüm verisindeki yemekler buradan çeşitlenir
  const SOFRA = ['bugday nar mantar elma uzum cilek kiraz|simit karpuz yumurta peynir ananas|baklava lokum pasta donut lahmacun|devkarpuz devdonut devpasta', 'bugday nar domates patlican havuc mantar|simit yumurta patates kruvasan karpuz|kebap doner lahmacun pide kofte|devdoner devburger devkarpuz', 'nar mantar elma misir cilek kiraz|kurabiye dondurma krep karpuz sosisli|burger pizza donut pasta kunefe|devburger devpizza devpasta', 'nar mantar elma|simit yumurta krep|but baklava pide|devbut devpizza devdonut',
    'bugday nar portakal elma havuc muz|corba pilav balik simit yumurta|manti dolma kofte lahmacun baklava|devbaklava devbut devdonut', 'nar mantar portakal uzum cay lokum|balik corba kruvasan kurabiye krep|sushi ramen manti pasta donut|devpasta devpizza devbaklava', 'nar portakal cay|balik corba krep|manti kunefe baklava|devbaklava devbut devpasta',
    'bugday nar domates misir patlican muz|patates taco sosisli karpuz ananas|kebap doner burger pizza kunefe|devdoner devbut devpizza', 'nar misir kiraz uzum domates ayran|taco sosisli dondurma pilav balik|ramen kebap baklava sushi pide|devbut devburger devbaklava', 'nar misir domates|taco karpuz krep|kebap doner but|devdoner devbut devburger',
    'nar elma uzum cilek portakal misir havuc|simit karpuz dondurma kurabiye taco|kebap pizza baklava burger donut|devpizza', 'nar elma domates|simit pilav corba|but doner baklava|devbut'].map(q => q.split('|').map(k => k.split(' ')));
  const KATI = { bugday: 0, nar: 0, mantar: 0, balik: 0, simit: 1, cay: 1, yumurta: 1, karpuz: 1, baklava: 2, but: 2 }, EKZULA = { kup: ['K+K', 'M+K', 'M+K+M'], kovan: ['K+K+K', 'bal', 'M+B'], yuva: ['yumurta+yumurta', 'M+M', 'B+K+K'], totem: ['K+K', 'M+M', 'B+K', 'K+M+M+K'],
    cop: ['K+K', 'M', 'K+M+K'], posta: ['zarf', 'K+K', 'zarf+zarf'], otomat: ['K+K', 'M+M', 'B+K'], simit: ['simit+simit', 'cay', 'simit+simit'], koli: ['K+M', 'M+K+K'], bavul: ['K+K', 'M+M'], sebil: ['K', 'K+K+K'], foto: ['M+M', 'M+K+M'], cuval: ['K+K+K', 'M+M'], kasa: ['K+K+K', 'B'], kasa2: ['K+K', 'M+M+M'], kum: ['K+K+K', 'M', 'B'], palmiye: ['K+K', 'M+M', 'K+B+K'], kulube: ['K+K', 'M+M', 'B+K'], masa: ['K+K', 'M+K'], dolap: ['M+M', 'K+B'],
    kapsul: ['K+K', 'M', 'K+M+K'], uydu: ['K+K', 'M+M', 'K+B'], mantaru: ['K+K+K', 'M+M'], kristalz: ['K+K', 'M+K', 'B'], tencerez: ['M', 'M+M', 'K+B'], kavanozz: ['K+K', 'M+M'], yumurtau: ['K', 'K+K+M'], robotz: ['K+K', 'M', 'M+B'], otomatu: ['K+K', 'M+M', 'B+K'], sandik: ['K+K+K', 'B'], midyea: ['K+K', 'M+M'], mantarm: ['K+K+K', 'M+M'], fici: ['K+K', 'M+M'] }, YERI = [['kup', 'kovan', 'yuva'], ['kup', 'totem', 'yuva'], ['totem', 'kovan', 'kup'], ['yuva', 'kup', 'totem'], ['kup', 'totem', 'kovan'], ['kup', 'yuva', 'totem'], ['totem', 'kup', 'yuva'],
    ['cop', 'posta', 'kulube', 'otomat'], ['cop', 'bavul', 'otomat'], ['koli', 'otomat', 'cop'], ['cop', 'otomat', 'kulube'], ['koli', 'sebil', 'foto', 'masa'], ['kum', 'palmiye', 'dolap'], ['cop', 'posta', 'otomat'], ['cop'], ['kasa', 'kasa2', 'simit', 'cop'], ['cuval', 'koli', 'cop'], ['koli'], ['koli'], ['koli'], ['bavul', 'simit', 'posta'], ['koli', 'dolap', 'bavul'],
    ['kup', 'mantaru', 'kapsul'], ['kapsul', 'robotz', 'otomatu'], ['kapsul', 'uydu', 'kristalz'], ['mantaru', 'yumurtau', 'kapsul'], ['otomatu', 'robotz', 'tencerez'], ['kapsul', 'mantaru', 'uydu'], ['kapsul'], ['kavanozz', 'robotz'], ['kristalz', 'yumurtau', 'mantaru'], ['tencerez', 'kavanozz', 'otomatu'], ['kapsul'], ['mantaru'],
    ['kup', 'yuva', 'totem'], ['mantarm', 'kovan', 'kup'], ['yuva', 'kovan', 'yuva'], ['kup', 'mantarm', 'totem'], ['kup', 'fici', 'yuva'], ['sandik', 'fici', 'kup'], ['midyea', 'sandik', 'fici'], ['fici', 'sandik'], ['midyea', 'sandik'], ['midyea'], ['fici'], ['kup'], ['midyea']];
  function sofrayiKur(b, i) {
    const Q = G.bolum(i) || {}, S = Q.sof ? Q.sof.split('|').map(k => k.split(' ')) : SOFRA[i] || SOFRA[0], c = b.cols, yemek = b.yemek = (k, n) => S[k][Math.floor(rnd(n * 3.7 + k * 11 + (+i || 0) * 5) * 997) % S[k].length]; if (b.sahne) return;
    let g = 0, on = ''; for (const f of b.foods) { if (f.kind !== on) { g++; on = f.kind; } if (!f.hidden && f.kind in KATI) f.kind = yemek(KATI[f.kind], g); }
    for (const o of b.cracks) if (o.food in KATI) o.food = yemek(KATI[o.food], o.x + o.y);
    const giz = new Set(b.kapilar.map(k => k.z)); let n = 0, dv = 0; const D = () => S[3][dv++ % S[3].length];
    b.zulas.forEach((z, j) => { // her zula bir vuruş daha dayanır, kafa ve kayadan dev yemek çıkar
      const son = z.yem[z.yem.length - 1], tek = son.length === 1 && son[0] === 'but', kat = q => q in KATI ? (KATI[q] ? yemek(KATI[q], ++n * 7 + j) : yemek(0, ++n * 7 + j)) : q; if (tek) z.yem.pop();
      z.yem = z.yem.map(y => y.map(kat)); z.yem.push([yemek(1, j * 5 + 1), yemek(0, j * 5 + 2), yemek(j & 1, j * 5 + 3)]); if ((z.tip === 'kafa' || z.tip === 'kaya') && !giz.has(j)) z.yem.push([D()]); else if (tek) z.yem.push([Q.sezon ? D() : 'but']);
    });
    if (b.kot) { for (const z of b.zulas) z.yem = [z.yem.flat().filter(k => !k.startsWith('dev'))]; b.foods.push(...b.oduller); if (!(G.EKSTRA[i] || {}).zor) seyrelt(b, b.ents.length); return; } // kayarken bir kez vurulur, hepsi birden çıkar
    if (b.boss || b.kiler) return;
    // boş düzlüklere vurulacak yeni şeyler. Listenin sonuna eklenir: eski yarım kayıtların sırası bozulmaz
    const T_ = x => x / T - .5, dolu = [...b.springs, ...b.cps, ...b.geysers, ...b.kapilar, ...b.zulas, ...b.ents.filter(e => e.type === 'tuk')].map(o => T_(o.x)); if (b.goal) for (const d of [-2, 0, 2, 4]) dolu.push(T_((b.gecit || b.goal).x) + d); if (b.sonyol) for (let x = b.sonyol[0]; x < b.sonyol[1]; x++) dolu.push(x); for (const o of b.dekor) for (let q = 0; q < o.w; q++) dolu.push(o.x0 + q); for (const o of b.bantlar) for (let x = o.x0; x < o.x1; x += T) dolu.push(x / T); for (const o of b.cracks) dolu.push(o.x);
    let j = 0, sonx = -9; for (let x = 6; x < c.length - 3; x++) {
      if (x - sonx < 7 || !c[x] || [-2, -1, 1, 2].some(d => c[x + d] !== c[x]) || dolu.some(q => Math.abs(q - x) < 3) || (b.ceil[x] && 16 - c[x] - b.ceil[x] < 5)) continue;
      if (b.one.some(o => x > o.x - 2 && x < o.x + o.w + 1 && 16 - c[x] - o.y < 4 && 16 - c[x] - o.y > 0) || b.boxes.some(o => x > o.x - 2 && x < o.x + o.w + 1 && 16 - c[x] - o.y - o.th < 3) || b.odalar.some(o => o.x0 && Math.abs(x - o.x0) < 3)) continue;
      const Y = YERI[b.tur((x + .5) * T)], tip = Y[j % Y.length], z = { x: (x + .5) * T, y: (H - c[x]) * T, up: 0, tip, yem: EKZULA[tip].map((q, a) => q.split('+').map((k, e) => k in { K: 1, M: 1, B: 1 } ? yemek('KMB'.indexOf(k), x * 3 + a * 5 + e) : k)) };
      if (j % 6 === 1) z.odul = 'torba'; if (j % 9 === 5) { const L = b.ates ? ['pazi', 'biber', 'kalp', 'pazi', 'biber', 'kalp'] : b.uzay ? ['isin', 'kopukt', 'tokmak', 'yorunge', 'cekim', 'gazoz'] : Q.sezon ? ['bumer', 'yay', 'sems', 'pazi', 'biber', 'tuy'] : ['biber', 'pazi', 'tuy']; z.odul = L[((j / 9 | 0) + i) % L.length]; } sonx = x; if (!z.odul && j++ % 3) continue; if (z.odul) j++; b.zulas.push(z); // dolgunun yarısı kalır (2 Ocak 2027); ödüllüler hep durur
      const tepe = z.y - ({ kup: 98, totem: 136, yuva: 76, kovan: 104 }[tip] || G.ZH[tip]) - 34; for (const f of b.foods) if (Math.abs(f.x - z.x) < T * 1.1 && f.y > tepe && f.y < z.y + T) f.y = tepe; // üstüne denk gelen yemek tepesine çıkar
    }
    if (b.ucus) b.zulas.length = 0; // uçarken kutuya vurulmaz
    for (const k of b.gizK) { b.kapilar.push({ x: k.x, y: k.y, up: k.up, ad: '?', giz: k.ad, z: b.zulas.length }); b.zulas.push({ x: k.x, y: k.y, up: k.up, tip: k.tip, yem: [k.yem.split('+')] }); for (const f of b.foods) if (Math.abs(f.x - k.x) < T * .9 && f.y > k.y - 118 && f.y < k.y) f.y = k.y - 118; }
    b.foods.push(...b.oduller); kalabalik(b, +i, T_);
  }
  // elle konan hayvanların arasını doldurur ve bazılarının başına tencere geçirir. Ateş, kapı ve bölüm başı sakin kalır
  const SURU = [['pit', 'kurbaga', 'pit', 'uc'], ['pit', 'dik', 'uc', 'pit'], ['kurbaga', 'pit', 'tuk', 'pit'], ['paytak', 'dik', 'uc', 'paytak'], ['orumcek', 'pit', 'dik'], ['paytak', 'orumcek', 'dik'], ['korbocek', 'pit', 'dik', 'uc'],
    ['guvercin', 'kaykay', 'guvercin', 'para'], ['fare', 'gazete', 'fare', 'bavul'], ['araba', 'kapi', 'parfum', 'araba'], ['misir', 'fatura', 'gozluk', 'para'], ['zimba', 'sandalye', 'yazici', 'zimba'], ['yengec', 'marti', 'yengec', 'sezlong'], ['kaykay', 'gazete', 'bulut', 'saat'], ['fare'], ['kedi', 'marti', 'karpuz', 'kedi'], ['para', 'atm', 'para', 'kamera'], ['fare'], ['zimba'], ['zimba'], ['marti', 'bavul', 'marti'], ['corap', 'bulut', 'corap', 'marti'],
    ['civik', 'vizviz', 'civik'], ['parlak', 'kabuklu', 'kopukcu', 'parlak'], ['kurt', 'civik', 'vizviz', 'kurt'], ['camurlu', 'kurtk', 'camurlu', 'vizviz'], ['parlak', 'civik', 'camurlu', 'parlak'], ['vizviz2', 'kopukcu', 'civik', 'vizviz2'], ['civik'], ['parlak'], ['kabuklu2', 'kopukcu', 'kabuklu2', 'civik'], ['parlak', 'kabuklu', 'camurlu2', 'parlak'], ['vizviz'], ['camurlu'],
    ['kurbaga', 'damla', 'pit', 'damla'], ['salyangoz', 'kurbaga', 'salyangoz2', 'kurbaga'], ['sincap', 'baykus', 'sincap', 'uc'], ['kostebek', 'yarasa', 'kostebek'], ['sivri', 'kurbaga', 'sivri'], ['yengecs', 'martis', 'yengecs', 'midye'], ['balonb', 'yengecs', 'balonb2', 'midye'], ['sumuk', 'sumuk', 'yengecs'], ['fener', 'midye', 'balonb2', 'fener'], ['balonb'], ['martis'], ['pit'], ['midye']], UCAR = { balonb: 1, balonb2: 1, fener: 1, damla: 1, baykus: 1, yarasa: 1, sivri: 1, martis: 1, uc: 1, vizviz: 1, vizviz2: 1, guvercin: 1, gazete: 1, fatura: 1, marti: 1, bulut: 1 }, KASK = { pit: 1, boga: 1, kurbaga: 1, tuk: 1, paytak: 1, fare: 1, kedi: 1, kaykay: 1, para: 1, zimba: 1, sandalye: 1, yengec: 1, atm: 1, yazici: 1 };
  // Hayvan sayısı %35 iner (2 Ocak 2027). En sıkışık yerden başlar, önce dolgudan alır (n0 ve sonrası).
  // İpucunun anlattığı hayvan ve bölümde tek olan tür kalır
  const AZ = .65, OGRETEN = { hit: 1, bounce: 1, spike: 1, seed: 1, boga: 1, raptor: 1, kask: 1, karpuz: 1, kamera: 1, parlak: 1, kabuklu: 1, kurt: 1, kopukcu: 1, vizbin: 1, vurkay: 1, damla: 1, salyangoz: 1, sincap: 1, kostebek: 1, balonb: 1, midye: 1, fener: 1, sumuk: 1 };
  function seyrelt(b, n0) {
    const E = b.ents, hedef = Math.round(E.length * AZ), tut = new Set(), dolgu = new Set(E.slice(n0)); for (const t of b.tips) if (OGRETEN[t.id]) { const e = E.filter(e => e.x > t.x - T && e.x < t.x + 14 * T && !dolgu.has(e)).sort((p, q) => p.x - q.x)[0]; if (e) tut.add(e); }
    const cik = []; while (E.length > hedef) {
      const say = {}; for (const e of E) say[e.type] = (say[e.type] || 0) + 1; let en = -1, ep = 1e9;
      for (const sert of [1, 0]) { E.forEach((e, k) => { if (tut.has(e) || sert && say[e.type] < 2) return; let d = 30 * T; for (const q of E) if (q !== e) d = Math.min(d, Math.abs(q.x - e.x)); d += dolgu.has(e) ? 0 : 4 * T; if (d < ep) { ep = d; en = k; } }); if (en >= 0) break; }
      if (en < 0) break; cik.push(...E.splice(en, 1));
    }
    // seyrek kalan bölümlere (100 karoda 7'den az) azaltırken çıkanlardan en çok 4'ü, ötekilerde yalnız 20 karodan uzun boş yollara geri gelir (2 Ocak 2027)
    const son = b.goal ? ((b.gecit || b.goal).x / T) - 8 : 0, az = E.length / son < .07; for (let n = 0; n < 4 && !b.kot; n++) {
      const X = [14, ...E.map(e => e.x / T).filter(x => x > 14 && x < son).sort((p, q) => p - q), son]; let iy = null, im = az ? 4.9 : 7.5; // im: en yakın komşuya en az uzaklık
      for (const e of cik) { const x = e.x / T; if (x < 17 || x > son) continue; let m = 99, sol = 0, sag = 0; for (const q of X) { m = Math.min(m, Math.abs(q - x)); if (q <= x) sol = q; else if (!sag) sag = q; } if (sag - sol > (az ? 11 : 20) && m > im) { im = m; iy = e; } }
      if (!iy) break; cik.splice(cik.indexOf(iy), 1); E.push(iy);
    }
    kenardanCek(b);
  }
  // hayvan atlanacak kenarın dibinde ya da daracık adada başlamaz: en yakın geniş düzlüğe, uçurumdan ve duvardan 3 karo içeri alınır
  function kenardanCek(b) {
    const c = b.cols, kot = x => (H - c[x]) * T, dik = (p, q) => !c[q] || Math.abs(c[q] - c[p]) > 1, iyi = x => { // en az 5 karoluk düzlük, kenardan içeride
      if (!c[x]) return false; let a = x, z = x; while (c[a - 1] === c[x]) a--; while (c[z + 1] === c[x]) z++; const w = z - a + 1, m = Math.min(3, (w - 1) >> 1); return w > 4 && x - a >= (dik(a, a - 1) ? m : 0) && z - x >= (dik(z, z + 1) ? m : 0); };
    const DF = G.DEF || {}; for (const e of b.ents) {
      const d = DF[e.type], x = Math.floor(e.x / T); if (!d || d.fly || e.tav || !c[x] || Math.abs(e.y - kot(x)) > 4 || iyi(x)) continue; const oda = b.oda_(e.x), yan = (k, L, n) => L.some(o => Math.abs(o.x / T - .5 - k) < n);
      for (const sert of [1, 0]) { const yer = [...Array(27).keys()].map(k => x - 13 + k).filter(k => k > 13 && iyi(k) && b.oda_((k + .5) * T) === oda && !(b.ceil[k] && H - c[k] - b.ceil[k] < 4) && !yan(k, b.ents.filter(q => q !== e && !(DF[q.type] || {}).fly), 1.5) && !yan(k, b.springs, 2) && !(sert && (yan(k, [...b.geysers, ...b.cps, ...b.kapilar], 2) || !d.v && yan(k, b.zulas, 1.6) || b.cracks.some(o => Math.abs(o.x - k) < 2)))).sort((p, q) => Math.abs(p - x) - Math.abs(q - x))[0]; if (yer != null) { e.x = (yer + .5) * T; e.y = kot(yer); break; } }
    }
  }
  function kalabalik(b, i, T_) {
    const c = b.cols, z = isNaN(i) ? b.zorE : G.zorluk(i), n0 = b.ents.length, ara = 6.5 - z * 1.6, sakin = [...b.cps, ...b.kapilar].map(o => [T_(o.x), 3.5]).concat([...b.springs, ...b.geysers].map(o => [T_(o.x), 2]), b.cracks.map(o => [o.x, 2]), b.goal ? [[T_((b.gecit || b.goal).x), 8]] : [], b.sonyol ? [[b.sonyol[0] + 6, 9]] : []), var_ = b.ents.filter(e => e.type !== 'balik').map(e => T_(e.x)); let n = 0;
    for (let x = 17; x < c.length - 4; x++) {
      if (!c[x] || [-1, 1].some(d => c[x + d] !== c[x]) || var_.some(q => Math.abs(q - x) < ara) || sakin.some(([q, r]) => Math.abs(q - x) < r) || b.odalar.some(o => o.x0 && Math.abs(x - o.x0) < 7)) continue;
      const S = SURU[b.tur((x + .5) * T)]; let t = S[n % S.length]; const bos = b.ceil[x] ? 16 - c[x] - b.ceil[x] : 12, ust = b.one.some(o => x >= o.x - 1 && x <= o.x + o.w && o.y < 16 - c[x]) || b.boxes.some(o => x >= o.x - 1 && x <= o.x + o.w);
      if (t === 'orumcek' && (!b.ceil[x] || bos < 6 || ust)) t = 'dik'; if (t === 'kamera' && (!b.ceil[x] || bos < 6 || ust)) t = 'para'; const tav = t.startsWith('kabuklu'); if (tav && (!b.ceil[x] || b.ceil[x - 1] !== b.ceil[x] || b.ceil[x + 1] !== b.ceil[x] || bos < 5 || ust || (b.isiklar || []).some(q => Math.abs(q.x / T - x) < 5))) continue; if (UCAR[t] && (ust || bos < 5)) t = S[0] === 'orumcek' ? 'dik' : S.find(q => !UCAR[q]); if (b.dekor.some(o => x >= o.x0 - 1 && x <= o.x0 + o.w) && !UCAR[t]) continue; if (i === 0 && t === 'kurbaga') t = 'pit';
      if (tav) { b.ents.push({ type: t, x: (x + .5) * T, y: b.ceil[x] * T + 76, tav: 1 }); var_.push(x); n++; continue; }
      b.ents.push({ type: t, x: (x + .5) * T, y: (H - c[x] - (t === 'bulut' ? 5 : UCAR[t] ? 3 : t === 'orumcek' || t === 'kamera' ? bos - 1.8 : 0)) * T }); var_.push(x); n++;
    }
    seyrelt(b, n0); b.ents.forEach((e, k) => { if (KASK[e.type] && T_(e.x) > (i ? 20 : 110) && rnd(k * 5.1 + i * 3.3) < .16 + z * .3) e.kas = 1; });
  }
  G.buildStage = function (i) {
    const s = G.bolum(i) || G.SAHNE[i], b = new Builder(s.theme); b.zorE = s.zor || 0; b.sahne = !G.bolum(i); s.make(b); if (b.odalar.length) { b.c = 0; b._push(2, 30); } b.ana = b.ana || b.cols.length; b.odalar.unshift(b.sinir ? { x0: b.sinir[0], x1: b.sinir[1] } : { x0: 0, x1: b.ana });
    b.tur = x => { x /= T; let k = b.bolgeler[0][1]; for (const z of b.bolgeler) if (z[0] <= x) k = z[1]; return k; }; b.oda_ = x => b.odalar.find(o => x < (o.x1 + 1) * T) || b.odalar[0];
    b.uzay = b.bolgeler.some(z => z[1] > 21 && z[1] < 34); b.ates = b.bolgeler.some(z => z[1] > 33); sofrayiKur(b, i); const W = b.cols.length, grid = new Uint8Array(W * H);
    for (let x = 0; x < W; x++) {
      for (let y = 0; y < b.ceil[x]; y++) grid[y * W + x] = 1;
    }
    for (const o of b.boxes) for (let x = o.x; x < o.x + o.w; x++) for (let y = o.y; y < o.y + o.th; y++) if (x < W) grid[y * W + x] = 1;
    for (const o of b.one) for (let x = o.x; x < o.x + o.w; x++) if (x < W) grid[o.y * W + x] = 2;
    for (const o of b.cracks) grid[o.y * W + o.x] = 3;
    surface(b, s.sd, W);
    return Object.assign(b, { idx: i, name: s.name, W, grid, kayak: !!b.kot, zor: s.zor, sonsuz: !!G.EKSTRA[i] && !G.EKSTRA[i].giz });
  };
})(globalThis.GB = globalThis.GB || {});
