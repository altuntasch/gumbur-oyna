// GÜMBÜR — Taşpolis'in çizimleri: canavarlar, dövüşler, maç, fırlatılanlar, şehir eşyaları, hava. tema.js'ten sonra yüklenir.
(function (G) {
  const T = G.T, A = G.Art, M = G.Tema, D = M.A, U = 2, kare = M.kare, say = M.say, don = M.don, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, rnd = A.rnd, iz = v => Math.round(v / 2) * 2;
  const DEV = () => G.SEHIR.kare;
  // ───────── canavarlar ─────────
  const HAL = {
    corap: e => e.act === 'hop' ? 'j0' : e.act === 'warn' ? 'h0' : 'y0', zimba: e => HAL.corap(e), gozluk: e => HAL.corap(e), para: (e, t) => e.act === 'hop' ? 'j0' : e.act === 'warn' ? 'h0' : 'y' + say(4, t * .9 + e.id * .3),
    saat: (e, t) => e.act === 'run' || e.act === 'warn' ? 'k' + say(4, t * 5) : 'y' + say(4, t * .6 + e.id * .3), supurge: (e, t) => (e.act === '' && Math.abs(e.vx) > 90 ? 'k' : 'y') + say(2, t * 6), kaykay: (e, t) => 'y' + (e.act === 'rest' ? 0 : say(4, e.x / 60)),
    gazete: (e, t) => e.act === 'swoop' ? 'd0' : 'y' + say(4, t * (e.act === 'aim' ? 4 : 1.8) + e.id * .3), guvercin: (e, t) => e.act === 'swoop' ? 'd0' : 'y' + say(2, t * (e.act === 'aim' ? 7 : 4) + e.id * .3), marti: (e, t) => e.act === 'swoop' ? 'd0' : 'y' + say(4, t * (e.act === 'aim' ? 3 : 1.2) + e.id * .3),
    bavul: (e, t) => e.act === 'warn' || e.act === 'hop' ? 'k0' : Math.abs(e.vx) > 130 ? 'k' + say(2, t * 5) : 'y' + say(4, e.x / 60), fare: (e, t) => e.act === 'warn' || e.act === 'hop' ? 'k0' : 'y' + say(4, e.x / 50), kedi: e => e.act === 'hop' ? 'j0' : e.act === 'warn' ? 'k0' : 'y' + say(4, e.x / 60),
    kapi: e => e.pasif ? 'y0' : 'k0', parfum: (e, t) => e.t < .3 ? 't0' : 'y' + say(4, t * .8 + e.id * .3), yazici: (e, t) => HAL.parfum(e, t), atm: (e, t) => HAL.parfum(e, t), karpuz: (e, t) => e.act === 'run' ? 'r0' : e.act === 'warn' ? 'k0' : 'y' + say(4, t * .5 + e.id * .3),
    sandalye: (e, t) => e.act === 'run' ? 'k' + say(8, t * 2.6) : e.act === 'warn' ? 'k' + say(2, t * 5) : 'y0', kamera: e => e.act === 'warn' ? 'k0' : 'y0', misir: (e, t) => e.act === 'warn' ? 'k' + say(2, t * (2 + e.t * 5)) : 'y' + say(4, e.x / 56),
    yengec: (e, t) => Math.abs(e.vx) > 95 ? 'k0' : 'y' + say(4, e.x / 44), sezlong: e => e.act === 'warn' ? 'k0' : e.act === 'hop' ? 't0' : 'y0', bulut: e => e.act === 'warn' ? 't0' : 'y0',
  };
  HAL.fatura = HAL.gazete;
  // ayakları havada olanlar: çizimin gövdenin ortasına denk gelmesi için
  const YUK = { gazete: -12, fatura: -12, guvercin: 20, marti: 16, bulut: 14, kamera: -4 }, KOY = { fare: [18, -62], kedi: [16, -92], kaykay: [6, -60], para: [0, -80], zimba: [30, -62], sandalye: [-4, -138], yengec: [0, -84], atm: [0, -156], yazici: [0, -128] };
  M.sehirCan = (c, e) => {
    const t = A.time, sr = e.st !== 'act', z = M.zone(e.x), f = sr ? 's0' : (HAL[e.type] || (() => 'y0'))(e, t);
    if (e.type === 'kamera' && !sr) { const p = G.sim && G.sim.p, a = e.act === 'warn' ? '#ff5a4a' : '#ffe08a', X = p ? cl(p.x - e.x, -260, 260) : 0; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = e.act === 'warn' ? .3 : .13; c.fillStyle = a; c.beginPath(); c.moveTo(e.x - 6, e.y - 14); c.lineTo(e.x + 6, e.y - 14); c.lineTo(e.x + X + 70, e.y + 420); c.lineTo(e.x + X - 70, e.y + 420); c.fill(); c.restore(); }
    if (e.type === 'para') A.glow(c, e.x, e.y - 40, 60, '#ffd050', .3);
    c.save(); c.translate(e.x, e.y + 2 + (sr ? 0 : YUK[e.type] || 0)); if (e.st === 'fly') { c.translate(0, -e.h / 2); c.rotate(e.spin * .8); c.translate(0, e.h / 2); } else if (e.sl) c.rotate(don(e.sl));
    if (e.st === 'stun') { if (e.stun < 1) c.translate(Math.sin(t * 46) * 2, 0); const s = e.sqv || 0; c.scale(1 + s * .16, 1 - s * .3); } else if (e.act === 'warn' || e.act === 'aim' || e.sars > 0) c.translate(Math.sin(t * 50) * 1.8, 0);
    if (e.type === 'misir' && (e.act === 'warn' || e.fit)) A.glow(c, 0, -90, 40 + 60 * Math.min(1, e.fit || e.t), '#ffb03a', .8); if (e.type === 'kapi' && !e.pasif) A.glow(c, 0, -90, 120, '#ff4a3a', .45);
    if (e.type === 'karpuz' && f === 'r0') { c.translate(0, -44); c.rotate(don(e.rol || 0)); c.translate(0, 44); }
    c.scale(e.face || 1, 1); kare(c, 7, e.type + '-' + f); if (e.kas) { const q = KOY[e.type] || [0, -e.h - 8]; c.save(); c.translate(q[0], q[1] + 10); kare(c, 7, 'koni'); c.restore(); } c.restore();
    if (e.kiz && !sr && Math.floor(t * 3 + e.id) % 3 === 0) A.puff(c, e.x + (e.face || 1) * 20, e.y - e.h - 12, 9, '#ff8a6a', .4); if (e.st === 'stun') M.yildiz(c, e.x, e.y - e.h - 22, 30);
  };
  // ───────── dövüşler ─────────
  M.sehirBoss = (c, b, ek) => {
    const t = A.time, y = b.type, k = DEV()[y], sr = b.open > 0 || !!b.dead, s = b.st; let f = sr ? 'sersem0' : 'dur' + say(4, t * .9);
    if (!sr) { if (y === 'kaz' && s === 'daze') f = 'sersem0'; else if ((s === 'run' || s === 'kos') && k['dev-kos0']) f = 'kos' + say(6, t * 2.4); else if (/^(warn|intro|angry|hop|el)$/.test(s) && !(s === 'hop' && b.y > b.floor - 6)) f = s === 'el' && b.t % 1 < .4 ? 'saldir0' : 'hazir0'; else if (/^(run|fren|throw|tukur|pasta|lazer|mesaj|evrak|dalga)$/.test(s) && (b.t % .5 < .28 || y === 'tren')) f = 'saldir0'; else if (s === 'grafik' || s === 'cal') f = b.t % .8 < .4 ? 'hazir0' : 'saldir0'; }
    if (y === 'tren' && !b.dead) { const X = b.x + (b.face || 1) * 150; A.glow(c, X, b.y - 60, 170, '#ffe08a', .5); }
    c.save(); c.translate(b.x, b.y + 2); if (y === 'mudur' && !sr) c.translate(0, 26); if (b.dead && y !== 'kaz') { c.translate(Math.sin(t * 50) * 3, 0); if (b.dead > 1.6 && Math.floor(t * 20) & 1) c.globalAlpha = 0; } else if (s === 'warn' || s === 'cal') c.translate(Math.sin(t * 50) * 2, 0);
    if (b.flash < .2) { const q = 1 - b.flash / .2; c.scale(1 + q * .08, 1 - q * .12); } c.scale(-(b.face || 1), 1); if (y === 'kaz' && b.dead) f = 'dur' + say(4, t * 2); kare(c, y, 'dev-' + f); if (b.flash < .1 && c.globalAlpha) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .7; kare(c, y, 'dev-' + f); } c.restore();
    if (sr && y !== 'kaz' || y === 'kaz' && s === 'daze' && !b.dead) M.yildiz(c, b.x, b.y - b.h - (y === 'mudur' ? 90 : 50), 60);
    if (y === 'telefon' && !b.dead && b.open > 0) A.puff(c, b.x, b.y - 100, 60, '#20242c', .35);
  };
  // yerden çıkan çubuk, tepeden inen el; önce yerde uyarı
  M.tuzak = (c, q) => {
    const t = A.time, k = q.t - q.uy; if (k < 0) { const a = .35 + .65 * Math.abs(Math.sin(q.t * 16)), w = q.w; if (q.kind === 'el') { const h = c.createLinearGradient(0, q.y - 300, 0, q.y); h.addColorStop(0, '#ff4a3a00'); h.addColorStop(1, '#ff4a3a'); c.globalAlpha = .1 + a * .22; c.fillStyle = h; c.fillRect(iz(q.x - w), iz(q.y - 300), w * 2, 300); } c.globalAlpha = a; c.fillStyle = '#ff4a3a'; c.fillRect(iz(q.x - w), iz(q.y - 9), w * 2, 12); c.fillStyle = '#ffe08a'; c.fillRect(iz(q.x - w), iz(q.y - 9), 9, 12); c.fillRect(iz(q.x + w - 9), iz(q.y - 9), 9, 12); c.globalAlpha = 1; if (q.kind === 'el') { c.save(); c.translate(q.x, q.y - 420 - 30 * Math.sin(q.t * 5)); kare(c, 7, 'a-el'); c.restore(); } return; }
    const cik = k > q.sure ? 1 - (k - q.sure) / .3 : 1, h = Math.min(1, k * 9) * Math.max(0, cik);
    if (q.kind === 'el') { c.save(); c.translate(q.x + (k < .12 ? Math.sin(t * 90) * 3 : 0), q.y + 4 - (1 - cik) * 420 - (1 - Math.min(1, k * 14)) * 420); kare(c, 7, 'a-el'); c.restore(); return; }
    c.save(); c.beginPath(); c.rect(q.x - 90, q.y - q.h * h - 12, 180, q.h * h + 14); c.clip(); c.translate(q.x, q.y + 4 + Math.max(0, 234 - q.h) + q.h * (1 - h) - (234 - q.h > 0 ? 234 - q.h : 0)); const f = G.SEHIR.kare.sehir['a-grafik']; c.scale(1, q.h / 234); kare(c, 7, 'a-grafik'); c.restore();
  };
  // ───────── fırlatılanlar ─────────
  const DUZ = { ok: 1, lazer: 1, kart: 0, bilet: 0 }, OZ = { koku: 1, kagit: 1, kart: 1, damla: 1, bilet: 1, pasta: 1, mesaj: 1, evrak: 1, kil: 1, lazer: 1, bumer: 1, ok: 1 };
  M.sehirAtis = (c, s) => {
    const t = A.time; if (s.kind === 'dalga' && s.ad === 'lazer') { A.glow(c, s.x, s.y - 18, 70, '#ff4a3a', .8); c.save(); c.translate(s.x, s.y - 18); c.scale(s.vx < 0 ? -1 : 1, 1); kare(c, 7, 'a-lazer'); c.restore(); return true; }
    if (s.kind === 'sarkit' && s.ad) { c.save(); c.translate(s.x, s.y); kare(c, 7, s.ad); c.restore(); return true; } if (!OZ[s.kind]) return false;
    if (s.mine) A.glow(c, s.x, s.y, 50, '#ffe6a0', .7); else if (s.kind === 'lazer') A.glow(c, s.x, s.y, 60, '#ff4a3a', .8); else if (s.kind === 'mesaj') A.glow(c, s.x, s.y, 44, '#8af0ff', .5);
    c.save(); c.translate(s.x, s.y); if (DUZ[s.kind]) c.rotate(Math.round(Math.atan2(s.vy, s.vx) / .26) * .26); else if (s.kind === 'mesaj' || s.kind === 'damla' || s.kind === 'koku') c.translate(0, Math.sin(t * 20) * 2); else c.rotate(Math.floor(t * (s.kind === 'bumer' ? 18 : 8)) * .785); kare(c, 7, 'a-' + s.kind); c.restore(); return true;
  };
  // gökten düşen eşya: beklerken görünmez, düşerken yerde gölgesi büyür. Tavandakiler hep görünür
  M.dusen = (c, i) => {
    const L = G.sim.L, tv = L.ceil[Math.floor(i.x / T)], y = L.gy(i.x), Y = i.st === 3 ? i.by : i.y; if (!tv && i.st !== 2) { if (i.st === 1) { const k = Math.min(1, i.t / .5); c.globalAlpha = .5 + .4 * Math.sin(i.t * 40); c.fillStyle = '#ff5a3a'; const w = 14 + 26 * k; c.fillRect(iz(i.x - w), iz(y - 4), iz(w * 2), 4); c.globalAlpha = 1; } return; }
    if (!tv) { c.globalAlpha = .4; c.fillStyle = '#1c1010'; c.fillRect(iz(i.x - 40), iz(y - 3), 80, 4); c.globalAlpha = 1; } c.save(); c.translate(i.x + (i.st === 1 ? Math.sin(A.time * 60) * 2.5 : 0), Y - 6 + (tv ? 0 : 84)); if (i.st === 3) c.globalAlpha = cl((i.t - 2) * 1.2); else if (!tv) c.rotate(don(Math.sin(i.t * 5 + i.x) * .5)); kare(c, 7, i.ad); c.restore();
  };
  // ───────── şehir eşyası ─────────
  // tabelaların yazısı oyunun dilinde ve okunaklı: [yazı, tahtanın yarı eni, tahtanın rengi]
  const YS = '#1f5a48', MR = '#5a2440', LC = '#24446c', KV = '#7a3c1c', TABELA = M.TABELA = { durakmetro: ['Metro', 22, YS], durakiskele: ['İskele', 25, LC], durakis: ['İş', 13, MR], durakplaj: ['Plaj', 19, KV], durakmac: ['Maç', 16, MR], durakpazar: ['Pazar', 22, KV], durakpolis: ['Taşpolis 8 km', 46, YS], durakcikis: ['Çıkış', 22, YS], kapim: ['Metro', 38, YS], kapidep: ['Depo', 38, YS], kapiarka: ['Arka kapı', 38, YS], kapioda: ['Arşiv', 38, YS], kapikasa: ['Kasa', 38, YS] };
  const tabela = (c, q, y) => { c.fillStyle = q[2]; c.fillRect(-q[1] * 2 + 8, -y - 13, q[1] * 4 - 16, 25); G.Piksel.tabela(c, G.Dil.s(q[0]), 0, -y + 2, '#fff0c8'); };
  const sokakta = (sim, o) => { const q = (sim.sokak || []).find(q => q.d === o.i); return q && q.k ? 1 : 0; };
  M.dekor = (c, L, sim, x0, x1, one) => { for (const o of L.dekor) { if (o.x < x0 - 600 || o.x > x1 + 600) continue; const y = sim.yaylar && sim.yaylar.find(q => q.d === o.i), e = y && y.t < .6 ? Math.sin(y.t * 26) * Math.exp(-y.t * 6) : 0, ad = o.ad === 'tezgah' ? 'd-tezgah' + (o.i + (o.x0 >> 3)) % 4 : o.ad === 'raf' || o.ad === 'ekran' ? 'd-' + o.ad + (o.x0 >> 2) % 3 : o.ad === 'sems' ? 'd-sems' + (o.x0 >> 2) % 3 : /^(durak|trafik|balonlar)/.test(o.ad) ? o.ad : o.ad === 'kulube' ? 'kulube' : 'd-' + o.ad + (o.ad === 'muzik' ? say(4, A.time * (sokakta(sim, o) ? 1.6 : .5)) : o.ad === 'heykel' ? sokakta(sim, o) & 1 : ''); c.save(); c.translate(o.x, o.y + 4 + (o.ad === 'vapur' ? Math.round(Math.sin(A.time * 1.1)) * 2 : 0)); if (e) c.scale(1 + e * .03, 1 - e * .1); kare(c, 7, ad); if (TABELA[ad]) tabela(c, TABELA[ad], 138); c.restore(); } };
  D.kapiYazi = (c, k, ad) => { if (TABELA[ad]) { c.save(); c.translate(k.x, k.y + 4); tabela(c, TABELA[ad], 152); c.restore(); } };
  // şehirde boşluğun içi: aşağı indikçe kararan çukur, arkadaki kaldırım basılacak yer sanılmasın
  M.cukur = (c, L, a, b) => { const z = M.zone((a + b) * 32); if (z < 7 || z > 21 || z === 20 || z === 14 || z === 21) return; const y0 = Math.max(L.gy(a * T - 20) < 1e4 ? L.gy(a * T - 20) : 0, L.gy(b * T + 20) < 1e4 ? L.gy(b * T + 20) : 0) || (G.H - 4) * T, x = a * T, w = (b - a) * T, y1 = G.H * T + 700; c.fillStyle = z === 12 ? '#0e7e9e' : '#0c0a12'; for (let i = 0; i < 7; i++) { c.globalAlpha = z === 12 ? .42 : .3; c.fillRect(x, y0 + 6 + i * 26, w, y1 - y0 - i * 26); } c.globalAlpha = 1; };
  // yürüyen bant: kayan oklar
  M.bant = (c, L, x0, x1) => { for (const q of L.bantlar) { if (q.x1 < x0 || q.x0 > x1) continue; const w = q.x1 - q.x0, y = q.y, o = A.time * q.v; c.fillStyle = '#1c1420'; c.fillRect(q.x0 - 4, y - 4, w + 8, 22); c.fillStyle = '#3c3848'; c.fillRect(q.x0, y - 2, w, 16); c.fillStyle = '#6c6880'; c.fillRect(q.x0, y - 2, w, 2); c.fillStyle = '#ffd050'; const s = Math.sign(q.v); for (let i = -1; i < w / 48 + 1; i++) { const x = q.x0 + ((i * 48 + o) % w + w) % w; for (let j = 0; j < 4; j++) { const X = x + s * j * 2; if (X > q.x0 && X < q.x1 - 4) { c.fillRect(iz(X), iz(y + j * 2), 4, 2); c.fillRect(iz(X), iz(y + 14 - j * 2), 4, 2); } } } c.fillStyle = '#ffd050'; c.fillRect(q.x0 - 4, y - 4, 6, 6); c.fillRect(q.x1 - 2, y - 4, 6, 6); } };
  // kaldırımda yürüyen insanlar: Zobu'yu görünce şaşırır, yol verir. Onlara vurulmaz
  const ZY = { 7: 1, 9: 1, 10: 1, 11: 1, 12: 1, 13: 1, 15: 1, 16: 1, 20: 1 };
  const YT = { 12: [5, 6, 7], 13: [8, 9, 10] }; // kumsalda mayolular, yağmurda şemsiyeliler
  M.yayalar = (c, L, sim, x0, x1, t) => { const n = Math.ceil(L.ana / 15); for (let i = 1; i < n; i++) { const m = (i * 15 + rnd(i * 3) * 8) * T, z = L.tur(m); if (!ZY[z] || (L.goal && Math.abs(L.goal.x - m) < 500)) continue; const v = 26 + rnd(i) * 22, tur = 420, k = (t * v / tur + rnd(i * 7)) % 2, x = m + (k < 1 ? k : 2 - k) * tur - tur / 2; if (x < x0 - 60 || x > x1 + 60) continue; const g = L.gy(x), g2 = L.gy(m); if (g > 1e4 || Math.abs(g - g2) > 70 || Math.abs(L.gy(x + 30) - g) > 20 || Math.abs(L.gy(x - 30) - g) > 20) continue; const p = sim.p, ya = Math.abs(p.x - x) < 130; c.save(); c.translate(x, g + 3); c.scale(ya ? Math.sign(p.x - x) || 1 : k < 1 ? 1 : -1, 1); kare(c, 7, 'yaya' + (YT[z] ? YT[z][i % 3] : i % 5) + '-' + (ya ? 0 : say(4, x / 60))); c.restore(); if (ya && Math.abs(p.vx) < 60) { c.fillStyle = '#fff6da'; c.fillRect(iz(x - 2), iz(g - 164), 4, 12); c.fillRect(iz(x - 2), iz(g - 148), 4, 4); } } };
  // kayıt lambası: yanınca ışığı döker
  M.lamba = (c, x, y, on, soluk) => { c.save(); c.translate(x, y); if (soluk) c.globalAlpha = .55; kare(c, 7, 'lamba'); if (on) { A.glow(c, 0, -196, 90, '#ffe08a', .9); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .16; c.fillStyle = '#ffe08a'; c.beginPath(); c.moveTo(-14, -190); c.lineTo(14, -190); c.lineTo(92, 0); c.lineTo(-92, 0); c.fill(); } c.restore(); };
  // bölüm sonu: eşya yığını, metro, telefon kulübesi ya da aile
  M.hedef = (c, g, dolu) => { const t = A.time; if (g.tur === 'ip') { // gökten sarkan çekme ipi: örgülü, ucunda taş halka
      const s = g.cek ? Math.min(1, g.cek * 6) * 26 : Math.sin(t * 1.3) * 3, X = iz(g.x + (g.cek ? 0 : Math.sin(t * .9) * 5)), Y = iz(g.y - 118 + s); A.glow(c, g.x, g.y - 90, 150, dolu ? '#ffe08a' : '#c8a0e0', dolu ? .55 : .3); c.fillStyle = '#2a1a22'; c.fillRect(iz(g.x) - 6, Y - 900, 12, 900); for (let y = 0; y < 900; y += 12) { c.fillStyle = y / 12 & 1 ? '#e8c48c' : '#c08c54'; c.fillRect(iz(g.x) - 4, Y - y - 10, 8, 10); }
      for (const [r, q] of [[30, '#2a1a22'], [26, '#a8a0b4'], [25, '#d8d4e0']]) { c.fillStyle = q; for (let a = 0; a < 6.28; a += .16) c.fillRect(iz(X + Math.cos(a) * (r - 7)) - (r === 30 ? 7 : r === 26 ? 5 : 3), iz(Y + 24 + Math.sin(a) * (r - 7)) - (r === 30 ? 7 : r === 26 ? 5 : 5), r === 30 ? 14 : r === 26 ? 10 : 6, r === 30 ? 14 : r === 26 ? 10 : 5); } return; }
    const ad = { esya: 'esya', metro: 'kapim' }[g.tur] || 'zkulube'; A.glow(c, g.x, g.y - 90, 150, dolu ? '#ffe08a' : '#8aa0c0', dolu ? .5 : .25); c.save(); c.translate(g.x, g.y + 4); if (dolu && g.tur !== 'esya') c.translate(Math.sin(t * 40) * (t % 2 < .5 ? 1.5 : 0), 0); kare(c, 7, ad); if (TABELA[ad]) tabela(c, TABELA[ad], 152); c.restore(); if (dolu && g.tur !== 'esya') for (let i = 0; i < 2; i++) { const k = (t * 1.2 + i / 2) % 1; c.globalAlpha = 1 - k; c.strokeStyle = '#ffe08a'; c.lineWidth = 4; c.beginPath(); c.arc(g.x, g.y - 200, 14 + k * 40, -2.4, -.74); c.stroke(); c.globalAlpha = 1; }
    if (dolu && !(G.sim && G.sim.done)) { const y = iz(g.y - 292 + Math.abs(Math.sin(t * 4)) * 18), x = iz(g.x); for (const [q, r] of [['#2a1a22', 4], ['#ffd84a', 0]]) { c.fillStyle = q; c.fillRect(x - 6 - r, y - r, 12 + r * 2, 18 + r); for (let i = 0; i < 4; i++) c.fillRect(x - 18 + i * 4 - r, y + 18 + i * 5 - (i ? 0 : r), 36 - i * 8 + r * 2, 5 + r); } } }; // ok: kırılabilir kulübeler çıkışla karışmasın
  // süzülürken açılan şemsiye
  M.semsiye = (c, p) => { if (p.sems > 0 && !p.ground && !p.dead && p.vy > 150) { c.save(); c.translate(p.x + p.face * 10, p.y - 96); kare(c, 7, 'sems'); c.restore(); } };
  // ───────── maç ─────────
  M.mac = (c, sim, on) => {
    const m = sim.mac, b = sim.boss, y = b.floor, t = A.time;
    if (!on) for (const s of [-1, 1]) { const kx = s < 0 ? 2 * T + 96 : 26 * T - 96, x = Math.min(kx, kx + s * 96), H = 190; c.fillStyle = 'rgba(235,240,250,.35)'; for (let i = 0; i <= 6; i++) { c.fillRect(iz(x + i * 16), iz(y - H), 2, H); c.fillRect(iz(x), iz(y - H + i * 32), 96, 2); } c.fillStyle = '#2a2030'; c.fillRect(iz(kx - 7), iz(y - H - 7), 14, H + 9); c.fillRect(iz(x - 4), iz(y - H - 7), 104, 14); c.fillStyle = '#fffaf0'; c.fillRect(iz(kx - 4), iz(y - H - 4), 8, H + 4); c.fillRect(iz(x), iz(y - H - 4), 96, 8); }
    if (!on) return;
    // Hamsi kenarda; devre arasında silkelenip Fırtına olur
    const e = m.es, a = m.ara, F = m.yari === 2 && (!a || a > 2), f = F ? (e.act === 'vur' && e.t < .3 ? 'dev-saldir0' : e.vy < -10 || e.y < y - 8 ? 'dev-hazir0' : Math.abs(e.vx) > 40 ? 'dev-kos' + say(6, t * 2.4) : 'dev-dur' + say(4, t)) : a && a > .6 ? 'hamsi-hazir0' : 'hamsi-dur' + say(4, t * 1.4);
    if (a && a > .6 && a < 2.6) for (let i = 0; i < 9; i++) { const k = (t * 2 + i / 9) % 1; A.glow(c, e.x + Math.cos(i * 2.4 + t * 6) * 110 * k, e.y - 90 + Math.sin(i * 2.4 + t * 6) * 90 * k, 26 * (1 - k) + 6, i & 1 ? '#8a1c3c' : '#4aa0e8', 1 - k); }
    c.save(); c.translate(F ? e.x : a ? e.x : 3.9 * T, (F ? e.y : y) + 2); if (a && a > .6 && a < 2) c.translate(Math.sin(t * 70) * 6, 0); c.scale(F || a ? -(e.face || 1) : -1, 1); kare(c, 'firtina', f); c.restore();
    if (b.dead) return; const q = m.top; c.fillStyle = 'rgba(10,16,10,.4)'; const w = 26 - Math.min(16, (y - q.y) / 40); c.fillRect(iz(q.x - w), iz(y - 2), iz(w * 2), 4); c.save(); c.translate(q.x, q.y); c.rotate(Math.round(q.don / .4) * .4); c.scale(1.5, 1.5); kare(c, 7, 'a-top'); c.restore(); if (q.y < 0) { c.fillStyle = '#ffe08a'; c.fillRect(iz(q.x - 8), 8, 16, 6); }
  };
  // ───────── hava ─────────
  M.sehirHava = (c, o, z) => {
    const t = o.t, V = o.VW, H = o.VH; const yer = (i, vx, vy, s) => [((rnd(i * 3) * 3000 + t * vx * s - o.cam.x * .7 * s) % V + V) % V, ((rnd(i * 7) * 3000 + t * vy * s - o.cam.y * .5 * s) % H + H) % H];
    if (z === 13) { c.fillStyle = '#c8d8ec'; for (let i = 0; i < 90; i++) { const s = .6 + rnd(i) * .6, [x, y] = yer(i, -90, 900, s); c.globalAlpha = .22 + .3 * (s - .6); c.fillRect(iz(x), iz(y), 2, 14 + 14 * s); } c.globalAlpha = 1; return; }
    const R = { 7: ['#fff0c8', 14, 10, 6, 6], 8: ['#ffe08a', 12, 4, 4, 7], 9: ['#ffffff', 16, 4, 8, 6], 10: ['#ff8ad0', 22, 6, -8, 9], 11: ['#e8f4ff', 12, 4, 6, 6], 12: ['#fff8d8', 20, 16, 5, 7], 14: ['#fff4c0', 34, 8, 26, 8], 15: ['#ffe8b8', 16, 8, 6, 6], 16: ['#ffd050', 24, 3, 14, 7], 17: ['#ffffff', 12, 3, 6, 7], 18: ['#b8c0ff', 12, 3, 4, 7], 19: ['#ffd890', 22, 5, -10, 8], 20: ['#ffe0b0', 20, 14, -4, 8], 21: ['#ffffff', 30, 12, -5, 7], 22: ['#9cf0dc', 26, 5, -5, 9], 23: ['#8cffd0', 20, 3, 3, 6], 24: ['#eef0ff', 26, 4, 2, 5], 25: ['#ffd8a8', 30, 34, 7, 6], 26: ['#ffc0e0', 18, 8, 5, 7], 27: ['#ffffff', 34, 40, -6, 8], 28: ['#fff0c8', 34, -26, 4, 6], 29: ['#b8ffd8', 14, 3, 3, 7], 30: ['#e8fcff', 30, 5, 16, 6], 31: ['#ffe08a', 20, 4, -6, 7], 32: ['#ffffff', 40, -60, 2, 5], 33: ['#ffd8a0', 26, 18, 6, 7] }[z] || ['#fff0c8', 12, 8, 6, 6];
    for (let i = 0; i < R[1]; i++) { const s = .4 + rnd(i) * .6, [x, y] = yer(i, R[2], R[3], s), k = z === 10 ? ['#ff8ad0', '#8af0ff', '#ffe08a'][i % 3] : z === 14 ? ['#4aa0e8', '#8a1c3c', '#fff4c0'][i % 3] : R[0]; A.glow(c, x, y, R[4] * s, k, .25 + .3 * Math.sin(t * 1.2 + i)); } c.globalAlpha = 1;
  };
})(globalThis.GB = globalThis.GB || {});
