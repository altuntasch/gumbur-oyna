// GÜMBÜR — uzay sezonunun çizimleri: uzaylılar, dövüşler, ışık sütunları, rüzgâr, silahlar, köpük kask, oynanan Gonca ve çalıntı UFO. sehir-tema.js'ten sonra yüklenir.
(function (G) {
  const T = G.T, A = G.Art, M = G.Tema, D = M.A, kare = M.kare, say = M.say, don = M.don, rnd = A.rnd, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, iz = v => Math.round(v / 2) * 2, U = 32;
  const uz = () => G.sim && G.sim.uz, KU = G.UZAY.kare;
  // ───────── eldeki silah ─────────
  M.eldeki = p => p.isin > 0 ? 'isin' : p.kopukt > 0 ? 'kopuk' : p.tokmak > 0 ? 'tokmak' : p.cekim > 0 ? 'cekim' : p.el > 0 ? 'el' : p.gazoz > 0 ? 'gazoz' : '';
  M.elde = (c, p, a) => { const k = M.eldeki(p), vur = a < .3; if (k === 'tokmak') { c.rotate(vur ? -.5 + Math.min(1, a / .14) * 1.9 : .25); c.scale(1.25, 1.25); } else c.rotate(vur ? -.18 * Math.max(0, 1 - a / .16) : .12); kare(c, U, 'el-' + k); if (k === 'cekim') for (let i = 0; i < 2; i++) { const q = (A.time * 1.4 + i / 2) % 1; c.globalAlpha = 1 - q; c.fillStyle = '#ff9ab0'; c.fillRect(iz(46 + (1 - q) * 60), -12, 3, 24); c.globalAlpha = 1; } c.restore(); };
  // ───────── oynanan Gonca ─────────
  const gon = (c, p, o) => {
    const t = A.time, a = p.atk, h = Math.abs(p.vx); let n; if (p.dead || p.ctl > 0 && p.inv > .5) n = 'ucb'; else if (o.win) n = 'sel' + say(4, t * 1.6); else if (a < .28 && p.ground) n = a < .07 ? 'ata' : 'atb'; else if (a < .28) n = 'atb'; else if (!p.ground) n = p.asili ? 'as_' : p.vy < -240 ? 'cik' : say(2, t * 3) ? 'uca' : 'ucb'; else n = h > 45 ? 'kos' + say(4, p.run / 118) : 'bek' + say(4, t * .7);
    c.save(); c.translate(p.x, p.y + 2); c.scale(p.face * (o.sx || 1), o.sy || 1); if (p.slam > .13) c.rotate(.3); M.gonca(c, n, undefined);
    if (a >= .28 || p.isin > 0 || p.kopukt > 0 || p.tokmak > 0) { const k = M.eldeki(p); if (k) { c.save(); c.translate(26, -44); M.elde(c, p, a); } else if (!(G.sim.shots || []).some(s => s.kind === 'tava' && !s.es === !p.es)) { c.save(); c.translate(h > 45 ? 14 : 12, h > 45 ? -32 : -30); c.rotate(p.ground ? .22 + (h > 45 ? Math.sin(p.run / 19) * .12 : 0) : -.25); c.scale(.72, .72); kare(c, U, 'el-tava'); c.restore(); } }
    c.restore();
  };
  // ───────── köpük kask ─────────
  M.kask = (c, x, y, s = 1, i = 0) => { const t = A.time, k = 1 + Math.sin(t * 3.1 + i) * .03; c.save(); c.translate(x, y); c.scale(s * k, s * (2 - k)); kare(c, U, 'kaskk'); c.restore(); };
  const hava = x => (G.UZB[M.zone(x)] || { hava: 1 }).hava;
  const ters = (c, p) => { if (p.ters) { c.translate(0, 2 * p.y - p.h); c.scale(1, -1); } }; // tavanda baş aşağı
  const kaskli = (c, p, i) => { if (!hava(p.x) && !p.dead && !(G.sim && G.sim.L.sahne)) M.kask(c, p.x + p.face * 3, p.y - (p.kim ? 74 : 78), 1.05, i); };
  const hero0 = D.hero; D.hero = (c, p, o = {}) => {
    if (p.kim == null || !uz() && !p.kim) return hero0(c, p, o); c.save(); ters(c, p);
    if (p.viz > 0) { c.save(); c.translate(p.x, p.y + 46); c.scale(p.face, 1); c.rotate(don(p.vx / 2600)); kare(c, U, 'vizviz-y' + say(4, A.time * 1.8)); c.restore(); }
    if (p.kim) gon(c, p, o); else hero0(c, p, o);
    if (p.kask > 0) kaskli(c, p, 0); if (p.bal > 0) M.kask(c, p.x, p.y - 40, 2.1, 1);
    if (p.gazoz > 0 && G.sim.held && !p.ground) for (let i = 0; i < 6; i++) { const k = (A.time * 3 + i / 6) % 1; A.glow(c, p.x - p.face * 16 + Math.sin(i * 5) * 8 * k, p.y - 26 + k * 60, 16 * (1 - k) + 4, i & 1 ? '#ffd8a0' : '#ff8a4a', 1 - k); }
    if (p.yorunge > 0) { const u = G.sim.uz; c.save(); c.translate(u.yx, u.yy); c.rotate(don(A.time * 4)); kare(c, U, 'el-yorunge'); c.restore(); }
    c.restore();
  };
  // arkadan gelen eş
  M.es = (c, sim) => { const u = sim.uz, e = u && u.es, p = sim.p; if (!e || sim.L.ucus) return; const q = { x: e.x, y: e.y, h: 78, vx: e.vx, vy: e.vy || 0, face: e.face, ground: e.ground || !sim.p.air, run: e.run, atk: e.vur, ters: e.ters, kim: p.kim ? 0 : 1, es: 1, land: 9, ye: 9, tonk: 9, inv: 0, ctl: 0, kask: 1, slam: 0, dead: 0 }; if (p.dead) q.vx = 0; const d = Math.abs(e.x - p.x); c.save(); if (d < 26 && !sim.boss) c.globalAlpha = .35 + d / 40; ters(c, q); if (q.kim) gon(c, q, {}); else hero0(c, q, {}); kaskli(c, q, 2); c.restore(); };

  // ───────── uzaylılar ─────────
  const adim = (e, n, b) => say(n, e.x * (e.face || 1) / b), HAL = {
    camurlu: e => e.act === 'hop' ? 'k1' : e.act === 'warn' ? 'k0' : 'y' + adim(e, 4, 40), civik: (e, t) => e.act === 'hop' ? 'j0' : e.act === 'warn' ? 'h0' : 'y' + say(4, t * 1.3 + e.id * .3), civikk: (e, t) => e.act === 'hop' ? 'j0' : e.act === 'warn' ? 'h0' : 'y' + say(2, t * 1.6 + e.id * .3),
    kurt: (e, t) => e.act === 'hop' ? e.vy < 0 ? 'j0' : 'd0' : e.act === 'rest' ? 'k0' : 'y' + say(2, t * 3), kabuklu: e => e.act === 'dus' ? 'j0' : e.act === 'warn' ? 'k0' : 'y' + adim(e, 4, 26), parlak: e => e.act === 'warn' ? 't0' : 'y' + (e.act === 'rest' ? 0 : adim(e, 4, 34)), kopukcu: (e, t) => e.act === 'warn' ? 't0' : 'y' + say(4, t * .9 + e.id * .3), vizviz: (e, t) => e.act === 'swoop' ? 'd0' : 'y' + say(4, t * (e.act === 'aim' ? 5 : 1.7) + e.id * .3),
  }; for (const k of ['camurlu', 'kabuklu', 'vizviz']) HAL[k + '2'] = HAL[k]; HAL.kurtk = HAL.kurt;
  M.uzayCan = (c, e) => {
    const h = HAL[e.type]; if (!h) return false; const t = A.time, sr = e.st !== 'act', f = sr ? 's0' : h(e, t); if (e.sak) return true;
    c.save(); if (e.st === 'balon') { c.translate(e.x, e.y + 2); c.save(); c.translate(0, -e.h / 2); c.rotate(Math.sin(e.t * 4) * .3); c.translate(0, e.h / 2); c.scale(e.face || 1, 1); kare(c, U, e.type + '-s0'); c.restore(); M.kask(c, 0, -e.h / 2, Math.max(e.hw, e.h / 2) / 27 + .3); c.restore(); return true; }
    c.translate(e.x, e.y + 2); if (e.tav && !sr) { c.translate(0, -e.h - 4); c.scale(1, -1); } if (e.st === 'fly') { c.translate(0, -e.h / 2); c.rotate(e.spin * .8); c.translate(0, e.h / 2); } else if (e.sl && !e.tav) c.rotate(don(e.sl));
    if (e.st === 'stun') { if (e.stun < 1) c.translate(Math.sin(t * 46) * 2, 0); const s = e.sqv || 0; c.scale(1 + s * .16, 1 - s * .3); } else if (e.act === 'warn' || e.act === 'aim' || e.sars > 0) c.translate(Math.sin(t * 50) * 1.8, 0);
    if (e.type === 'parlak' && e.act === 'warn') A.glow(c, e.face * 62, -62, 26 + 30 * Math.min(1, e.t * 2), '#ff9a4a', .7);
    c.scale(e.face || 1, 1); kare(c, U, e.type + '-' + f); c.restore(); if (e.kiz && !sr && Math.floor(t * 3 + e.id) % 3 === 0) A.puff(c, e.x + (e.face || 1) * 20, e.y - e.h - 12, 9, '#ff8a6a', .4); if (e.st === 'stun') M.yildiz(c, e.x, e.y - e.h - 22, 30); return true;
  };
  // ───────── dövüşler ─────────
  M.uzayBoss = (c, b) => {
    const y = b.type, k = KU[y]; if (!k || !k['dev-hazir0']) return false; const t = A.time, sr = b.open > 0 || !!b.dead, s = b.st; let f = sr ? 'sersem0' : 'dur' + say(4, t * .9);
    if (!sr) { if ((s === 'run' || s === 'gez') && k['dev-kos0']) f = 'kos' + say(6, t * 2.2); else if (/^(warn|intro|angry|hop|ag|cek|ters|cik)$/.test(s)) f = 'hazir0'; else if (/^(tukur|dil|tabak|capkin|kay)$/.test(s) && b.t % .5 < .3) f = 'saldir0'; }
    c.save(); if (y === 'aysol') { c.beginPath(); c.rect(b.x - 400, b.floor - 700, 800, 706); c.clip(); }
    c.translate(b.x, b.y + 2); if (b.dead) { c.translate(Math.sin(t * 50) * 3, 0); if (y === 'aysol' && b.dead > 1.6 && Math.floor(t * 20) & 1) c.globalAlpha = 0; } else if (s === 'warn' || s === 'cek') c.translate(Math.sin(t * 50) * 2, 0); if (s === 'kay' || y === 'pehlivan' && sr) c.rotate(don((b.face || 1) * -.34));
    if (b.flash < .2) { const q = 1 - b.flash / .2; c.scale(1 + q * .08, 1 - q * .12); } if (b.cek) c.scale(1 + Math.sin(t * 30) * .012, 1.04); if (b.sakli && !b.dead) c.globalAlpha = b.sakli === 1 ? .1 + .05 * Math.sin(t * 5) : .5;
    c.scale(-(b.face || 1), 1); kare(c, y, 'dev-' + f); if (b.type === 'avci' && (sr || b.flash < 9) && !b.sakli && !b.dead) for (let i = 0; i < 7; i++) { c.fillStyle = ['#ff8ad0', '#ffd84a', '#8cf0ff'][i % 3]; c.fillRect(iz((rnd(i) - .5) * 120), iz(-40 - rnd(i * 3) * 130), 8 + (i & 1) * 6, 8); }
    if (b.flash < .1 && c.globalAlpha) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .7; kare(c, y, 'dev-' + f); } c.restore();
    if (y === 'avci' && b.sakli && !b.dead) for (const d of [-1, 1]) { const X = iz(b.x + b.face * 34 + d * 12), Y = iz(b.y - 168); c.fillStyle = '#ffe08a'; c.fillRect(X - 5, Y - 4, 10, 8); c.fillStyle = '#1c1420'; c.fillRect(X - 1 + b.face * 2, Y - 3, 3, 6); }
    if (b.cek) for (let i = 0; i < 14; i++) { const q = (t * 1.5 + i / 14) % 1, X = b.x - 100 - (1 - q) * 900, Y = b.y - 130 + (rnd(i) - .5) * 330 * (1 - q); c.globalAlpha = .5 * Math.sin(q * 3.14); c.fillStyle = '#fff0dc'; c.fillRect(iz(X), iz(Y), 50 * (1 - q) + 10, 3); c.globalAlpha = 1; }
    if (sr) M.yildiz(c, b.x, b.y - b.h - 34, 60); return true;
  };
  // ───────── sahne: ışık, rüzgâr, krater, fıçı, gök taşı ─────────
  M.TABELA['d-tabcorba'] = ['Çorba yasak!', 50, '#7a2438']; Object.assign(M.TABELA, { 'd-tabburger': ['Tüp burger', 48, '#24446c'], 'd-tabmuze': ['Müze', 48, '#1f5a48'], 'd-tabkral': ['Kral uyuyor', 50, '#5a2440'], 'd-tabufo': ['UFO parkı', 48, '#24446c'] });
  const yaziT = (c, q, y) => { c.fillStyle = q[2]; c.fillRect(-q[1] * 2 + 2, -y - 24, q[1] * 4 - 4, 48); G.Piksel.tabela(c, G.Dil.s(q[0]), 0, -y + 2, '#fff0c8'); };
  const IK = { mkulube: 2, ctezgah: 2, tencereb: 2, kavanozb: 3, kristal: 2 };
  const ESK = { tencereev: 'tencereb' };
  const dek0 = M.dekor; M.dekor = (c, L, sim, x0, x1, one) => {
    if (!L.uzay) return dek0(c, L, sim, x0, x1, one); const t = A.time;
    for (const o of L.dekor) { if (o.x < x0 - 600 || o.x > x1 + 600) continue; const y = sim.yaylar && sim.yaylar.find(q => q.d === o.i), e = y && y.t < .6 ? Math.sin(y.t * 26) * Math.exp(-y.t * 6) : 0, i = (o.x0 >> 2) % (IK[o.ad] || 1), tb = o.ad.startsWith('tab'), ad = tb ? 'd-tabela' : 'd-' + (ESK[o.ad] || o.ad) + (i || ''); c.save(); c.translate(o.x, o.y + 4 + (o.ad === 'bulutz' ? -34 + Math.round(Math.sin(t * 1.2 + o.x)) * 2 : 0)); if (e) c.scale(1 + e * .03, 1 - e * .1); if (o.ad === 'put') { kare(c, U, 'd-put'); c.translate(0, -126); c.scale(1.5, 1.5); kare(c, 0, 'burger'); } else kare(c, U, ad); if (tb) yaziT(c, M.TABELA['d-' + o.ad] || ['?', 40, '#24446c'], 138); if (o.ad === 'bos') yaziK(c); if (o.ad === 'mangal') A.glow(c, 0, -84, 70, '#ff9a4a', .5); c.restore(); }
  };
  const yaziK = c => { G.Piksel.tabela(c, 'ZOBU', 0, -22, '#5a2a1c'); };
  M.uzayArka = (c, sim, x0, x1) => {
    const L = sim.L, t = A.time, g = (x, w) => x > x0 - w && x < x1 + w;
    for (const e of sim.ents) if (e.tur === 'kurt' && g(e.bx, 100) && L.gy(e.bx) < 1e4) { c.save(); c.translate(e.bx, L.gy(e.bx) + 2); kare(c, U, 'd-kraterk'); c.restore(); if (e.act === 'warn') A.puff(c, e.bx, e.by - 10, 40 + e.t * 40, '#e8e0f0', .5); }
    if (sim.boss && sim.boss.krater) for (const x of sim.boss.krater) { c.save(); c.translate(x, sim.boss.floor + 2); kare(c, U, 'kraterb'); c.restore(); }
    if (sim.boss && sim.boss.type === 'zikkim') { c.save(); c.translate(sim.boss.x + 14, sim.boss.floor + 4); kare(c, U, 'd-taht'); c.restore(); }
    for (const a of L.akimlar || []) { if (a.x1 < x0 || a.x0 > x1) continue; const w = a.x1 - a.x0, h = a.y1 - a.y0; for (let i = 0; i < w / 14; i++) { const v = .5 + rnd(i) * .6, k = (t * v + rnd(i * 3)) % 1, X = a.x0 + rnd(i * 7) * w, Y = a.vy < 0 ? a.y1 - k * h : a.y0 + rnd(i * 5) * h; c.globalAlpha = .55 * Math.sin(k * 3.14); c.fillStyle = i % 3 ? '#fff4ec' : '#ffb8c8'; if (a.vy) c.fillRect(iz(X + Math.sin(k * 9 + i) * 8), iz(Y), 4, 26 + 26 * rnd(i)); else c.fillRect(iz(a.x0 + k * w), iz(Y), 46, 3); } c.globalAlpha = 1; }
    for (const q of L.isiklar || []) { if (!g(q.x, 60)) continue; const R = q.yon ? ['#5ab8ff', '#c8ecff'] : ['#ff8ac8', '#ffe0f0'], y1 = Math.min(L.gy(q.x), 1024), h = y1 - q.y0; c.save(); c.globalCompositeOperation = 'lighter'; const gr = c.createLinearGradient(q.x - 46, 0, q.x + 46, 0); gr.addColorStop(0, R[0] + '00'); gr.addColorStop(.5, R[0] + 'aa'); gr.addColorStop(1, R[0] + '00'); c.fillStyle = gr; c.fillRect(q.x - 46, q.y0, 92, h); c.restore(); for (let i = 0; i < 8; i++) { const k = (t * .55 + i / 8) % 1, Y = iz(q.yon ? y1 - k * h : q.y0 + k * h), s = q.yon ? -1 : 1; c.globalAlpha = Math.sin(k * 3.14); c.fillStyle = R[1]; for (let j = 0; j < 4; j++) { c.fillRect(iz(q.x) - 14 + j * 4, Y - s * (12 - j * 4), 4, 4); c.fillRect(iz(q.x) + 10 - j * 4, Y - s * (12 - j * 4), 4, 4); } } c.globalAlpha = 1; for (const [Y, s] of [[y1, 1], [q.y0, -1]]) { c.save(); c.translate(q.x, Y + 2 * s); c.scale(1, s); kare(c, U, 'isinyer'); c.restore(); } }
    for (const y of sim.yaglar || []) { c.save(); c.translate(y.x, y.y + 3); c.globalAlpha = cl(13 - y.t); c.scale(2.05, 1); kare(c, U, 'yag'); c.restore(); }
    for (const q of sim.ficilar || []) if (q.st) { c.save(); c.translate(q.x, q.y - 32); c.scale(1.7, 1.7); kare(c, U, 'a-fici0'); c.restore(); A.glow(c, q.x, q.y - 40, 60, '#ffe08a', .22 + .12 * Math.sin(t * 4)); }
    for (const q of sim.goktas || []) if (q.st === 1 && g(q.x, 120)) { c.save(); c.translate(q.x, q.y); c.rotate(don((q.a || 0) * (q.x0 % 2 < 1 ? 1 : -1))); c.scale(q.r / 32, q.r / 32); kare(c, U, 'goktas' + (q.tip || 0)); c.restore(); }
  };
  // filonun büyük gemisi ve ışını
  M.uzayUst = (c, sim, cam, VW) => {
    const L = sim.L, t = A.time, p = sim.p; if (L.ucus && L.filo && p.x > (L.filo[0] - 6) * T && p.x < (L.filo[1] + 8) * T) { const k = cl((p.x / T - L.filo[0] + 6) / 8) * cl((L.filo[1] + 8 - p.x / T) / 8), q = sim.tuzak.find(q => q.git); c.save(); c.translate(Math.min(cam.x + 70, p.x - 268) - (1 - k) * 420, (sim.fY = (sim.fY || p.y) + ((q ? q.y - 60 : p.y - 40) - (sim.fY || p.y)) * .06) + Math.sin(t * 2) * 10); c.rotate(don(Math.sin(t * 1.3) * .08)); c.scale(.9, .9); kare(c, U, 'ufo'); c.restore(); }
  };
  const tz0 = M.tuzak; M.tuzak = (c, q) => {
    const t = A.time, k = q.t - q.uy; if (q.kind === 'isinb') { const X = q.x - q.w, w = q.w * 2, y = q.y - q.h / 2; if (k < 0) { c.globalAlpha = .35 + .4 * Math.abs(Math.sin(q.t * 14)); c.fillStyle = '#ff6a5a'; for (let x = 0; x < w; x += 44) c.fillRect(iz(X + x - t * 300 % 44), iz(y) - 1, 26, 3); c.globalAlpha = 1; return; } const a = cl(1 - (k - q.sure) / .3); for (const [h, r, b] of [[q.h, '#ff6a5a', .35], [q.h * .6, '#ffb08a', .7], [q.h * .24, '#ffffff', 1]]) { c.globalAlpha = b * a; c.fillStyle = r; c.fillRect(X, iz(y - h / 2), w, iz(h)); } c.globalAlpha = 1; return; }
    if (q.kind === 'dil') { const d = q.dir, y = iz(q.y - 26); if (k < 0) { c.globalAlpha = .3 + .5 * Math.abs(Math.sin(q.t * 16)); c.fillStyle = '#ff4a3a'; c.fillRect(iz(q.x - q.w), iz(q.y - 62), q.w * 2, 4); c.fillRect(iz(q.x - q.w), iz(q.y - 2), q.w * 2, 4); c.globalAlpha = 1; return; } const u = k > q.sure ? 1 - (k - q.sure) / .3 : Math.min(1, k * 12), w = q.w * 2 * Math.max(0, u), x = d > 0 ? q.x0 : q.x0 - w; for (const [h, r] of [[26, '#2a140e'], [20, '#e8607c'], [6, '#ffb0c0']]) { c.fillStyle = r; c.fillRect(iz(x), y - h / 2, iz(w), h); } c.fillStyle = '#2a140e'; c.fillRect(iz(q.x0 + d * w) - 20, y - 20, 40, 40); c.fillStyle = '#e8607c'; c.fillRect(iz(q.x0 + d * w) - 16, y - 16, 32, 32); return; }
    if (q.kind === 'catal' && k >= 0) { const cik = k > q.sure ? 1 - (k - q.sure) / .3 : 1, h = Math.min(1, k * 9) * Math.max(0, cik); c.save(); c.beginPath(); c.rect(q.x - 60, q.y - q.h - 60, 120, q.h + 62); c.clip(); c.translate(q.x, q.y + 6 + 230 * (1 - h)); kare(c, U, 'a-grafik'); c.restore(); return; }
    return tz0(c, q);
  };
  // ───────── atılanlar ─────────
  const DN = { tava: 16, peynir: 7, boya: 6, corba: 0, catalf: 9, kasikf: 9, ag: 5 }, IS = { isin: '#8cffd0', zirt: '#ff9a4a', kopukm: '#c8f4ff', kop: '#c8f4ff', tava: '#ffe08a', peynir: '#ffd84a', ag: '#d8ecf4', boya: '#ff8ad0', corba: '#ffb040', catalf: '#e8eef8', kasikf: '#e8eef8' }, AD = { catalf: 'a-catal', kasikf: 'a-kasikf' };
  const at0 = M.sehirAtis; M.sehirAtis = (c, s) => {
    const r = IS[s.kind]; if (!r) return at0(c, s); const t = A.time, dost = s.zar && !s.mine; A.glow(c, s.x, s.y, dost ? 70 + 10 * Math.sin(t * 12) : s.mine ? 50 : 40, dost ? '#8cffd0' : s.mine && s.kind !== 'tava' && s.kind !== 'kopukm' && s.kind !== 'isin' ? '#ffe6a0' : r, dost ? .9 : .6);
    c.save(); c.translate(s.x, s.y); if (s.kind === 'isin' || s.kind === 'zirt') { c.rotate(Math.atan2(s.vy, s.vx)); c.scale(1.25, 1.25); } else if (DN[s.kind]) c.rotate(Math.floor(t * DN[s.kind]) * .785 * (s.vx < 0 ? -1 : 1)); if (s.kind === 'kop' || s.kind === 'kopukm') { const k = 1 + Math.sin(t * 9 + s.x * .02) * .07; c.scale(k, 2 - k); } if (s.kind === 'kasikf') { c.translate(0, -36); c.scale(1, 1); kare(c, U, 'kasikd'); } else kare(c, U, AD[s.kind] || 'a-' + s.kind); c.restore(); return true;
  };
  // ───────── bölüm sonu ─────────
  const HE = { isinla: ['isinyer'], kapsul: ['magara', 23], bayrak: ['kraterb'], kapi26: ['magara', 23], meydan: ['magara', 33], tava: ['tavab'], muze: ['magara', 23], kovan: ['magara', 30], tahtkapi: ['magara', 31] };
  const he0 = M.hedef; M.hedef = (c, g, dolu) => {
    const q = HE[g.tur]; if (g.tur === 'ates') { A.glow(c, g.x + 200, g.y - 60, 240, '#ff9a3a', .6); return; } if (!q) return he0(c, g, dolu); const t = A.time;
    if (g.tur === 'isinla') { const a = dolu ? .5 : .22; c.save(); c.globalCompositeOperation = 'lighter'; const gr = c.createLinearGradient(0, g.y - 620, 0, g.y); gr.addColorStop(0, '#8cffd000'); gr.addColorStop(1, '#8cffd0'); c.fillStyle = gr; c.globalAlpha = a + .08 * Math.sin(t * 5); c.beginPath(); c.moveTo(g.x - 34, g.y - 620); c.lineTo(g.x + 34, g.y - 620); c.lineTo(g.x + 96, g.y); c.lineTo(g.x - 96, g.y); c.fill(); c.restore(); }
    A.glow(c, g.x, g.y - 80, 150, dolu ? '#ffe08a' : '#8aa0c0', dolu ? .5 : .25); c.save(); c.translate(g.x, g.y + 4); kare(c, q[1] || U, q[0]); c.restore();
    if (dolu && !(G.sim && G.sim.done)) { const y = iz(g.y - 262 + Math.abs(Math.sin(t * 4)) * 18), x = iz(g.x); for (const [k, r] of [['#2a1a22', 4], ['#ffd84a', 0]]) { c.fillStyle = k; c.fillRect(x - 6 - r, y - r, 12 + r * 2, 18 + r); for (let i = 0; i < 4; i++) c.fillRect(x - 18 + i * 4 - r, y + 18 + i * 5 - (i ? 0 : r), 36 - i * 8 + r * 2, 5 + r); } }
  };
  // ───────── çalıntı UFO: tüten baca, cam altında iki kafa, iple bağlı but ─────────
  M.bizimUfo = (c, p, o = {}) => {
    const t = A.time, e = cl((p.vy || 0) / 1400, -.22, .22); c.save(); c.translate(p.x, p.y - 20); c.rotate(don(e));
    for (let i = 0; i < 7; i++) { const k = (t * 1.1 + i / 7) % 1; A.puff(c, 62 - k * (130 + (p.vx || 0) * .3), -96 - k * 40 + Math.sin(i * 4) * 8, 12 + k * 30, i & 1 ? '#e8e0e8' : '#c8bccc', .55 * (1 - k)); }
    const r = Math.sin(t * 2.3) * .16 - (p.vx || 0) * .0005; c.save(); c.translate(-20, 18); c.rotate(r); c.fillStyle = '#c79a5c'; c.fillRect(-2, 0, 4, 52); c.translate(0, 98); kare(c, 0, 'but'); c.restore();
    c.save(); c.translate(-26, -44); kare(c, 'giysi', 'gk-' + (o.win ? 'm' : p.vy > 260 ? 'h' : 'n')); c.restore(); c.save(); c.translate(22, -42); c.scale(1.1, 1.1); kare(c, 0, 'kafa-' + (p.inv > .6 ? 's' : p.ye < .4 ? 'c0' : p.vy > 260 ? 'g' : 'n')); c.restore();
    c.save(); c.translate(0, -34); c.scale(1.35, 1.25); kare(c, U, 'cam'); c.restore(); c.translate(0, 26); kare(c, U, 'bizim'); if (p.atk < .5) { c.strokeStyle = '#ffe08a'; c.lineWidth = 6; for (let i = 0; i < 3; i++) { const k = p.atk * 2 - i * .14; if (k > 0 && k < 1) { c.globalAlpha = 1 - k; c.beginPath(); c.arc(130, -60, 60 + k * 330, -.6, .6); c.stroke(); } } c.globalAlpha = 1; } c.restore();
  };
})(globalThis.GB = globalThis.GB || {});
