// GÜMBÜR — piksel ekranı: sahne küçük bir tuvale çizilir, her kare ortak palete indirilir, ekrana tam katıyla büyütülür. 1 karo = 32 piksel.
(function (G) {
  const U = 2, M = G.Piksel = { U, w: 0, h: 0, c: null }; let bak = null; // bak: 15 bit renkten palet rengine tablo
  M.boyut = (w, h) => { const v = document.createElement('canvas'); v.width = w; v.height = h; M.c = v.getContext('2d', { alpha: false, willReadFrequently: true }); M.c.imageSmoothingEnabled = false; M.w = w; M.h = h; };
  // palet: 0xRRGGBB dizisi. Yeşile göre sıralanır, böylece her renk için yalnız yakınlara bakılır
  M.palet = P => {
    P = [...new Set(P)].sort((a, b) => (a >> 8 & 255) - (b >> 8 & 255)); const n = P.length, R = Int32Array.from(P, p => p >> 16), Y = Int32Array.from(P, p => p >> 8 & 255), B = Int32Array.from(P, p => p & 255); bak = new Uint32Array(32768);
    for (let gi = 0; gi < 32; gi++) { const g = gi * 8 + 4; let m = 0; while (m < n && Y[m] < g) m++;
      for (let ri = 0; ri < 32; ri++) for (let bi = 0; bi < 32; bi++) { const r = ri * 8 + 4, b = bi * 8 + 4, wr = 2 + r / 255, wb = 3 - r / 255; let e = 1e9, k = 0, a = m - 1, z = m; const bk = i => { const x = R[i] - r, y = Y[i] - g, q = B[i] - b, d = x * x * wr + 4 * y * y + q * q * wb; if (d < e) { e = d; k = i; } };
        for (;;) { const da = a >= 0 ? (Y[a] - g) ** 2 * 4 : 1e9, dz = z < n ? (Y[z] - g) ** 2 * 4 : 1e9; if (da >= e && dz >= e) break; if (da < dz) bk(a--); else if (z < n) bk(z++); else break; }
        bak[ri << 10 | gi << 5 | bi] = 0xff000000 | B[k] << 16 | Y[k] << 8 | R[k]; } }
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => Math.round((v - 7.5) * .3));
  // cx, cy: kameranın piksel yeri; tarama deseni dünyayla birlikte kayar, titremez
  M.bas = (c, cx, cy) => {
    if (!bak) return; const { w, h } = M, I = M.c.getImageData(0, 0, w, h), a = new Uint32Array(I.data.buffer);
    for (let y = 0, i = 0; y < h; y++) { const s = (y + cy & 3) << 2; for (let x = 0; x < w; x++, i++) { const v = a[i], d = BAY[s | x + cx & 3]; let r = (v & 255) + d, g = (v >> 8 & 255) + d, b = (v >> 16 & 255) + d; r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b; a[i] = bak[r >> 3 << 10 | g >> 3 << 5 | b >> 3]; } }
    c.putImageData(I, 0, 0);
  };

  // ── 5x7 yazı ── her harf 7 satır, satır başına 5 bit (32 tabanında bir hane)
  const F = {}; "$ 4fke5u4|A ehhvhhh|B uhhuhhu|C ehggghe|D uhhhhhu|E vgguggv|F vgguggg|G ehggjhf|H hhhvhhh|I e44444e|J 71111he|K hikokih|L ggggggv|M hrllhhh|N hhpljhh|O ehhhhhe|P uhhuggg|Q ehhhlid|R uhhukih|S fgge11u|T v444444|U hhhhhhe|V hhhhha4|W hhhllla|X hha4ahh|Y hhha444|Z v1248gv|0 ehjlphe|1 4c4444e|2 eh1248v|3 v2421he|4 26aiv22|5 vgu11he|6 68guhhe|7 v124888|8 ehhehhe|9 ehhf12c|. 00000cc|, 0000c48|! 4444404|? eh12404|/ 01248g0|% op248j3|- 000v000|: 0cc0cc0|+ 044v440|' 4400000|\" aa00000|( 2488842|) 8422248|= 00v0v00|< 1248421|> g84248g|^ 4ehv444|_ 444vhe4".split('|').forEach(q => { F[q[0]] = [...q.slice(2)].map(v => parseInt(v, 32)); });
  const EK = { 'Ç': ['C', 0, 4], 'Ş': ['S', 0, 4], 'Ğ': ['G', 14, 0], 'Ü': ['U', 10, 0], 'Ö': ['O', 10, 0], 'İ': ['I', 4, 0] }; for (const k in EK) F[k] = F[EK[k][0]];
  M.en = s => s.length * 6 - 1;
  const onb = {}; // yazının hazır hali: koyu kenarlı
  function levha(s, col, b) {
    const k = b + col + s; if (onb[k]) return onb[k]; const w = M.en(s) + 2, v = document.createElement('canvas'); v.width = w * b; v.height = 13 * b; const c = v.getContext('2d'), N = [];
    [...s].forEach((h, i) => { const f = F[h]; if (!f) return; f.forEach((r, y) => { for (let x = 0; x < 5; x++) if (r >> 4 - x & 1) N.push([1 + i * 6 + x, 3 + y]); }); const e = EK[h]; if (e) for (let x = 0; x < 5; x++) { if (e[1] >> 4 - x & 1) N.push([1 + i * 6 + x, 1]); if (e[2] >> 4 - x & 1) N.push([1 + i * 6 + x, 10]); } });
    c.fillStyle = '#0a080f'; for (const [x, y] of N) c.fillRect((x - 1) * b, (y - 1) * b, 3 * b, 3 * b); c.fillStyle = col; for (const [x, y] of N) c.fillRect(x * b, y * b, b, b); return onb[k] = v;
  }
  const buyuk = s => G.Dil.buyuk(s).replace(/[ÂÎÛ]/g, q => 'AIU'['ÂÎÛ'.indexOf(q)]);
  // piksel koordinatında yazar; hiza: 0 sol, .5 orta, 1 sağ
  M.yaz = (c, s, x, y, col = '#fff6dc', b = 1, hiza = 0) => { const v = levha(buyuk(s), col, b); c.drawImage(v, Math.round(x - v.width * hiza), Math.round(y)); return v.width; };
  // dünya koordinatında, o anki dönüşümle
  // tabela yazısı: dünyaya çivilidir, ekran kenarında kaymaz
  M.tabela = (c, s, x, y, col) => { const m = c.getTransform(), X = m.a * x + m.e, w = M.en(s) / 2 + 2; if (X < -w || X > M.w + w) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); M.yaz(c, s, X, m.d * y + m.f - 8, col, 1, .5); c.restore(); };
  M.dunya = (c, s, x, y, col, b) => { const m = c.getTransform(); if (b > 1 && M.en(s) * b > M.w - 6) b = 1; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); M.yaz(c, s, Math.max(M.en(s) * b / 2 + 2, Math.min(M.w - M.en(s) * b / 2 - 2, m.a * x + m.e)), m.d * y + m.f - 8 * b, col, b, .5); c.restore(); };
  M.sar = (s, n) => { const R = ['']; for (const k of s.split(' ')) { const e = R[R.length - 1]; if (e && (e + ' ' + k).length > n) R.push(k); else R[R.length - 1] = e ? e + ' ' + k : k; } return R; };
  M.harf = () => F; M.ek = EK;
  // ahşap levha: göstergeler bunun üstünde durur. Oyunun kendi tahtasıyla aynı renkler
  function tahta(c, x, y, w, h) {
    const R = (k, X, Y, W, Q) => { c.fillStyle = k; c.fillRect(X, Y, W, Q); }; c.globalAlpha = .35; R('#0a080f', x + 2, y + 3, w, h); c.globalAlpha = 1; R('#2a140e', x + 1, y, w - 2, h); R('#2a140e', x, y + 1, w, h - 2); R('#7c4a28', x + 1, y + 1, w - 2, h - 2); R('#a86c3c', x + 2, y + 1, w - 4, 1); R('#a86c3c', x + 1, y + 2, 1, h - 5); R('#54301a', x + 2, y + h - 3, w - 4, 2); R('#54301a', x + w - 2, y + 3, 1, h - 5);
    for (let k = 11; k < h - 5; k += 11) { R('#5e361c', x + 2, y + k, w - 4, 1); R('#92592f', x + 2, y + k + 1, w - 4, 1); } for (let i = 0; i < w / 17; i++) { const X = x + 6 + (i * 37 + w) % (w - 18), Y = y + 5 + (i * 13) % (h - 9); R('#6a3e20', X, Y, 7, 1); }
    for (const X of [x + 3, x + w - 5]) for (const Y of [y + 3, y + h - 6]) { R('#2a140e', X, Y, 2, 2); R('#e8c890', X, Y, 1, 1); }
  }
  const cubuk = (c, x, y, w, k, a, b) => { c.fillStyle = '#2a140e'; c.fillRect(x, y, w, 6); c.fillStyle = '#3a2218'; c.fillRect(x + 1, y + 1, w - 2, 4); const n = Math.round((w - 2) * Math.max(0, Math.min(1, k))); c.fillStyle = a; c.fillRect(x + 1, y + 1, n, 4); c.fillStyle = b; c.fillRect(x + 1, y + 1, n, 1); };
  M.tahta = tahta; const say = n => String(n).replace(/\B(?=(\d{3})+$)/g, G.Dil.k === 'en' ? ',' : '.'); let gPuan = 0, zip = {}; // gPuan: sayaç gibi dönen puan
  // o: { can, enCok, hak, puan, kat, katT, yem, kota, gun, guc: [[ad, oran, renk]], dev: [ad, can, enÇok], ipucu, ipY, sol, sag, ust, t, kare(ad, x, y, soluk) }
  M.pano = (c, o) => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const L = o.sol, Y = o.ust, zp = (k, v) => { const z = zip[k] || (zip[k] = { v, t: -9 }); if (z.v !== v) { z.v = v; z.t = o.t; } const d = o.t - z.t; return d >= 0 && d < .3 ? -Math.round(Math.sin(d / .3 * Math.PI) * 3) : 0; };
    if (o.puan < gPuan || o.puan - gPuan > 60000) gPuan = o.puan; gPuan += Math.ceil((o.puan - gPuan) * .16);
    // sol levha: Zobu kaç canı kaldı, kalpler, erzak
    const W = 126, H = o.yem == null ? 28 : 53; tahta(c, L, Y, W, H); o.kare('g-yuz', L + 15, Y + 25 + zp('hak', o.hak)); M.yaz(c, 'x' + o.hak, L + 28, Y + 9, '#fff6dc'); if (o.bek > 0) M.yaz(c, G.Dil.s('{0} sn', Math.ceil(o.bek)), L + 56, Y + 8, '#ffe6b0'); else for (let i = 0; i < o.enCok; i++) o.kare('g-kalp' + (i < o.can ? 1 : 0), L + 58 + i * 17, Y + 21 + (i === o.can || i === o.can - 1 ? zp('can', o.can) : 0));
    if (o.yem != null) { const y = Y + 28, tam = o.yem >= o.kota; o.kare('g-canta', L + 15, y + 23 + zp('yem', o.yem)); M.yaz(c, tam ? o.gun < 0 ? G.Dil.s('Yol {0}/{1}', o.yem, o.yem) : G.Dil.s(o.etiket ? 'Çanta tamam' : 'Yemek tamam') : G.Dil.s(o.etiket || 'Yemek {0}/{1}', o.yem, o.kota), L + 30, y - 1, tam ? '#ffd070' : '#fff6dc'); cubuk(c, L + 30, y + 13, W - 38, o.yem / o.kota, tam ? '#ffb43c' : '#e8622c', tam ? '#ffeaa0' : '#ffb07a'); }
    let px = L + W + 2; if (o.es) { const e = o.es, w = 30 + e.enCok * 17; tahta(c, px, Y, w, 28); o.kare('gonca-yuz', px + 14, Y + 25); if (e.bek > 0) M.yaz(c, G.Dil.s('{0} sn', Math.ceil(e.bek)), px + 30, Y + 8, '#ffd0d8'); else for (let i = 0; i < e.enCok; i++) o.kare('g-kalp' + (i < e.can ? 1 : 0), px + 35 + i * 17, Y + 21 + (i === e.can || i === e.can - 1 ? zp('can2', e.can) : 0)); px += w + 2; } // ikinci oyuncunun kalpleri
    if (o.para != null) { const q = say(o.para), w = M.en(q) + 25; tahta(c, px, Y, w, 19); o.kare('gpara', px + 10, Y + 15 + zp('para', o.para)); M.yaz(c, q, px + 19, Y + 1, '#ffd878'); } // şehirde biriken para
    // sağ levha: puan, çarpan, güneş taşları
    const pt = say(gPuan), pw = Math.max(74, M.en(pt) * 2 + 14), X = o.sag - pw, ph = o.yem == null || o.gun < 0 ? 28 : 44; tahta(c, X, Y, pw, ph); M.yaz(c, pt, o.sag - 6, Y + 1, '#ffd878', 2, 1); if (o.yem != null && o.gun >= 0) for (let i = 0; i < 3; i++) { const k = i < o.gun ? 1 : 0, y = Y + 41 + (i === o.gun - 1 ? zp('gun', o.gun) : 0); if (o.yld) { if (!k) { c.save(); c.globalAlpha *= .28; } o.kare('yildiz0', o.sag - 53 + i * 20, y, .5); if (!k) c.restore(); } else o.kare('g-gunes' + k, o.sag - 53 + i * 20, y); };
    if (o.kat > 1) { const y = Y + ph + (o.kose ? 0 : 3), S = o.sag - (o.kose || 0); M.yaz(c, 'x' + o.kat, S - 4, y, ['', '', '#ffe0a0', '#ffb050', '#ff7a5a'][o.kat], 3, 1); cubuk(c, S - 40, y + 38, 38, o.katT, '#ffb43c', '#ffeaa0'); }
    let sw = 0; if (o.sip) { const [ad, n, k, a, uz] = o.sip, s = n >= k ? G.Dil.s('Tamam!') : uz || n + '/' + k, w = sw = 32 + M.en(s), y = Y + H + 2; c.save(); c.globalAlpha *= a; tahta(c, L, y, w, 19); o.kare(ad, L + 14, y + 16 + zp('sip', n), .5); M.yaz(c, s, L + 25, y + 1, n >= k ? '#9af07a' : '#ffd0d8'); c.restore(); }
    o.guc.forEach(([ad, k, a, b], i) => { const y = Y + H + 4 + (o.sip ? 20 : 0) + i * 19; tahta(c, L, y, 84, 17); M.yaz(c, ad, L + 7, y - 1, '#fff6dc'); if (k > .2 || Math.floor(o.t * 8) & 1) cubuk(c, L + 6, y + 10, 72, k, a, b); });
    if (o.dev) { const w = Math.min(170, M.w * .5 | 0), x = (M.w - w) / 2 | 0, y = M.w < 420 ? Y + H + 6 : Y + 4, k = Math.round((w - 4) * Math.max(0, o.dev[1]) / o.dev[2]); M.yaz(c, o.dev[0], M.w / 2, y - 3, '#ffe6b0', 1, .5); c.fillStyle = '#0a080f'; c.fillRect(x, y + 10, w, 8); c.fillStyle = '#4a3c3c'; c.fillRect(x + 1, y + 11, w - 2, 6); c.fillStyle = '#e04a28'; c.fillRect(x + 2, y + 12, k, 4); c.fillStyle = '#ff7a4a'; c.fillRect(x + 2, y + 12, k, 1); }
    if (o.ipucu) { const S = o.ipS || M.w, R = M.sar(o.ipucu, Math.floor((o.ipS ? S - 24 : S * .82) / 6)), w = Math.max(...R.map(q => M.en(q))) + 14, h = R.length * 11 + 8, x = Math.round(o.ipS ? Math.min((M.w - w) / 2, S - w - 4) : (M.w - w) / 2); if (o.ipS && x < L + W && o.ipY < Y + H + 3) o.ipY = Y + H + 3; if (sw && x < L + sw + 3 && o.ipY < Y + H + 23) o.ipY = Y + H + 23; c.fillStyle = '#0a080f'; c.fillRect(x, o.ipY, w, h); c.fillStyle = '#b9693e'; c.fillRect(x + 1, o.ipY + 1, w - 2, h - 2); c.fillStyle = '#26120e'; c.fillRect(x + 2, o.ipY + 2, w - 4, h - 4); R.forEach((q, i) => M.yaz(c, q, x + w / 2, o.ipY + 2 + i * 11, '#ffe6b0', 1, .5)); }
    c.restore();
  };
})(globalThis.GB = globalThis.GB || {});
