// GÜMBÜR — ailenin çizimleri: Lokma (çocuk), Çıtçıt (şölende yumurtadan çıkan evcil dinozor), bölüm sonundaki bayraklı geçit, Resimli Mağara'nın duvarı, Gonca'nın elindeki. uzay-tema.js'ten sonra yüklenir.
(function (G) {
  const A = G.Art, M = G.Tema, D = M.A, kare = M.kare, say = M.say, V = G.TEMA_VERI;
  // ───────── Lokma ve Çıtçıt ─────────
  M.lokma = (c, x, y, n, yon = 1) => { c.save(); c.translate(x, y + 2); c.scale(yon * .86, .86); kare(c, 'cocuk', 'l-' + n); c.restore(); };
  // hal: d durur, k yürür, h zıplar, u uyur
  M.citcit = (c, x, y, hal, yon = 1) => { const t = A.time; c.save(); c.translate(x, y + 2); c.scale(yon, 1); kare(c, 'dost', 'yavru-' + (hal === 'd' ? 'd' + say(4, t * .4) : hal === 'k' ? 'k' + say(4, t * 2.4) : hal)); c.restore(); };
  M.yavru = (c, x, y, i, yon = 1, uyku = 0) => M.citcit(c, x, y, uyku ? 'u' : i === 1 ? 'h' : 'd', yon); // yumurtadan çıkan da odur
  // q: { x, y, st: bek sel kos hop dans uyu, t, yon, pet: Çıtçıt yanında mı }
  M.cocuk = (c, q) => {
    const t = q.t || 0, w = Math.abs(Math.sin(t * 9)), st = q.uyu ? 'uyu' : q.st, zip = st === 'kos' ? 0 : st === 'hop' ? w * 24 : st === 'sel' ? Math.abs(Math.sin(t * 7)) * 5 : 0, n = st === 'uyu' ? 'uyu' + say(2, t * .45) : st === 'kos' ? 'kos' + say(4, t * 2.6) : st === 'hop' ? (w > .3 ? 'zip' : 'bek1') : st === 'sel' ? 'sel' + say(4, t * 1.5) : st === 'dans' ? 'dan' + say(4, t * 1.15) : 'bek' + say(4, t * .5);
    if (q.pet) { const z = st === 'hop' || st === 'dans' ? Math.abs(Math.sin(t * 9 + 1.2)) * 20 : 0; M.citcit(c, st === 'dans' ? q.x + 62 : q.x - q.yon * 58, q.y - z, st === 'uyu' ? 'u' : z > 7 ? 'h' : st === 'kos' ? 'k' : 'd', q.yon); } M.lokma(c, q.x, q.y - zip, n, q.yon);
  };
  // ───────── bitiş geçidi ───────── yanınca direğe bayrak çekilir. s: 0 taş devri, 1 şehir, 2 uzay
  M.gecit = (c, o, t) => {
    const z = M.zone(o.x), s = z > 33 ? 0 : z > 21 ? 2 : z > 6 && z !== 27 ? 1 : 0, k = o.on ? Math.min(1, ((o.ts == null ? 9 : t - o.ts)) / .7) : 0; if (k > 0) A.glow(c, o.x, o.y - 120, 190, ['#ffc060', '#7ae0ff', '#a08aff'][s], .32 * k);
    c.save(); c.translate(o.x, o.y + 3); kare(c, 'cocuk', 'gecit' + s); if (k > 0) for (const x of [-132, 132]) { c.save(); c.translate(x + 6, -226 * k - 24); kare(c, 'cocuk', 'bayrak' + s + '-' + say(4, A.time * 1.7 + x)); c.restore(); } c.restore();
  };
  // ───────── Resimli Mağara ───────── im: resimlerin sayfası, var_(i): bulunmuş mu, n(i): sayfadaki sırası
  M.resimler = (c, L, x0, x1, im, var_, n) => { for (const q of L.resimler) { if (q.x < x0 - 160 || q.x > x1 + 160) continue; c.save(); c.translate(Math.round(q.x / 2) * 2, Math.round(q.y / 2) * 2); if (var_(q.i) && im) { A.glow(c, 0, 0, 220, '#ffb060', .22); c.drawImage(im, n(q.i) % 4 * 240, (n(q.i) >> 2) * 135, 240, 135, -120, -67, 240, 135); } else { c.fillStyle = 'rgba(20,10,8,.5)'; c.fillRect(-120, -67, 240, 135); G.Piksel.yaz(c, '?', 0, -22, '#8a6a50', 4, .5); } kare(c, 'cocuk', 'cerceve'); c.restore(); } };
  const ESKI = [[-92, -30, .7, -.3], [-52, 22, .62, .2], [84, -36, .66, .3], [98, 24, .72, -.1], [-8, -46, .6, .1]], el = (c, x, y, b, a, yon = 1, al = 1) => { c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(a); c.scale(b * yon * 1.25, b * 1.25); kare(c, 'cocuk', 'eliz0'); c.restore(); };
  const he0 = M.hedef; M.hedef = (c, g, dolu) => { // el izi duvarı: eskilerin solmuş izleri, yanında yenileri
    if (g.tur !== 'elizi') return he0(c, g, dolu); const s = G.sim, t = s && s.done ? s.done.t : -1; c.save(); c.translate(g.x, g.y - 150); A.glow(c, 0, 0, 260, '#ffb060', .3); c.fillStyle = 'rgba(64,38,26,.72)'; c.fillRect(-150, -84, 300, 168); for (const [x, y, b, a] of ESKI) el(c, x, y, b, a, 1, .45);
    if (t > .5 || g.eski) el(c, -24, 18, 1, -.12); if (G.IKI && t > 1) el(c, 34, 12, .86, .14, -1); c.scale(1.25, 1.25); kare(c, 'cocuk', 'cerceve'); c.restore();
  };
  // ───────── Gonca'nın elindeki ───────── M.gsopa: 'gtava' kendi tavası, ötekiler Zobu'nun sopalarından. Zobu gibi savurur, elinden çıkmaz; dev sopa gücü onu da büyütür
  // VUR: [süre, kare açısı (0 yukarı, 6 ileri, 24 tam tur), elin x ve y'si]; ilk ikisi kolun geriye gittiği duruş
  const VUR = [[.035, 18, 24, -54], [.07, 21, 27, -56], [.095, 1, 42, -57], [.125, 4, 43, -56], [.16, 7, 43, -55], [.2, 8, 43, -55], [.28, 7, 43, -55]];
  M.gsopa = 'gtava'; const ad = () => 's-' + (M.gsopa === 'gtava' ? 'tava' : M.gsopa);
  M.gTut = (c, p, kos) => {
    const k = p.pazi > 0 ? 1.7 + (p.pazi < 2 ? Math.sin(A.time * 20) * .2 : 0) : 1, v = p.atk < .28 && VUR.find((q, n) => p.atk < q[0] && (p.ground || n > 1)), i = v ? v[1] : !p.ground ? 4 : k > 1 ? 3 : 5; c.save(); if (v) c.translate(v[2], v[3]); else c.translate(kos ? 15 : 13, kos ? -34 : -32);
    c.scale(k * .92, k * .92); if (!v && p.ground && kos) c.rotate(Math.sin(p.run / 19) * .1); kare(c, 'sopa', ad() + i, 1); c.restore();
  };
})(globalThis.GB = globalThis.GB || {});
