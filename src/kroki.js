// GÜMBÜR — kroki: bölümün küçük haritası. Köşede Zobu'nun çevresi, ekranında bütünü. Oyunun sayılarını okur, hiçbir şeyi değiştirmez.
(function (G) {
  const T = G.T, H = G.H, M = G.Kroki = {}, KOR = { suyu: ['#3f8a8c', '#3f8a8c', '#3f8a8c', '#5a9cc0', '#3f8a8c', '#5a9cc0', '#d8622a'] };
  // iki kâğıt: Taş Devri deri, Taşpolis mavi şehir planı
  const DR = { DERI: '#e2bb7e', LEKE: '#d3a866', YER: '#8a5630', KENAR: '#3e2012', SOLUK: '#c49a5e', SOLUKK: '#a67b46', ODA: '#efd09a', NOKTA: '#c0201a' }, PLN = { DERI: '#2b5a94', LEKE: '#3a6ca8', YER: '#143058', KENAR: '#d4e8ff', SOLUK: '#234a7c', SOLUKK: '#6f9aca', ODA: '#3870ae', NOKTA: '#ffb0a0', su: '#58b8e0' };
  const sehir = M.sehir = sim => sim.L.idx > G.SEZON[1].ilk + 2, kagit = sim => sehir(sim) ? PLN : DR, PARA = { bozuk: 1, banknot: 1, cuzdan: 1, kulce: 1, zarf: 1 };
  // küçük resimler: . boş, 1 koyu kenar, 2-5 renk
  const R = {
    gunes: ['..1.1..', '.12221.', '1233321', '.23332.', '1233321', '.12221.', '..1.1..'], kapi: ['..111..', '.12221.', '1222221', '1222221', '1222221', '1222221'], ates: ['...1...', '..121..', '.12321.', '1233321', '1233321', '.11111.', '1444441'],
    kazan: ['1111111', '1222221', '.11111.', '1444441', '1444441', '.14441.', '.11111.'], zula: ['.111.', '12221', '12321', '12221', '.111.'], dev: ['.111.', '12221', '12321', '12221', '.111.'], soru: ['.111.', '12221', '11121', '.121.', '.111.', '.121.', '.111.'],
    odul: ['..1..', '.121.', '12321', '.121.', '..1..'], zobu: ['.11111.', '1222221', '1233321', '1313131', '1222221', '.12221.', '..111..'],
    lamba: ['.111.', '12321', '12321', '.111.', '..1..', '..1..', '.111.'], kulube: ['11111', '12221', '13331', '13331', '12221', '12221', '11111'], metro: ['1111111', '1222221', '1233321', '1311131', '1311131', '1311131'],
  }, C = { lamba: ['#ffc040', '#fff6c0'], kulube: ['#d8342a', '#bfe6ff'], metro: ['#2f8a68', '#8ad8b0'], gunes: ['#ffd030', '#fff2a0'], kapi: ['#1a0f14'], ates: ['#f07a20', '#ffd860', '#7a6a60'], kazan: ['#f0a040', '#fff', '#4a4550'], zula: ['#e8782a', '#ffc870'], dev: ['#d8342a', '#ff9a80'], soru: ['#ffe9a8'], odul: ['#5ab04a', '#c8f09a'], zobu: ['#7a4020', '#f0b080'] }, haz = {};
  const resim = ad => haz[ad] || (haz[ad] = (() => { const q = R[ad], v = document.createElement('canvas'); v.width = q[0].length; v.height = q.length; const c = v.getContext('2d'); q.forEach((s, y) => [...s].forEach((h, x) => { if (h === '.') return; c.fillStyle = h === '1' ? '#1e0e0a' : C[ad][h - 2]; c.fillRect(x, y, 1, 1); })); return v; })());
  M.simge = (ad, b) => { const r = resim(ad), v = document.createElement('canvas'); v.width = r.width * b; v.height = r.height * b; const c = v.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(r, 0, 0, v.width, v.height); return v; };
  const koy = (c, ad, x, y) => { const r = resim(ad); c.drawImage(r, Math.round(x - r.width / 2), Math.round(y - r.height / 2)); };
  // bir parçanın (ana yol ya da oda) zemini, karo başına u piksel. Gezilmemiş yerler soluk
  const taban = (sim, o, u) => {
    const { YER, KENAR, SOLUK, SOLUKK, su } = kagit(sim), L = sim.L, k = sim.kr || (sim.kr = {}), iz = sim.gez.reduce((a, v, i) => v ? a * 31 + i | 0 : a, L.cracks.reduce((a, q) => a + (q.gone | 0), 7)), ad = u + ':' + o.x0, w = (o.x1 - o.x0) * u, e = k[ad]; if (e && e.iz === iz) return e.v;
    const v = e ? e.v : document.createElement('canvas'); v.width = w; v.height = H * u; const c = v.getContext('2d'), gz = x => sim.gez[x >> 3];
    for (let i = 0; i < w; i++) { const x = o.x0 + Math.floor(i / u), g = gz(x), y = Math.round(L.gy((x + (i % u + .5) / u) * T) / T * u); if (L.cols[x] && y < H * u) { c.fillStyle = g ? YER : SOLUK; c.fillRect(i, y, 1, H * u - y); c.fillStyle = g ? KENAR : SOLUKK; c.fillRect(i, y, 1, 1); } else if (!L.cols[x]) { c.fillStyle = g ? su || KOR.suyu[L.tur((x + .5) * T)] : SOLUKK; c.fillRect(i, Math.round((H - 1.2) * u), 1, H * u); } }
    for (let x = o.x0; x < o.x1; x++) { const g = gz(x), X = (x - o.x0) * u; if (L.ceil[x]) { c.fillStyle = g ? YER : SOLUK; c.fillRect(X, 0, u, L.ceil[x] * u); c.fillStyle = g ? KENAR : SOLUKK; c.fillRect(X, L.ceil[x] * u - 1, u, 1); } for (let y = 0; y < H; y++) { const t = L.grid[y * L.W + x]; if (!t || y < L.ceil[x]) continue; c.fillStyle = g ? KENAR : SOLUKK; if (t === 2) c.fillRect(X, y * u, u, 1); else if (t === 1) { c.fillStyle = g ? YER : SOLUK; c.fillRect(X, y * u, u, u); c.fillStyle = g ? KENAR : SOLUKK; c.fillRect(X, y * u, u, 1); } else if (g) { c.fillRect(X + 1, y * u + 1, Math.max(1, u - 2), Math.max(1, u - 2)); } } }
    k[ad] = { v, iz }; return v;
  };
  const oda = (sim, x) => sim.L.odalar.indexOf(sim.L.oda_(x)), acikMi = (sim, x) => sim.gez[Math.floor(x / T) >> 3];
  // toplanacak ne kaldı: her biri { x, y, t, oda }. t: gunes, dev, odul, zula, soru, yemek
  M.kalan = sim => {
    const L = sim.L, A = [], ek = (x, y, t) => A.push({ x, y, t, oda: oda(sim, x), g: !!acikMi(sim, x) });
    for (const f of sim.foods) if (!f.got) ek(f.x, f.y, f.kind === 'gunes' ? 'gunes' : f.kind.startsWith('dev') ? 'dev' : f.kind.startsWith('o-') ? 'odul' : f.hidden ? 'soru' : PARA[f.kind] ? 'para' : 'yemek');
    for (const z of sim.zulas) if (!z.bos) ek(z.x, z.y - z.h * .5, z.tip === 'gizli' || sim.kapilar.some(k => sim.zulas[k.z] === z) ? 'soru' : 'zula');
    for (const c of L.cracks) if (c.food && !c.gone) ek((c.x + .5) * T, (c.y + .5) * T, 'soru'); return A;
  };
  const isaret = (c, sim, o, u, X, Y, dar) => { // o parçasının işaretleri; X, Y sol üst köşe
    const px = x => X + (x / T - o.x0) * u, py = y => Y + y / T * u, no = sim.L.odalar.indexOf(o), ic = x => sim.L.oda_(x) === o, sh = sehir(sim), sr = { yemek: 0, para: 0, zula: 1, soru: 2, odul: 3, dev: 4, gunes: 5 };
    for (const q of sim.kapilar) if (ic(q.x) && sim.acik(q)) koy(c, sh ? 'metro' : 'kapi', px(q.x), py(q.y) - 3);
    sim.cps.forEach(q => { if (ic(q.x) && (q.on || acikMi(sim, q.x))) { c.globalAlpha = q.on ? 1 : .55; koy(c, sh ? 'lamba' : 'ates', px(q.x), py(q.y) - 3); c.globalAlpha = 1; } }); if (sim.L.goal && ic(sim.L.goal.x)) koy(c, sh ? 'kulube' : 'kazan', px(sim.L.goal.x), py(sim.L.goal.y) - 3);
    for (const k of M.kalan(sim).filter(k => k.oda === no && (k.g || k.t === 'gunes')).sort((a, b) => sr[a.t] - sr[b.t])) { const x = px(k.x), y = py(k.y); if (dar && (x < dar[0] || x > dar[1])) continue; if (sr[k.t] === 0) { c.fillStyle = k.t === 'para' ? '#ffe070' : kagit(sim).NOKTA; c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2); } else koy(c, k.t, x, y); }
  };
  // köşedeki levha: Zobu'nun çevresi, karo başına 2 piksel. Dönen: levhanın boyu
  M.kose = (c, sim, X, Y, w, t) => {
    const u = 2, h = H * u, p = sim.p, o = sim.L.oda_(p.x), W = (o.x1 - o.x0) * u, ic = w - 6, s = Math.round(Math.max(0, Math.min(Math.max(0, W - ic), (p.x / T - o.x0) * u - ic / 2))), x0 = X + 3, y0 = Y + 3;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); G.Piksel.tahta(c, X, Y, w, h + 6); c.fillStyle = '#2a140e'; c.fillRect(x0 - 1, y0 - 1, ic + 2, h + 2); c.fillStyle = kagit(sim).DERI; c.fillRect(x0, y0, ic, h); c.save(); c.beginPath(); c.rect(x0, y0, ic, h); c.clip();
    c.drawImage(taban(sim, o, u), x0 - s, y0); isaret(c, sim, o, u, x0 - s, y0, [x0 - 5, x0 + ic + 5]); if (t % 1 < .75) koy(c, 'zobu', x0 - s + (p.x / T - o.x0) * u, y0 + Math.min(p.y, H * T) / T * u - 4); c.restore(); c.restore(); return h + 6;
  };
  // bütün bölüm: ana yol ortada, mağaralar altında, gök adaları üstünde; bağlı ağızlar aynı harfi taşır
  M.yerles = sim => {
    const O = sim.L.odalar, en = O[0].x1, Y = O.map(() => 0), X = O.map(() => 0), ust = O.some((o, i) => i && !sim.L.ceil[o.x0 + o.x1 >> 1]); let alt = false;
    O.forEach((o, i) => { if (!i) { Y[0] = Y0(ust); return; } const A = sim.kapilar.filter(k => k.es >= 0 && sim.L.oda_(k.x) === o).map(k => sim.kapilar[k.es].x / T), w = o.x1 - o.x0, orta = A.reduce((a, b) => a + b, 0) / (A.length || 1); X[i] = Math.round(Math.max(0, Math.min(en - w, orta - w / 2))); if (sim.L.ceil[o.x0 + o.x1 >> 1]) { Y[i] = Y0(ust) + H + 1; alt = true; } });
    return { X, Y, w: en, h: Y0(ust) + H + (alt ? H + 1 : 0) };
  }; const Y0 = ust => ust ? H - 1 : 0;
  M.butun = (v, sim, u) => {
    const { DERI, LEKE, KENAR, ODA } = kagit(sim), O = sim.L.odalar, S = M.yerles(sim), K = 5; v.width = S.w * u + K * 2; v.height = S.h * u + K * 2; const c = v.getContext('2d'); c.imageSmoothingEnabled = false; c.fillStyle = DERI; c.fillRect(0, 0, v.width, v.height); c.fillStyle = LEKE; if (sehir(sim)) { for (let i = 0; i < v.width; i += 12) c.fillRect(i, 0, 1, v.height); for (let i = 0; i < v.height; i += 12) c.fillRect(0, i, v.width, 1); } else for (let i = 0; i < v.width / 9; i++) c.fillRect(i * 97 % v.width, i * 53 % v.height, 3 + i % 4, 1 + i % 2);
    const yer = (i, x, y) => [K + (S.X[i] + x / T - O[i].x0) * u, K + (S.Y[i] + y / T) * u];
    O.forEach((o, i) => { if (i) { const w = (o.x1 - o.x0) * u; c.fillStyle = KENAR; c.fillRect(K + S.X[i] * u - 1, K + S.Y[i] * u - 1, w + 2, H * u + 2); c.fillStyle = ODA; c.fillRect(K + S.X[i] * u, K + S.Y[i] * u, w, H * u); } c.drawImage(taban(sim, o, u), K + S.X[i] * u, K + S.Y[i] * u); });
    // ana yoldaki ağızdan odadaki eşine noktalı yol
    sim.kapilar.forEach((k, n) => { const a = oda(sim, k.x), e = sim.kapilar[k.es]; if (!e) return; const b = oda(sim, e.x); if (a || !b || !sim.acik(k)) return; const [x0, y0] = yer(0, k.x, k.y), [x1, y1] = yer(b, e.x, e.y), N = Math.hypot(x1 - x0, y1 - y0) / 5 | 0; for (let i = 1; i < N; i++) { const q = i / N; c.fillStyle = '#1e0e0a'; c.fillRect(Math.round(x0 + (x1 - x0) * q) - 1, Math.round(y0 + (y1 - y0) * q) - 1, 3, 3); c.fillStyle = '#fff0c8'; c.fillRect(Math.round(x0 + (x1 - x0) * q), Math.round(y0 + (y1 - y0) * q), 1, 1); } });
    O.forEach((o, i) => isaret(c, sim, o, u, K + S.X[i] * u, K + S.Y[i] * u)); for (const k of sim.kapilar) if (sim.acik(k)) { const [x, y] = yer(oda(sim, k.x), k.x, k.y); G.Piksel.yaz(c, k.ad, x, y - 20, '#ffd070', 1, .5); }
    const p = sim.p, z = yer(oda(sim, p.x), p.x, Math.min(p.y, H * T)); koy(c, 'zobu', z[0], z[1] - 4);
    return { zobu: z, ates: sim.cps.map((q, i) => q.on ? [i, ...yer(oda(sim, q.x), q.x, q.y)] : null).filter(Boolean) };
  };
})(globalThis.GB = globalThis.GB || {});
