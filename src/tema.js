// GÜMBÜR — iki görünüm (piksel, boyalı piksel) ve yedi bölge. Figürler, manzaralar ve toprak dokuları önceden çizilir (konsept/piksel.py);
// zemin burada, bölüm verisinden parça parça kurulur. Tema.A figürleri oyun koordinatında basar.
(function (G) {
  // Taşpolis'in atlasları, paletleri ve zemin renkleri (7-20. bölgeler) ana tabloya eklenir
  if (G.SEHIR) { const V = G.TEMA_VERI, S = G.SEHIR; Object.assign(V.kare, S.kare); for (const k of ['zr', 'su', 'ag', 'ta']) for (const z in S[k]) V[k][z] = S[k][z]; for (const g in S.palet) { V.palet[g].at = S.palet[g].at; for (const z in S.palet[g].k) V.palet[g].k[z] = S.palet[g].k[z]; } }
  if (G.UZAY) { const V = G.TEMA_VERI, S = G.UZAY; Object.assign(V.kare, S.kare); for (const k of ['zr', 'su', 'ag', 'ta']) Object.assign(V[k], S[k]); for (const g in S.palet) { Object.assign(V.palet[g].at, S.palet[g].at); Object.assign(V.palet[g].k, S.palet[g].k); } G.GIYSI.p.push(...S.giy.p); Object.assign(G.GIYSI.o, S.giy.o, S.kare.uzbas); Object.assign(G.GIYSI.gyer, S.gyer); } // uzay sezonu: 22-33. bölgeler
  if (G.ATES) { const V = G.TEMA_VERI, S = G.ATES; Object.assign(V.kare, S.kare); for (const k of ['zr', 'su', 'ag', 'ta']) Object.assign(V[k], S[k]); for (const g in S.palet) { Object.assign(V.palet[g].at, S.palet[g].at); Object.assign(V.palet[g].k, S.palet[g].k); } } // Ateş Sönünce: 34-46. bölgeler. Kendi çizimi olmayan eşya ESB'deki eski bölgeninkini kullanır
  const ESB = { 34: 0, 35: 2, 36: 0, 37: 4, 38: 2, 39: 0, 40: 2, 41: 4, 42: 4, 43: 4, 44: 0, 45: 1, 46: 4 };
  const T = G.T, A = G.Art, V = G.TEMA_VERI, U = 2, TAU = Math.PI * 2, rnd = A.rnd, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const AD = [['boyali', 'Yağlı boya'], ['piksel', 'Piksel']]; let cur = 'boyali', L = null, anahtar = '';
  // bölge renkleri: kenar ışığı, toz, taş kırığı, sıvı damlası. Sıra: kıyı, gün batımı, ay, kar, mağara, buz mağarası, kor
  const RENK = [['#ffe6ae', '#b99c66', ['#8a6a3c', '#b08a52', '#6b6a2c'], '#cdeef0'], ['#ffb468', '#a8623c', ['#8a4526', '#b8673a', '#5e3020'], '#ff8a2e'], ['#a9d2ff', '#5f7f9a', ['#3f6070', '#5b8090', '#2c4a5c'], '#a6d6ff'], ['#ffffff', '#dcecfa', ['#e4f0fa', '#8a9ab0', '#ffffff'], '#d8f4ff'], ['#ffd890', '#8a6c54', ['#6a4c3a', '#8c7662', '#32211c'], '#9cf0dc'], ['#d8f8ff', '#9cc8ec', ['#a0dcf4', '#5880b8', '#f0ffff'], '#c8f0ff'], ['#ff9a4a', '#6a4450', ['#5c4650', '#33242e', '#c0461c'], '#ff8a2e'],
    ['#fff0d0', '#c8b8b0', ['#8a5f4c', '#b4a8b0', '#6c5c60'], '#cdeef0'], ['#ffe08a', '#8a8498', ['#4a4456', '#8a7c8c', '#ffd060'], '#8af0ff'], ['#ffffff', '#e8dcd0', ['#efe4d8', '#b89a90', '#e0a83a'], '#ffffff'], ['#ff9ad0', '#7a70a8', ['#43386a', '#6a6090', '#8af0ff'], '#ff9ad0'], ['#dcecff', '#a8b4c8', ['#4a78a8', '#7c88a4', '#ffffff'], '#c89a6c'], ['#fff4cc', '#f0dca8', ['#f4d898', '#d8a868', '#fff4cc'], '#e8ffff'], ['#dce4f0', '#8c94a4', ['#5a6072', '#7c8494', '#a8b0c4'], '#c8d4e4'],
    ['#e4ffc0', '#a89060', ['#7a5238', '#4ca03c', '#a4dc6a'], '#d8b48c'], ['#ffe4b8', '#c0a890', ['#9c6c50', '#a89aa0', '#b87c48'], '#cdeef0'], ['#ffe08a', '#a89888', ['#5a4a5c', '#f0c050', '#8a90b0'], '#ffe08a'], ['#ffffff', '#f0dcdc', ['#a0605c', '#f0e8e0', '#3c3444'], '#ffffff'], ['#c8d0ff', '#8478a0', ['#443a5c', '#5c4c7c', '#a8683c'], '#c89a6c'], ['#ffd890', '#9c6c80', ['#7c3c58', '#3a3058', '#e8b84a'], '#ff9ad0'], ['#ffe0b8', '#c0a088', ['#b07c50', '#6c5a58', '#e8b880'], '#dceaf4'], ['#fff0f8', '#d8b0d0', ['#f4d8ec', '#dcb4d8', '#ffffff'], '#ffffff'],
    ['#c8d8ff', '#7c8cb0', ['#4a3450', '#5c8c78', '#7868a0'], '#a6d6ff'], ['#ecf4ff', '#a8b4d0', ['#5c6488', '#a8b4d0', '#8cffd0'], '#8cffd0'], ['#eef0ff', '#c8ccec', ['#8488a8', '#c8ccec', '#64688c'], '#9ca0d8'], ['#ffd8a8', '#e8a070', ['#b85838', '#f08c54', '#7c3428'], '#ffd070'], ['#ffc0c8', '#c09ab4', ['#64385c', '#c87c94', '#f0c040'], '#b8ffb0'], ['#ffffff', '#ffe8e0', ['#fbe8e0', '#ecc4c0', '#ffffff'], '#ffffff'], ['#fff0c8', '#e8d0a8', ['#c89c74', '#f4dcac', '#ffffff'], '#c8b8ff'], ['#f0c890', '#a89880', ['#4c4450', '#a87850', '#c8d4e8'], '#d8ffd0'],
    ['#e8fcff', '#a4d8f0', ['#3c74b4', '#a4e4f8', '#ffffff'], '#ffffff'], ['#ffe8a0', '#d8a878', ['#7c2c4c', '#f0c040', '#c8708c'], '#ffd890'], ['#d8ccff', '#a898c8', ['#74648c', '#a898c8', '#ffffff'], '#c8b8ff'], ['#ffd8a0', '#e0a070', ['#c06c40', '#f0a060', '#8c4028'], '#ffe8a0'],
    ['#d8ecff', '#8c8478', ['#6c4c3a', '#4c8a4c', '#8a6450'], '#a8dcf0'], ['#b8ffe0', '#7c6c98', ['#4a3450', '#3c8c6c', '#64486c'], '#8cffd0'], ['#f0ffc0', '#a88c64', ['#7c5638', '#58a848', '#a87c50'], '#c8f0b8'], ['#ffe08a', '#6c5478', ['#4c3a54', '#6c5490', '#3a2a44'], '#8cc8ff'], ['#e8f0c8', '#7c6c54', ['#5c4838', '#6c9c4c', '#44342a'], '#c8dc94'], ['#fff4cc', '#f0dca8', ['#e0b878', '#ffecc0', '#bc9058'], '#e8ffff'], ['#d8fff4', '#e8d098', ['#d0a868', '#ff9ab0', '#f4dca0'], '#b8fff0'], ['#ffd0d4', '#d06c84', ['#a83c5c', '#e07c94', '#7c2444'], '#f0ffa8'], ['#a8c8ff', '#5c5c94', ['#2c2c50', '#4c5488', '#444878'], '#6c8cd8'], ['#ffb070', '#6c5470', ['#3c3050', '#ff8a2c', '#5c4868'], '#ffe08a'], ['#e8f8ff', '#c8e8f8', ['#4c94b8', '#c8ecf8', '#2c648c'], '#e8f8ff'], ['#ffd0a8', '#a8806c', ['#5c4038', '#8ca84c', '#80584c'], '#ffd0c0'], ['#c8b8ff', '#7c6ca0', ['#4c4068', '#7c6ca0', '#68588c'], '#a8c8ff']].map(q => ({ rim: q[0], dust: q[1], chip: q[2], su: q[3] }));
  const paket = {}, M = G.Tema = { list: AD, ad: k => (AD.find(a => a[0] === k) || AD[0])[1], sonraki: k => AD[(AD.findIndex(a => a[0] === k) + 1) % AD.length][0], zone: x => L ? L.tur(x) : 0, renk: x => RENK[M.zone(x)] };
  M.giy = {}; const no = y => (G.GIYIM[M.giy[y]] || [0, 0, 0, 0])[3], tak = y => M.giy[y] && no(y); // üstündekiler: yer → ad
  const ozelMi = () => !!GY.o['s-' + M.sopa + '0'] || !!GY.o['s-' + M.gsopa + '0'] || Object.values(M.giy).some(k => { const q = (G.GIYIM[k] || [])[4]; return q && q[0] === 'set' || G.sehirGiy.includes(k); }); // Destek setlerinin ve şehir kıyafetlerinin çizimleri ayrı dosyada, giyilince iner
  const uzGiyMi = () => no('post') > 15 || no('elbise') > 15 || ['bas', 'sac', 'yuz'].some(y => tak(y) in UB);
  const sehirli = (l, t) => !!l.ilk || !!(G.STAGES[l.idx] || {}).sezon || t.some(z => z > 6); M.sehirli = l => sehirli(l, l.bolgeler.map(q => q[1]));
  const uzMi = M.uzMi = l => !!l.uzay; const UG = G.UZAY ? G.UZAY.giy.o : {}, UB = G.UZAY ? G.UZAY.kare.uzbas : {}; // uzay kıyafetleri ayrı dosyada: uzgiy ve uzbas
  const gerek = l => { const t = [...new Set(l.bolgeler.map(q => q[1]))]; return { t, ad: ['ort', 'sopa', 'giysi', 'cocuk', 'dost', 'a' + no('ayak'), 'p' + no('post'), ...(ozelMi() ? ['ozel'] : []), ...(uzGiyMi() ? ['uzgiy', 'uzbas'] : []), ...(l.sinir ? ['solen', 'gurgur', 'buzdis', 'kozkanat'] : l.kayak ? ['kozkanat'] : l.boss ? [l.boss.type] : l.duraklar && !l.ilk ? ['gurgur', 'buzdis', 'kozkanat'] : []), ...(sehirli(l, t) && l.ents.some(e => e.type === 'balik') ? ['s3'] : []), ...(uzMi(l) && !l.ek ? ['uzay', 'gonca', ...(l.ilk ? ['aysol', 'pehlivan', 'avci', 'zikkim'] : [])] : []), ...(l.ates && !l.ek ? ['ates', 'gonca', ...(l.ilk ? ['islak', 'nine', 'bekci', 'ufuruk'] : [])] : []), ...(sehirli(l, t) && !uzMi(l) && !l.ates && !l.ek ? ['sehir', ...(l.ilk ? ['tren', 'kaz', 'makine', 'sunum', 'telefon', 'mudur'] : l.mac ? ['firtina'] : [])] : []), ...(l.ek || []), ...(G.IKI && !l.sahne ? ['gonca'] : []), ...t.flatMap(z => ['uzak' + z, 'yakin' + z, ...(z === 22 ? ['s2'] : z > 33 ? ['s' + ESB[z]] : z > 6 ? [] : ['s' + z]), 'doku' + z])] }; };
  const ikiAd = () => ['ort', 'sopa', 'giysi', 'gonca', 'a' + no('ayak'), 'p' + no('post'), ...(ozelMi() ? ['ozel'] : []), ...(uzGiyMi() ? ['uzgiy', 'uzbas'] : [])]; M.iki = k => ikiAd().every(n => paket[k] && paket[k][n] && paket[k][n].tam); // iki kişi sayfasındaki figürler
  M.hazir = (k, l) => gerek(l).ad.every(n => paket[k] && paket[k][n] && paket[k][n].tam);
  // bölümün görselleri; ilerleme 0-1 ile bildirilir. İnmeyen görsel bir dahaki istekte yeniden denenir
  M.yukle = (k, l, il) => {
    const p = paket[k] = paket[k] || {}, oz = l === 'destek', ad = Array.isArray(l) ? l : l === 'iki' ? ikiAd() : l === 'yemek' ? ['ort', 'uzay', 'ates'] : l === 'sopalar' ? ['ort', 'sopa', 'ozel', 'giysi', 'gonca'] : l && !oz ? gerek(l).ad : ['ort', 'sopa', 'giysi', ...Object.keys(GY.a).filter(i => oz || i < 6).map(i => 'a' + i), ...Object.keys(GY.p).filter(i => oz || i < 8 || i > 13 && i < 16 || i > 15).map(i => 'p' + i), 'ozel', 'dost', 'uzgiy', 'uzbas']; let n = 0; // bölüm verilmezse bütün dolap, 'destek': setler de
    return Promise.all(ad.map(a => { const v = p[a] || (p[a] = (() => { const im = new Image(), o = { im, tam: false }; o.s = new Promise((ok, no) => { im.onload = () => { const b = () => { o.tam = true; ok(); }; if (self.createImageBitmap) createImageBitmap(im).then(q => { if (p[a] !== o) return q.close(); o.im = q; b(); }, b); else b(); }; /* açılmış resim saklanır: ilk çizimde takılmaz */ im.onerror = () => { delete p[a]; no(new Error(a)); }; }); im.src = `assets/tema/${k}/${a}.webp`; return o; })()); return v.s.then(() => { n++; il && il(n / ad.length); }); }));
  };
  // bellek: verilen bölümlerin dışında kalan resimler bırakılır, gerekirse yeniden iner. Telefonda bütün bölümler birden 160 MB tutuyordu
  M.bosalt = (k, ...l) => {
    const tut = new Set(['ort', 'sopa', 'giysi', 'cocuk', 'dost', ...l.filter(Boolean).flatMap(q => gerek(q).ad)]);
    for (const t in paket) for (const a in paket[t]) { const o = paket[t][a]; if (o.tam && !(t === k && tut.has(a))) { if (o.im.close) o.im.close(); else { o.im.onload = o.im.onerror = null; o.im.src = ''; } delete paket[t][a]; } }
    for (const a in DK) if (!(a.startsWith(k) && tut.has('doku' + a.slice(k.length)))) delete DK[a];
  };
  M.bellek = () => { let n = 0; for (const t in paket) for (const a in paket[t]) { const i = paket[t][a].im; n += i.width * i.height * 4; } return n / 1e6; };
  // çizime başlamadan: bölümü ve görünümü seç, paleti kur
  M.sec = (k, l) => { if (cur === k && L === l) return; cur = k; if (L !== l || parcaK !== k) { parca.clear(); yarim.clear(); parcaK = k; } L = l; const t = gerek(l).t, a = k + t + (sehirli(l, t) ? l.idx : ''); if (a !== anahtar) { anahtar = a; const P = V.palet[k]; G.Piksel.palet([...P.ort, ...(sehirli(l, t) ? gerek(l).ad.flatMap(n => (P.at || {})[n] || []) : []), ...t.flatMap(z => P.k[z])]); } for (const z of t) doku(z); };
  const im = n => paket[cur][n].im;
  // şehirde her bölgenin aynı işi gören kendi eşyası: yay, tavandan düşen, kapı…
  const ATK = V.kare.ates || {}, UZK = V.kare.uzay, SK = V.kare.sehir || {}, ES = { baca: 'mazgal', sarkit: 'tavanl', davul: { 8: 'musluk', 9: 'puf', 11: 'koltuk', 12: 'topd', 14: 'topd', 15: 'puf', 16: 'dkoltuk', _: 'musluk' }, catlak: 'kasa2', magara: { 9: 'kapia', 11: 'kapia', 12: 'kapiarka', 15: 'kapidep', 16: 'kapikasa', _: 'kapim' }, dikili: 'lamba' }; ES.magarai = ES.magara; const esad = (z, ad) => { const q = ES[ad]; return !q ? ad : typeof q === 'string' ? q : q[z] || q._; };
  const bul = (z, ad) => V.kare.ort[ad] ? ['ort', V.kare.ort[ad]] : UZK && UZK[ad] ? ['uzay', UZK[ad]] : ATK[ad] ? ['ates', ATK[ad]] : ['sehir', SK[ad]]; M.bul = bul; M.im = n => im(n);
  // kare: atlas parçasını ayak noktası (0,0) olacak şekilde basar, piksel ızgarasına oturtur
  const GY = G.GIYSI, AY = { giysi: GY.g, solen: G.SOLEN, cocuk: G.COCUK, ozel: GY.o, dost: G.DOST, uzgiy: UG, uzbas: UB }, oz = (z, ad) => (z === 'giysi' || z === 'sopa' || z === 'ozel') && GY.o[ad] ? ad in UG ? 'uzgiy' : ad in UB ? 'uzbas' : 'ozel' : z; GY.a.forEach((k, i) => { AY['a' + i] = k; }); GY.p.forEach((k, i) => { AY['p' + i] = k; });
  function kare(c, z, ad, k = 1) {
    if (UZK && L && L.uzay && z === 7) z = 32; z = oz(z, ad); let y = 'ort', f = V.kare.ort[ad]; if (AY[z]) { y = z; f = AY[z][ad]; } if (!f) { y = isNaN(z) ? z : 's' + z; f = V.kare[y] && V.kare[y][ad]; } if (!f && z > 33) { y = 'ates'; f = ATK[ad + '@' + z] || ATK[ad]; if (!f) { y = 's' + ESB[z]; f = V.kare[y][ad]; } if (!f) { if (M.yok) M.yok.add(z + ' ' + ad); return false; } } if (!f && z > 21) { y = 'uzay'; f = UZK[ad + '@' + z] || UZK[ad]; if (!f && z === 22) { y = 's2'; f = V.kare.s2[ad]; } if (!f && ad === 'magarai') { f = UZK['magara@' + z] || UZK.magara; y = 'uzay'; } if (!f) { if (M.yok) M.yok.add(z + ' ' + ad); return false; } } if (!f && !isNaN(z)) { y = 'sehir'; f = SK[esad(z, ad)]; if (!f && UZK && paket[cur].uzay) { y = 'uzay'; f = UZK[ad]; } } if (!f && ad.startsWith('hamsi-')) { y = 's3'; f = V.kare.s3[ad]; } if (!f) { if (M.yok) M.yok.add(z + ' ' + ad); return false; } const s = k / f[4], I = im(y), m = c.getTransform();
    if (Math.abs(m.b) < 1e-3 && Math.abs(Math.abs(m.a * s) - 1) < .02 && Math.abs(m.d * s - 1) < .02) { const q = Math.sign(m.a); c.save(); c.setTransform(q, 0, 0, 1, Math.round(m.e - q * f[5]), Math.round(m.f - f[6])); c.drawImage(I, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); c.restore(); return true; }
    c.drawImage(I, f[0], f[1], f[2], f[3], -f[5] * s, -f[6] * s, f[2] * s, f[3] * s); return true;
  }
  M.kare = kare;
  // sayfa öğeleri için tek figürü ayrı tuvale verir
  M.simge = (ad, b = 3, pk = 'ort', alt = 0, boy = 0) => { // alt: çizimin alttan kaç pikseli, boy: onun kaç satırı
    pk = oz(pk, ad); if (pk === 'ort' && !V.kare.ort[ad]) pk = UZK && UZK[ad] ? 'uzay' : ATK[ad] ? 'ates' : SK[ad] ? 'sehir' : pk; let f = (AY[pk] || V.kare[pk])[ad]; if (alt) f = [f[0], f[1] + f[3] - alt, f[2], boy || alt]; const v = document.createElement('canvas'); v.width = f[2] * b; v.height = f[3] * b; const c = v.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(im(pk), f[0], f[1], f[2], f[3], 0, 0, v.width, v.height); return v; };
  M.SOPALAR = [...V.sopalar, ...G.SEHIR_SOPA]; M.sopa = 'tokmak'; // Zobu'nun elindeki
  const say = (n, k) => ((Math.floor(k * n) % n) + n) % n, iki = i => (i < 10 ? '0' : '') + i, don = a => Math.round(a / .13) * .13;

  // ───────── arka plan ─────────
  function katman(c, o, z, p, a, sira) { // p: bölgenin neresinde (0-1), a: saydamlık
    const { VW, VH, cam, camMax } = o; c.globalAlpha = a;
    if (!sira) { // uzak manzara: üstünde yedek gök, altında yansıma
      const I = im('uzak' + z), w = I.width, X = Math.round(-p * (w * U - VW) / U) * U, Y = Math.round((VH * .55 - 487 + (camMax - cam.y) * .06) / U) * U, h = I.height * U, alt = Y - 480 + h; c.drawImage(I, X, Y - 480, w * U, h);
      if (alt < VH) { const n = Math.min(260, Math.ceil((VH - alt) / U)); c.save(); c.translate(X, alt); c.scale(1, -1); c.drawImage(I, 0, I.height - n, w, n, 0, -n * U, w * U, n * U); c.restore(); }
      if (Y - 480 > 0) { c.save(); c.translate(X, Y - 480); c.scale(1, -1); c.drawImage(I, 0, 0, w, 200, 0, 0, w * U, 400); c.restore(); }
    } else {
      const I = im('yakin' + z), X = Math.round(-p * (I.width * U - VW) / U) * U, Y = Math.round((VH * .594 - 439 + (camMax - cam.y) * .2) / U) * U;
      if (z < 7 && z !== 4 && z !== 5 && !o.sakin) { const v = z % 2 ? -20 : 17, br = VW + 1500, x = (((VW * (.7 + z * .13) + v * o.t - cam.x * .5) % br) + br) % br - 700; if (x < VW + 500) { c.save(); c.globalAlpha = a * .85; c.translate(x, Y + 585); c.scale(v < 0 ? -1 : 1, 1); kare(c, z, 'uzun' + say(8, o.t * .11)); c.restore(); } }
      c.drawImage(I, X, Y, I.width * U, I.height * U); if (Y + 750 < VH) { const y = Y + 748; c.drawImage(I, 0, I.height - 2, I.width, 1, X, y, I.width * U, VH - y); }
    } c.globalAlpha = 1;
  }
  M.arka = (c, o) => { // o: { VW, VH, cam, camMax, t }
    const { VW, cam } = o, m = (cam.x + VW / 2) / T, od = L.oda_(m * T), B = L.bolgeler.filter(b => b[0] >= od.x0 && b[0] < od.x1); let i = 0; while (i < B.length - 1 && B[i + 1][0] <= m) i++;
    const yer = j => { const a = j ? (B[j][0] - 6) * T - VW / 2 : od.x0 * T, b = B[j + 1] ? (B[j + 1][0] + 6) * T - VW / 2 : od.x1 * T - VW; return b > a ? cl((cam.x - a) / (b - a)) : .4; }, K = [[i, 1]];
    if (B[i + 1] && B[i + 1][0] - m < 4) K.push([i + 1, .5 * (1 - ss(0, 4, B[i + 1][0] - m))]); else if (i && m - B[i][0] < 4) { K[0] = [i - 1, 1]; K.push([i, .5 + .5 * ss(0, 4, m - B[i][0])]); }
    for (const s of [0, 1]) for (const [j, a] of K) katman(c, o, B[j][1], yer(j), a, s);
  };

  // ───────── zemin: 4 karoluk parçalar bölüm verisinden kurulur ─────────
  const PW = 128, PH = 900, YB = -424, parca = new Map(), DK = {}; let parcaK = '';
  const RB = {}, renk = (h, k = 1) => { const q = RB[h] || (RB[h] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), r = Math.round(q[0] * k), g = Math.round(q[1] * k), b = Math.round(q[2] * k); return (0xff000000 | (b > 255 ? 255 : b) << 16 | (g > 255 ? 255 : g) << 8 | (r > 255 ? 255 : r)) >>> 0; }, KO = renk('#2a140e');
  function doku(z) { const a = cur + z; if (DK[a]) return DK[a]; const v = document.createElement('canvas'); v.width = 1024; v.height = 256; const c = v.getContext('2d', { willReadFrequently: true }); c.drawImage(im('doku' + z), 0, 0); return DK[a] = new Uint32Array(c.getImageData(0, 0, 1024, 256).data.buffer); }
  const sivri = x => { let e = 0; for (const h of [Math.floor(x / 24), Math.floor(x / 24) - 1]) { const r = rnd(h * 3.3); if (r < .6) e = Math.max(e, 6 + r * 20 - Math.abs(x - (h * 24 + 12 + rnd(h) * 10)) * 2.1); } return Math.round(e + 1.5 + 1.5 * Math.sin(x * .4)); }; // tavandan sarkan taş dişler
  const DOGAL = { 21: 1, 22: 1, 24: 1, 25: 1, 27: 1, 28: 1, 30: 1, 33: 1 }; for (let z = 34; z < 47; z++) DOGAL[z] = 1; // toprağı doğal olan yeni bölgeler: örtüsü, kayası yuvarlak
  // parça dilim dilim kurulur: her yield'de durabilir, yaklaşan parça yürürken birkaç kareye yayılır
  function* kur(n) {
    const X0 = n * PW, B = new Uint32Array(PW * PH), Z = V.zr, bo = cur === 'boyali', K = 14, tp = new Int32Array(PW + 2 * K), ce = new Int32Array(PW + 2 * K), kz = new Uint8Array(PW + 2 * K), liq = Math.round((G.LIQ - YB) / 2);
    for (let i = 0; i < tp.length; i++) { const x = X0 + i - K, k = x >> 5, y = k < 0 || k >= L.W ? -9e3 : L.gy(x * 2 + 1); tp[i] = y > 8e3 ? 9999 : Math.round((y - YB) / 2); ce[i] = k >= 0 && k < L.W && L.ceil[k] ? (L.ceil[k] * T - YB) / 2 + (L.tur(x * 2 + 1) > 6 && !DOGAL[L.tur(x * 2 + 1)] ? 3 : sivri(x)) : 0; kz[i] = L.tur(x * 2 + 1); }
    const set = (x, y, v) => { x -= X0; if (x >= 0 && x < PW && y >= 0 && y < PH) B[y * PW + x] = v; }, bos = (x, y) => { x -= X0; return x < 0 || x >= PW || y < 0 || !B[y * PW + x]; };
    // katman derinliği yumuşatılmış yüzeye göre: basamaklarda dikey dikiş kalmasın
    const yum = x => { let s = 0, n = 0; for (let d = -84; d <= 84; d += 12) { const k = (x + d) >> 5, y = k < 0 || k >= L.W ? 9e9 : L.gy((x + d) * 2 + 1); if (y < 8e3) { const w = 90 - Math.abs(d); s += w * y; n += w; } } return n ? Math.round((s / n - YB) / 2) : 0; };
    for (let i = 0; i < PW; i++) {
      if (i % 16 === 15) yield; const x = X0 + i, t = tp[i + K], cu = t === 9999, e = ce[i + K], dr = cu ? 0 : yum(x), ed = kz[Math.max(0, i + K - 14)] !== kz[Math.min(kz.length - 1, i + K + 14)], j = 8 * Math.sin(x * .11) + 6 * Math.sin(x * .037 + 1), z0 = kz[i + K]; let D = doku(z0);
      const tex = (y, d) => { if (ed) D = doku(kz[cl(Math.round(i + K + 9 * Math.sin(y * .11) + 4 * Math.sin(y * .31)), 0, kz.length - 1)]); const q = (y & 255) << 10; return D[d < 92 + j ? q | (x & 511) : d < 170 + j ? q | 512 | (x & 255) : q | 768 | (x & 255)]; };
      for (let y = 0; y < e; y++) B[y * PW + i] = tex(y, e - y);
      if (e) { const q = Z[z0]; for (let y = Math.max(0, e - 5); y < e; y++) B[y * PW + i] = renk(y > e - 3 ? q.td : q.tk, .9); set(x, e, KO); }
      if (!cu) for (let y = Math.max(0, t); y < PH; y++) B[y * PW + i] = tex(y, y - dr);
      else { // çukur: su ya da lav
        let a = x >> 5, b = a; while (a > 0 && !L.cols[a - 1]) a--; while (b < L.W - 1 && !L.cols[b + 1]) b++; const z = L.tur((a + b + 1) / 2 * T), S = V.su[z], C = S.map(q => renk(q)); for (let y = liq - 2; y < PH; y++) { const d = y - liq - Math.round(1.4 * Math.sin(x * .16)); if (d < 0) continue; const p = d > 5 && rnd(((x + (y >> 1) * 7) >> 3) * 1.7 + (y >> 1) * 9.1) > .95; B[y * PW + i] = p ? C[z === 1 || z === 6 ? 0 : 1] : d < 2 ? C[0] : d < 12 + 3 * Math.sin(x * .09) ? C[1] : d < 44 + 5 * Math.sin(x * .05 + 2) ? C[2] : C[3]; }
      }
    }
    // uçurum ve tavan kenarları: koyu çizgi, soldan ışık, sağdan gölge
    const kay = (x, y0, y1, yon, z) => { for (let y = Math.max(0, y0); y < Math.min(PH, y1); y++) { set(x, y, KO); for (let k = 1; k < 4; k++) if (!bos(x + yon * k, y)) set(x + yon * k, y, renk(yon > 0 ? Z[z].ta : Z[z].td, yon > 0 ? 1.08 : 1)); } };
    for (let i = K - 5; i < PW + K + 5; i++) { const x = X0 + i - K, t = tp[i]; if (t !== 9999) { if (tp[i - 1] > t + 3) kay(x, t + 1, tp[i - 1], 1, kz[i]); if (tp[i + 1] > t + 3) kay(x, t + 1, tp[i + 1], -1, kz[i]); } const e = ce[i]; if (e && !ce[i - 1]) kay(x, 0, e, 1, kz[i]); if (e && !ce[i + 1]) kay(x, 0, e, -1, kz[i]); }
    // çimen, yosun, kar örtüsü
    // şehirde çim yerine kaldırım: ışıklı kenar, derz, altında gölge. Stadyumda çim, sahilde kum kalır
    const kaldirim = (x, t, z, dl) => { const q = Z[z], h = dl ? 5 : 9, m = z === 9 || z === 17 || z === 16 || z === 23 || z === 31 ? 64 : 32, d = ((x % m) + m) % m === 0; for (let y = t; y < t + h; y++) set(x, y, d && y > t ? renk(q.otk) : y < t + 2 ? renk(q.ota) : y >= t + h - 2 ? renk(q.otk) : renk(q.ot, bo ? .95 + .1 * rnd((x >> 2) + (y >> 1) * 5) : 1)); set(x, t + h, renk(q.td)); if (z === 8 && !dl && ((x >> 3) & 1)) set(x, t + 3, renk(q.ota, .9)); if (bos(x, t - 1)) set(x, t - 1, KO); };
    const cim = (x, t, z, dl) => { if (x < X0 - 1 || x > X0 + PW) return; if (z > 6 && z !== 12 && z !== 14 && !DOGAL[z]) return kaldirim(x, t, z, dl); const q = Z[z], u = Math.sin(x * 1.7) * .5 + Math.sin(x * .61 + 1) * .5; let h = 8 + Math.round(2.6 * Math.sin(x * .55) + 2 * u); if (dl) h = Math.min(h, dl); const yk = Math.max(0, Math.round(2.2 * Math.sin(x * .9) * Math.sin(x * .37) + 1.2 * u)), f = bo ? .84 + .3 * rnd(x * .7) : 1;
      for (let y = t - yk; y < t + h; y++) set(x, y, y < t + 2 ? renk(q.ota, bo ? .9 + f * .1 : 1) : y >= t + h - 2 ? renk(q.otk) : renk(q.ot, f)); set(x, t + h, renk(q.tk)); if (bos(x, t - yk - 1)) set(x, t - yk - 1, KO);
      if (!dl && (z < 7 || z === 22 || z === 34 || z === 35 || z === 36 || z === 45) && rnd(x * 5.1 + 2) < .022) { const hh = t - yk - 5, r = renk(q.cic[Math.floor(rnd(x) * 3)]); for (let y = hh; y < t - yk; y++) set(x, y, renk(q.otk)); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) set(x + a, hh + b, r); set(x, hh, renk('#ffb01e')); } };
    yield; for (let i = K - 2; i < PW + K + 2; i++) if (tp[i] < 9999 && tp[i] > ce[i] + 2) cim(X0 + i - K, tp[i], kz[i]);
    // tek yönlü basamaklar kazık üstünde ya da asılı, kaya adaları havada durur
    const ust = x => { const i = x - X0 + K; return i >= 0 && i < tp.length ? [tp[i], ce[i]] : (y => [y > 8e3 ? 9999 : Math.round((y - YB) / 2), L.ceil[x >> 5] ? (L.ceil[x >> 5] * T - YB) / 2 : 0])(L.gy(x * 2 + 1)); };
    yield; for (const o of L.one) { if (o.dek) continue; const x0 = o.x * 32, x1 = x0 + o.w * 32, t = Math.round((o.y * T - YB) / 2); if (x1 < X0 - 4 || x0 > X0 + PW + 4) continue; const z = L.tur((x0 + x1)), W = V.ag[z], C = W.slice(0, 3).map(q => renk(q)), P = x1 - x0 > 40 ? [x0 + 8, x1 - 13] : [(x0 + x1 >> 1) - 3], alt = Math.min(...P.map(p => Math.min(ust(p + 2)[0], liq + 40)));
      for (const p of P) { const [g, e] = ust(p + 2), son = Math.min(g, liq + 6) + 2; if (alt - t > 170) { for (let y = Math.max(0, e); y < t; y++) for (let k = 0; k < 4; k++) set(p + k + (y % 9 < 4 ? 0 : 1), y, k === 0 || k === 3 ? KO : renk('#c79a5c', y % 9 === 0 ? .6 : 1)); }
        else for (let y = t + 11; y < Math.max(son, t + 13); y++) for (let k = -1; k < 6; k++) set(p + k, y, k < 0 || k > 4 ? KO : (y - t) % 17 === 14 ? renk(W[2], .8) : renk(W[k === 0 ? 1 : k > 2 ? 2 : 0], .82)); }
      for (let x = x0 - 1; x <= x1; x++) for (let y = t; y <= t + 13; y++) { const ke = x < x0 || x === x1; if (y === t + 13 && (ke || x === x0 || x === x1 - 1)) continue; set(x, y, ke || y === t + 13 ? KO : y >= t + 10 ? C[2] : (x - x0) % 16 === 0 && x > x0 && y > t + 6 ? renk(W[2], .8) : x === x0 ? C[1] : bo ? renk(W[0], .88 + .24 * rnd((x >> 2) + y * 7)) : C[0]); }
      for (let x = x0 - 1; x <= x1; x++) cim(x, t, z, 6); }
    yield; for (const o of L.boxes) { const x0 = o.x * 32, x1 = x0 + o.w * 32, t = Math.round((o.y * T - YB) / 2), th = o.th * 32; if (x1 < X0 - 4 || x0 > X0 + PW + 4) continue; const z = L.tur(x0 + x1), W = V.ta[z], D = doku(z);
      for (let x = x0 - 1; x <= x1; x++) { const ke = x < x0 || x === x1, u = (x - x0) / (x1 - x0) * 2 - 1, h = th + (z > 6 && !DOGAL[z] ? 0 : ke ? -4 : Math.round((1 - u * u) * 16 + 4 * Math.sin(x * .3) + 2 * Math.sin(x * .9))); for (let y = t; y <= t + h; y++) set(x, y, ke || y === t + h ? KO : y > t + h - 5 ? renk(W[2]) : x < x0 + 3 ? renk(W[1]) : x > x1 - 4 ? renk(W[2]) : D[(y & 255) << 10 | (x & 511)]); }
      for (let x = x0 - 1; x <= x1; x++) cim(x, t, z); }
    yield; const v = document.createElement('canvas'); v.width = PW; v.height = PH; v.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(B.buffer), PW, PH), 0, 0); return v;
  }
  const yarim = new Map(), ilerle = (i, ms) => { let g = yarim.get(i), r; if (!g) yarim.set(i, g = kur(i)); const t = performance.now(); do { r = g.next(); } while (!r.done && performance.now() - t < ms); if (r.done) { yarim.delete(i); koyP(i, r.value); } return r.done; };
  const koyP = (i, v) => { parca.set(i, v); if (parca.size > 32) { const u = [...parca.keys()].sort((a, b) => Math.abs(b - i) - Math.abs(a - i))[0]; if (u !== i) parca.delete(u); } return v; }, al = i => { if (!parca.has(i)) ilerle(i, 1e9); return parca.get(i); };
  M.zemin = (c, x0, x1, bot, t) => {
    const n = Math.ceil(L.W / 4), a = Math.max(0, Math.floor(x0 / (PW * U))), b = Math.min(n - 1, Math.floor(x1 / (PW * U))); let yeni = 0;
    for (let i = a; i <= b; i++) { if (!parca.has(i)) yeni = 1; c.drawImage(al(i), i * PW * U, YB, PW * U, PH * U); }
    if (!yeni) for (const i of [b + 1, a - 1, b + 2, a - 2, b + 3]) if (i >= 0 && i < n && !parca.has(i)) { ilerle(i, 1.5); break; } // yaklaşan parça önceden kurulur, karede en çok 1,5 ms
  };
  M.sivi = (c, x0, x1, t) => { // suyun üstünde oynayan parıltı, lavın üstünde ışık
    const z = M.zone((x0 + x1) / 2), y = G.LIQ; if (z === 1 || z === 6) A.glow(c, (x0 + x1) / 2, y - 20, (x1 - x0) * .6, '#ff5a14', .3 + Math.sin(t * 2.1) * .06);
    c.fillStyle = RENK[z].su; for (let i = 0; i < (x1 - x0) / 16; i++) { const l = 4 + Math.floor(rnd(i) * 9) * 2, a = Math.sin(t * 1.5 + i * 2.1); if (a < .2) continue; c.globalAlpha = .35 + a * .4; c.fillRect(Math.round((x0 + 20 + rnd(i * 3.7) * (x1 - x0 - 40) + Math.sin(t * .6 + i) * 9) / 2) * 2, Math.round((y + 4 + rnd(i * 7.3) * 34) / 2) * 2, l, 2); } c.globalAlpha = 1;
  };
  M.golge = (c, w, k) => { c.scale(1, .2); A.puff(c, 0, 0, w * (1.1 + k * .7), '#060504', .95 * k); c.globalAlpha = 1; };
  // ───────── hava: toz, kar, kor, ateşböceği ─────────
  M.hava = (c, o) => {
    const z = M.zone(o.cam.x + o.VW / 2), t = o.t; if (z > 6) return M.sehirHava && M.sehirHava(c, o, z); const n = z === 3 ? 80 : z === 6 || z === 1 ? 40 : 26, vy = [7, -30, -5, 95, -6, 5, -60][z], vx = [6, 14, 5, -46, 3, 2, 24][z];
    for (let i = 0; i < n; i++) { const s = .4 + rnd(i) * .6, X = ((rnd(i * 3) * 3000 + Math.sin(t * .5 + i) * 40 + t * vx * s - o.cam.x * .7 * s) % o.VW + o.VW) % o.VW, Y = ((rnd(i * 7) * 3000 + t * vy * s - o.cam.y * .5 * s) % o.VH + o.VH) % o.VH;
      if (z === 3) { c.globalAlpha = .5 + .5 * s; c.fillStyle = '#ffffff'; const b = s > .8 ? 4 : 2; c.fillRect(Math.round(X / 2) * 2, Math.round(Y / 2) * 2, b, b); continue; }
      A.glow(c, X, Y, [6, 7, 11, 0, 10, 8, 9][z] * s, ['#fff0c0', '#ff9a4a', i % 4 ? '#5ff0dc' : '#a87aff', '', i % 3 ? '#8af0b4' : '#ffd070', '#d8f8ff', i % 3 ? '#ff7a2a' : '#ffc04a'][z], z === 6 || z === 1 ? .55 + .4 * Math.sin(t * 5 + i) : z === 2 || z === 4 || z === 5 ? .15 + .75 * Math.max(0, Math.sin(t * 1.1 + i * 1.7)) : .3 + .25 * Math.sin(t * 1.2 + i)); } c.globalAlpha = 1;
  };

  // ───────── Zobu ─────────
  const D = M.A = {}, ADIM = 118; let son = 0; // bir çift adımın yolu; son: en son kıpırdadığı an (uzun durursa kaşınır, sonra oturup uyur)
  // kafa gövdeye yayla bağlı: gövde hızlanınca geride kalır, durunca öne savrulur
  const kf = { t: 0, vx: 0, vy: 0, r: 0, rv: 0, y: 0, yv: 0 }; M.gegir = M.hik = M.tokez = -9; M.soz = null; M.uyku = false; // soz: main.js'in kafasının üstüne yazacağı laf
  const SAKA = ['sel', 'kas', 'sak', 'gul'], SAKAF = { kas: 3.4, sak: 5, gul: 6 }, LAF = { sel: ['Hey!', 'Selam!'], sak: ['Ayağım!', 'Of of of!'], gul: ['Ha ha ha!', 'Hi hi hi!'] }; let sakaNo = -1, selam = false; // durunca sırayla şakalaşır
  function yay(p, t) {
    let d = cl(t - kf.t, 0, .05); if (t < kf.t || t - kf.t > .4) { kf.r = kf.rv = kf.y = kf.yv = 0; kf.vx = p.vx; kf.vy = p.vy; } kf.t = t; if (!d) return;
    kf.rv += (kf.vx - p.vx) * p.face * .011; kf.yv += cl((kf.vy - p.vy) * .3, -170, 210); kf.vx = p.vx; kf.vy = p.vy;
    for (; d > 0; d -= .008) { const h = Math.min(d, .008); kf.rv += (-kf.r * 210 - kf.rv * 9) * h; kf.r = cl(kf.r + kf.rv * h, -.5, .5); kf.yv += (-kf.y * 420 - kf.yv * 13) * h; kf.y = cl(kf.y + kf.yv * h, -9, 9); }
  }
  // mimik: o an ne yaşıyorsa yüzünde o var
  function mimik(p, f, o, t, dur) {
    const S = G.sim, a = p.atk;
    if (p.dead || (p.ctl > 0 && p.inv > .5) || p.tonk < 1.1) return 's'; if (t - M.gegir < .75) return 'a'; if (t - M.hik < .3) return 'g'; if (p.ye < .1) return 'a'; if (p.ye < .85) return 'c' + (Math.floor(p.ye * 8) & 1); if (p.ye < 1.35 && p.ground) return 'o'; if (o.win) return Math.floor(t * 2) & 1 ? 'm' : 'g';
    if (p.slam) return p.slam > .13 ? 'a' : 'z'; if (a < .3) return a < .06 ? 'z' : a < .2 ? 'a' : 'm'; if (f[1] === 't') return 'k'; if (f[0] === 't') return f === 'tks2' ? 'u' : 'g'; if (f[0] === 's' && f[1] === 'a') return 'u'; if (selam) return 'v' + (Math.floor(t * 4.5) & 1); if (f[0] === 'g' && f[2] === 'l') return 'm'; if (S && dur < 1.2 && S.foods.some(q => !q.got && !q.hidden && Math.abs(q.x - p.x) < 105 && Math.abs(q.y - p.y + 50) < 80)) return 'a';
    if (!p.ground) return p.vy > 520 ? 'g' : p.vy < -200 ? 'y' : 'n'; if (f[0] === 'k' && f[1] === 'a') return 'd'; if (t % 3.7 < .13) return 'k'; if (f[1] === 'o') return p.run % 1500 > 700 ? 'h' : 'n';
    if (S && S.zulas.some(q => q.tip === 'gizli' && !q.bos && Math.hypot(q.x - p.x, q.y - p.y + 40) < 230)) return 'y'; return dur > .7 && dur < 1.5 ? 'w' : dur % 7 > 5.6 ? 'd' : 'n'; // gizli bir şey yakındaysa gözü yukarı kayar
  }
  const takilar = c => { if (tak('bas')) kare(c, 'giysi', tak('bas')); if (tak('yuz')) kare(c, 'giysi', tak('yuz')); };
  D.hero = (c, p, o = {}) => {
    const t = A.time, a = p.atk, z = 0, VB = GY; let f, sek = 0, sal = 0; if (t < son) son = t; const dur = t - son; M.uyku = selam = false; // sek: sekme, sal: kafanın adımla sallanması
    if (p.dead || (p.ctl > 0 && p.inv > .5)) f = 'ac'; else if (o.win) f = 'sen' + say(8, t * 1.5); else if (p.slam) f = p.slam > .13 ? 'gum1' : 'gum0';
    else if (a < .3) f = 'vur' + [.03, .055, .08, .11, .15, .2, .25, 1].findIndex(q => a < q);
    else if (!p.ground) f = p.vy < -430 ? 'cik0' : 'hav' + say(4, t * 3.6);
    else if (M.uyut) { f = 'otu' + say(2, t * .45); M.uyku = true; } else if (Math.abs(p.vx) > 45 && t - M.tokez < .5) { f = 'tks' + Math.min(2, Math.floor((t - M.tokez) / .17)); sal = Math.sin((t - M.tokez) * 30) * .12; } else if (Math.abs(p.vx) > 45) { const k = p.run / ADIM * TAU; f = 'kos' + iki(say(12, p.run / ADIM)); sek = Math.max(0, Math.cos((k / TAU - .43) * 2 * TAU)) * 5; sal = Math.sin(k * 2 - 1.1) * .08 - Math.sin(k) * .07; } else if (p.land < .13) f = 'kon'; else if (dur > 22 && !M.saka && !p.es) { f = 'otu' + say(2, t * .45); M.uyku = true; } else { const k = dur > 2.6 && !M.saka && (dur - 2.6) % 4.6 < 2.4 ? Math.floor((dur - 2.6) / 4.6) : -1, q = SAKA[k & 3]; if (k !== sakaNo) { sakaNo = k; if (k >= 0 && LAF[q]) M.soz = LAF[q][Math.floor(t * 7) & 1]; } selam = k >= 0 && q === 'sel'; f = k < 0 || selam ? 'dur' + say(4, t * .7) : q + say(4, t * SAKAF[q]); }
    if (!/^(dur|kas|otu|sak|gul)/.test(f)) son = t; yay(p, t);
    sal *= 1.4; const S = G.sim, tok = S && S.quota ? cl(S.count / S.quota) : 0, by = VB.boyun[f], ge = t - M.gegir < .7 ? Math.sin((t - M.gegir) * 45) * .05 : 0, ci = p.ye < .85 ? Math.sin(p.ye * 28) * .07 : 0, yut = p.ye > .85 && p.ye < 1.15 ? Math.sin((p.ye - .85) / .3 * Math.PI) : 0, hik = t - M.hik < .24 ? Math.sin((t - M.hik) / .24 * Math.PI) : 0; // yedikçe göbek büyür
    c.save(); c.translate(p.x, p.y + 2); c.scale(p.face * (o.sx || 1) * 1.2, (o.sy || 1) * 1.2); c.translate(0, -sek);
    // sopa gövdeyle öndeki kolun arasında durur; bazı duruşlarda gövdenin arkasında
    const gx = 1 + tok * .2 + ge + yut * .2, gy = 1 - ge - yut * .08 + hik * .08, e0 = VB.el[f], el = /^(dur|kas|gul)/.test(f) ? [e0[0], e0[1], 4, e0[3]] : e0, sq = GY.o['s-' + M.sopa + el[2]] || V.kare.sopa['s-' + M.sopa + el[2]], ko = 'k' + no('post') + '-' + f, ok = 'o' + no('post') + '-' + f, kay = p.ground && !/^(vur|gum)/.test(f) ? Math.max(0, (sq[3] - sq[6]) * U / 1.2 + el[1] * gy - 3) : 0, sopa = () => { c.save(); c.translate(el[0] * gx, el[1] * gy - kay); // dururken sopa öne kalkık, bütünü görünür; koşarken yere batmasın diye elin içinde yukarı kayar
      const k = p.pazi > 0 ? 1.7 + (p.pazi < 2 ? Math.sin(t * 20) * .2 : 0) : 1; if (k !== 1) c.scale(k, k); if (UZK && M.eldeki(p)) return M.elde(c, p, a); kare(c, 'sopa', 's-' + M.sopa + el[2], 1); c.restore(); }, govde = (...q) => { c.save(); c.scale(gx, gy); for (const [y, ad] of q) kare(c, y, ad); c.restore(); };
    if (M.giy.sirt) { const uc = !p.ground || f[0] === 'k' && f[1] === 'o' && f[2] === 's'; c.save(); c.translate(by[0], by[1]); c.rotate(don(by[2])); kare(c, 'giysi', tak('sirt') + (uc ? 'k' : '') + say(4, uc ? t * 2.2 : t * .6)); c.restore(); }
    if (el[3]) sopa(); govde(['a' + no('ayak'), f], ...(GY.o[ko] ? [['ozel', ko]] : []), ['p' + no('post'), f]); if (!el[3]) { sopa(); govde(GY.o[ok] ? ['ozel', ok] : ['giysi', 'onkol-' + f]); }
    c.translate(by[0], by[1] + kf.y - hik * 11 + yut * 5); c.rotate(don(by[2] + kf.r + sal + (M.uyku ? Math.sin(t * 1.4) * .06 : Math.sin(t * 2.1) * .015))); c.scale(1 + ci + ge, 1 - ci); kare(c, z, 'kafa-' + mimik(p, f, o, t, dur)); takilar(c); c.restore();
  };
  // ───────── hayvanlar ve canavarlar ─────────
  const CAN = { pit: ['yirtici', 0, 60], boga: ['boynuzlu', 0, 46], dik: ['zirhli', 0, 28], uc: ['ucan', -20, 0], tuk: ['yilan', 0, 0], balik: ['hamsi', 0, 0], orumcek: ['orumcek', 0, 0], kurbaga: ['kurbaga', 0, 0], paytak: ['paytak', 0, 34], asirgan: ['asirgan', 0, 96], korbocek: ['korbocek', 0, 40] };
  const HAL = { // sonradan gelen hayvanların duruşu
    orumcek: (e, t) => 'y' + (e.act === 'in' ? 0 : say(4, t * (e.act ? 2.4 : .8) + e.id * .3)), kurbaga: (e, t) => e.act === 'hop' ? 'j0' : e.act === 'warn' ? 'h0' : 'y' + say(2, t * 1.1 + e.id * .3), paytak: (e, t) => e.act === 'run' ? 'k' + say(2, t * 5) : 'y' + (e.act ? 0 : say(4, e.x * e.face / 34)),
    asirgan: (e, t) => e.act === 'hop' ? 'y2' : e.act === 'kac' ? 'y' + say(8, e.x * e.face / 96) : 'k0', korbocek: (e, t) => e.act === 'warn' ? 'k' + say(2, t * (2 + e.t * 5)) : 'y' + say(6, e.x * e.face / 40),
  };
  // ters geçirilmiş toprak tencere: kimi hayvan Gonca'nın mutfağından kapmış. x, y: tencerenin ağzının ortası
  const TEN = ['.......11111.......', '......1444331......', '...11111111111111..', '..1244443333333221.', '..1244433333332221.', '.124444333333332221', '.115555555555555511', '.124443333333322221', '.124433333333322221', '1666666666666666661', '.11111111111111111.'], TENC = ['#2a140e', '#8a3a1e', '#c0602e', '#e89a5a', '#f0d8a0', '#a84c26'];
  let ten = null; M.tencere = (c, x, y) => {
    if (!ten) { ten = document.createElement('canvas'); ten.width = 19; ten.height = TEN.length; const q = ten.getContext('2d'); TEN.forEach((r, j) => [...r].forEach((h, i) => { if (h !== '.') { q.fillStyle = TENC[h - 1]; q.fillRect(i, j, 1, 1); } })); }
    const m = c.getTransform(); c.save(); if (Math.abs(m.b) < 1e-3) { c.setTransform(1, 0, 0, 1, Math.round(m.a * x + m.e - 9.5), Math.round(m.d * y + m.f) - TEN.length); c.drawImage(ten, 0, 0); } else c.drawImage(ten, x - 19, y - TEN.length * 2, 38, TEN.length * 2); c.restore();
  };
  const BAS = { pit: [32, -84], boga: [44, -66], kurbaga: [26, -70], tuk: [20, -92], paytak: [6, -86] };
  const yildiz = (c, x, y, w) => { for (let i = 0; i < 5; i++) { const a = A.time * 3.4 + i * 1.257, X = Math.round((x + Math.cos(a) * w) / 2) * 2, Y = Math.round((y + Math.sin(a) * 7) / 2) * 2; c.fillStyle = Math.sin(a) < 0 ? '#c4781e' : '#ffe07a'; c.fillRect(X - 2, Y - 4, 4, 8); c.fillRect(X - 4, Y - 2, 8, 4); } };
  M.yildiz = yildiz; M.don = don; M.say = say; M.RENK = RENK;
  D.enemy = (c, e) => {
    if (!CAN[e.type]) return M.uzayCan && M.uzayCan(c, e) || M.sehirCan(c, e);
    const q = CAN[e.type], z = M.zone(e.x), sr = e.st !== 'act', t = A.time; let f = 'y0';
    if (HAL[e.type]) f = sr ? 's0' : HAL[e.type](e, t); else if (e.type === 'balik') f = sr ? 's' : e.vy < 0 ? 'a' : 'd'; else if (sr) f = 's0'; else if (e.type === 'tuk') f = e.t < .3 ? 't0' : 'y' + say(4, t * .9 + e.id * .3); else if (e.type === 'uc') f = e.act === 'swoop' ? 'd0' : 'y' + say(8, t * (e.act === 'aim' ? 4.5 : 1.9) + e.id * .3); else if (e.type === 'boga' && (e.act === 'run' || e.act === 'warn')) f = 'k' + (e.act === 'warn' ? 0 : say(6, t * 3.6)); else if (e.act !== 'rest') f = 'y' + say(8, e.x * e.face / q[2]);
    if (e.type === 'orumcek' && !sr) { const x = Math.round(e.x / 2) * 2, y1 = Math.round((e.y - e.h + 4) / 2) * 2, tv = L.ceil[Math.floor(e.x / T)] * T || y1 - 900; c.fillStyle = '#2a140e'; c.fillRect(x - 2, tv, 6, y1 - tv); c.fillStyle = '#e8e0f0'; c.fillRect(x, tv, 2, y1 - tv); }
    if (e.kiz && !sr && Math.floor(t * 3 + e.id) % 3 === 0) A.puff(c, e.x + (e.face || 1) * 20, e.y - e.h - 12, 9, '#ff8a6a', .4);
    c.save(); c.translate(e.x, e.y + 2 + (sr ? 0 : q[1])); if (e.st === 'fly') { c.translate(0, -e.h / 2); c.rotate(e.spin * .8); c.translate(0, e.h / 2); } else if (e.sl) c.rotate(don(e.sl));
    if (e.st === 'stun') { if (e.stun < 1) c.translate(Math.sin(t * 46) * 2, 0); const s = e.sqv || 0; c.scale(1 + s * .16, 1 - s * .3); } else if (e.act === 'warn' || e.sars > 0) c.translate(Math.sin(t * 50) * 1.6, 0); if (e.type === 'korbocek' && (e.act === 'warn' || e.fit)) A.glow(c, 0, -80, 40 + 60 * Math.min(1, e.fit || e.t), '#ffb03a', .8);
    c.scale(e.face || 1, 1); kare(c, z, q[0] + '-' + f); if (e.kas) M.tencere(c, ...BAS[e.type]); c.restore(); if (e.st === 'stun') yildiz(c, e.x, e.y - e.h - 22, 30);
  };
  // Dağ Dede: sırtındaki tepenin en üstünde yumurta. b.yum: 0 yosunlu, 1 ve 2 çatlak, 3 açık. b.uyu: yatmış
  D.dede = (c, b) => {
    const t = A.time, i = say(4, t * .7), f = b.uyu ? 'uyu' + say(2, t * .5) : b.st === 'yur' ? 'yur' + say(6, b.t / 1.44) : b.st === 'mut' ? 'mut' + say(2, t * 2) : b.st === 'ac' && (b.ye > .35 || b.hp < b.max && b.ye <= 0 && b.t > 9) ? 'ac' + say(2, t * 6) : 'dur' + i, n = b.st === 'yur' ? 4.8 * Math.sin(say(6, b.t / 1.44) / 3 * TAU) : b.uyu ? -40 : 3.2 * Math.sin(i / 4 * TAU), w = b.salla > 0 ? Math.sin(t * 34) * b.salla * .16 : 0;
    c.save(); c.translate(b.x, b.y + 2); if (b.flash < .2) { const k = 1 - b.flash / .2; c.scale(1 + k * .03, 1 - k * .04); } kare(c, 'solen', f); c.translate(24, -256 - n); c.rotate(w); kare(c, 'solen', 'yumurta' + (b.yum || 0)); c.restore();
  };
  // büyük sofra: kazan, sofradakiler, taş masa, üstünde kalan tabaklar
  D.sofra = (c, S, y, on, uyu) => {
    const x = S.m, t = uyu ? 0 : A.time; if (!on) { D.boss(c, { type: 'buzdis', x: x - 800, y, floor: y, st: 'idle', t: 1, open: 0, flash: 9, face: 1, h: 170 }); D.boss(c, { type: 'gurgur', x: x - 655, y: y - 2, floor: y, st: 'idle', t: 1, open: 0, flash: 9, face: 1, h: 150 }); c.save(); c.translate(x - 540, y - (uyu ? 190 : 290)); c.scale(.6, .6); D.boss(c, { type: 'kozkanat', x: 0, y: 0, floor: 1e4, st: 'idle', t: 1, open: 0, flash: 9, face: 1, h: 120 }); c.restore(); D.cauldron(c, x - 250, y, true); return; }
    A.glow(c, x, y - 60, 260, '#ffb04a', .22); c.save(); c.translate(x, y + 3); kare(c, 'solen', 'masa'); c.restore(); for (let i = 0; i < 8; i++) if (i < S.tabak) { c.save(); c.translate(x - 168 + i * 48, y - 56 - (i & 1) * 3); kare(c, 0, ['doner', 'karpuz', 'baklava', 'pizza', 'but', 'pilav', 'donut', 'kebap'][i]); c.restore(); }
  };
  M.dost = (c, d, z = 0) => { c.save(); c.translate(d.x, d.y + 2 + z); c.scale(d.yon, 1); kare(c, 'dost', d.tur + '-' + d.kare()); c.restore(); };
  M.yavru0 = (c, x, y, i, yon = 1, uyku = 0) => { c.save(); c.translate(x, y + 2); c.scale(yon, 1); kare(c, 'solen', 'yavru' + i);
    if (uyku) { const k = (px, py, w, h, r) => { c.fillStyle = r; c.fillRect((px - 24) * 2, (py - 48) * 2, w * 2, h * 2); }; for (let j = 8; j < 22; j++) { const w = Math.round(6.6 * Math.sqrt(Math.max(0, 1 - ((j - 14.5) / 7) ** 2))); k(28 - w, j, w * 2 + 1, 1, j > 17 ? '#58a052' : j < 11 ? '#7cc466' : '#68ae5a'); } k(23, 15, 2, 2, '#2a140e'); k(25, 17, 7, 2, '#2a140e'); k(32, 15, 2, 2, '#2a140e'); } // göz kapağı
    c.restore(); };
  // kayan kazan: altındaki taşlar ve odun kesilir, içindekiler önce çizilir
  M.kizak = (c, x, y, a, hiz) => {
    const t = A.time, z = M.zone(x); c.save(); c.translate(x, y); c.rotate(a); if (L.idx === 'araba') { kare(c, z, 'd-sepet' + say(4, t * (hiz ? 2.4 : 0))); c.restore(); return; } if (L.uzay) { c.translate(0, 6); kare(c, 32, 'tavab'); c.restore(); return; } c.save(); c.beginPath(); c.rect(-90, -150, 180, 153); c.clip(); c.translate(0, 24); kare(c, z, 'kazan'); c.restore();
    for (let i = 0; i < 4; i++) { const k = (t * .9 + i / 4) % 1; A.puff(c, -20 - k * hiz * .2, -96 - k * 60, 12 + k * 22, '#f2dcb4', .4 * (1 - k)); } c.restore();
  };
  // Hayvanlar sayfası: bölüm yüklü olmadan, istenen bölgenin çizimiyle. hayvanAd: o sezonun hayvan dosyaları
  const SEZH = [['ort', 's0', 's1', 's2', 's3', 's4', 's5', 's6', 'solen', 'gurgur', 'buzdis', 'kozkanat'], ['ort', 's3', 'sehir', 'tren', 'kaz', 'makine', 'sunum', 'telefon', 'mudur'], ['ort', 's2', 'uzay', 'aysol', 'pehlivan', 'avci', 'zikkim'], ['ort', 's0', 's1', 's2', 's4', 'ates', 'islak', 'nine', 'bekci', 'ufuruk']]; M.hayvanAd = z => SEZH[z];
  M.canli = (c, z, e) => { const L0 = L, c0 = cur; L = { tur: () => z, ceil: [], cols: [], bolgeler: [[0, z]], uzay: z > 21 && z < 34, ates: z > 33, idx: -1 }; try { (e.hp ? D.boss : D.enemy)(c, e); } finally { L = L0; cur = c0; } };
  D.boss = (c, b) => {
    if (b.type === 'dede') return D.dede(c, b); if (G.BOYUT && G.BOYUT[b.type]) return M.uzayBoss && M.uzayBoss(c, b) || M.sehirBoss(c, b);
    const t = A.time, sr = b.open > 0 || !!b.dead, y = b.type; let f = 'sersem0';
    if (!sr) { if (y === 'gurgur') f = b.y < b.floor - 6 ? 'zipla0' : b.st === 'spit' && b.t > .35 ? 'tukur0' : b.st === 'idle' && b.t < .16 ? 'yat0' : 'dur' + say(4, t * 1.2); else if (y === 'buzdis') f = b.st === 'run' ? 'kos' + say(6, t * 2.6) : b.st === 'warn' || b.st === 'intro' ? 'hazir0' : b.st === 'throw' ? 'at' + (b.t > .4 && (b.t - .4) % .6 < .25 ? 1 : 0) : 'dur' + say(4, t * .8); else f = b.st === 'dive' ? 'dal0' : (b.st === 'rain' && b.t > .3 ? 'tukur' : 'uc') + say(6, t * 1.7); }
    c.save(); c.translate(b.x, b.y + 2); if (b.dead) { c.translate(Math.sin(t * 50) * 3, 0); if (b.dead > 1.6 && Math.floor(t * 20) & 1) c.globalAlpha = 0; } else if (b.st === 'warn' || b.st === 'aim') c.translate(Math.sin(t * 50) * 2, 0);
    if (b.flash < .2) { const k = 1 - b.flash / .2; c.scale(1 + k * .08, 1 - k * .12); } c.scale(y === 'gurgur' ? b.face || 1 : -(b.face || 1), 1); kare(c, y, 'dev-' + f); if (b.flash < .1 && c.globalAlpha) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .7; kare(c, y, 'dev-' + f); } c.restore();
    if (y === 'kozkanat' && !b.dead) for (let i = 0; i < 12; i++) { const k = (t * 1.3 + i / 12) % 1; A.glow(c, b.x + (rnd(i) - .5) * 260, b.y - 60 - rnd(i + 5) * 60 - k * 80, 14 * (1 - k), '#ff8a2e', 1 - k); } if (sr) yildiz(c, b.x, b.y - b.h - 34, 60);
  };
  D.shot = (c, s) => { const t = A.time; if (M.sehirAtis && M.sehirAtis(c, s)) return; if (s.kind === 'yemek') { A.glow(c, s.x, s.y, 46, s.mine ? '#ffe6a0' : '#ffb04a', .8); c.save(); c.translate(s.x, s.y); c.rotate(Math.round(t * 7) * .785); c.translate(0, 24); kare(c, 0, s.ad); c.restore(); return; } if (s.kind === 'dalga') { c.save(); c.translate(s.x, s.y + 2); c.scale(s.vx < 0 ? -1 : 1, 1); kare(c, 0, 'a-dalga' + say(3, t * 4)); c.restore(); return; } if (s.kind === 'ates') A.glow(c, s.x, s.y, 60, '#ff8a2e', .7); else if (s.mine) A.glow(c, s.x, s.y, 50, '#ffe6a0', .8); c.save(); c.translate(s.x, s.y); if (s.kind === 'ates') c.rotate(don(Math.atan2(s.vy, s.vx) + Math.PI / 2 + Math.PI)); else if (s.kind !== 'sarkit') c.rotate(Math.floor(t * 8) * .785); kare(c, 0, 'a-' + s.kind + (s.kind === 'ates' ? say(2, t * 6) : '')); c.restore(); };
  D.icicle = (c, x, y, s, t, i) => { if (i && i.ad) return M.dusen(c, i); c.save(); c.translate(x + (s === 1 ? Math.sin(A.time * 60) * 2.5 : 0), y - 6); if (s === 3) c.globalAlpha = cl((t - 2) * 1.2); kare(c, M.zone(x), 'sarkit'); c.restore(); };
  D.geyser = (c, g) => { const t = A.time, z = M.zone(g.x); if (g.on) { c.save(); c.translate(g.x, g.y - 18); c.scale(1, Math.max(.05, g.on)); kare(c, z, 'buhar' + say(3, t * 5)); c.restore(); A.glow(c, g.x, g.y - 90, 120, z === 6 || z === 1 ? '#ff7a2a' : '#8ad8e8', .3); } c.save(); c.translate(g.x + (g.warn ? Math.sin(t * 60) * 2 : 0), g.y + 3); kare(c, z, 'baca'); c.restore(); if (g.warn) for (let i = 0; i < 4; i++) { const k = (t * 1.6 + i / 4) % 1; A.puff(c, g.x + Math.sin(i * 5) * 12, g.y - 26 - k * 50 * g.warn, 12 + k * 14, '#eef8f4', .7 * (1 - k)); } };
  // ───────── yiyecek, zula, nesneler ─────────
  // mağara resmi: 21x18 noktalık taş levha, üstünde el izi
  const LEVHA = ['.....111111111111....', '...1122222222222211..', '..122222223222222221.', '.12222232232232222221', '.12222233233233222221', '122222233233233232221', '122222233233233233221', '122222233333333333221', '122222233333333332221', '122222223333333332221', '122222222333333322221', '.12222222333333222221', '.14222222233333222241', '.1442222222222222441.', '..14444222222244441..', '...111444444444111...', '......111111111......'];
  let lev = null; const levha = c => { if (!lev) { lev = document.createElement('canvas'); lev.width = 21; lev.height = 17; const q = lev.getContext('2d'); LEVHA.forEach((s, y) => [...s].forEach((h, x) => { if (h !== '.') { q.fillStyle = ['#1e0e0a', '#d8b48a', '#b83a26', '#9a7650'][h - 1]; q.fillRect(x, y, 1, 1); } })); } c.imageSmoothingEnabled = false; c.drawImage(lev, -42, -66, 84, 68); };
  D.food = (c, f) => {
    const t = A.time; if (f.hidden) { const k = Math.max(0, Math.sin(t * 1.6 + f.x)) ** 6; A.glow(c, f.x, f.y, 20, '#ffe6b0', .5 * k); return; } const g = f.kind === 'gunes', dv = f.kind.startsWith('dev'), od = f.kind.startsWith('o-'), z = M.zone(f.x), ad = g ? 'gunes' + say(8, t * .24) : f.kind === 'bozuk' ? 'bozuk' + say(6, t * 1.1 + f.x * .003) : f.kind;
    c.save(); c.translate(f.x, f.y + (f.pop ? 0 : Math.sin(t * 2.2 + f.x * .02) * 4)); if (od || dv) { const Y = dv ? -70 : -20; c.save(); c.translate(0, Y); c.rotate(t * .5); c.globalCompositeOperation = 'lighter'; c.fillStyle = '#ffd878'; for (let i = 0; i < 8; i++) { c.rotate(.785); c.globalAlpha = .1 + .05 * (i & 1); c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.lineTo(20, (dv ? 170 : 92)); c.lineTo(-20, (dv ? 170 : 92)); c.fill(); } c.restore(); A.glow(c, 0, Y, dv ? 170 : 96, '#ffc85a', .5); } // ışık huzmesi: değerli şey uzaktan görünür
    else A.glow(c, 0, 0, g ? 88 : 44, g ? '#ffb83e' : RENK[z].rim, g ? .52 : .32); const s = f.pop ? Math.min(1, .5 + f.t * 3) : 1; if (f.buy) c.scale(f.buy, f.buy); if (f.don) c.rotate(Math.round(f.don / .785) * .785); c.translate(0, (g ? 29 : 25) * s); c.scale(s, s); if (dv) devciz(c, f); else if (ad === 'o-resim') levha(c); else kare(c, z, ad); c.restore();
  };
  // dev yemek: her ısırıkta tepesinden koca bir parça eksilir
  function devciz(c, f) { const q = bul(0, f.kind)[1], n = f.isir || 0, e = f.iniT != null && (f.iniT += 1 / 60) < .5 ? Math.sin(f.iniT * 26) * Math.exp(-f.iniT * 8) : 0; c.scale(1 + e * .18, 1 - e * .22); if (!n) { kare(c, 0, f.kind); return; } const w = q[2] * 2, h = q[3] * 2, k = h * (1 - n / 5.4); c.beginPath(); c.moveTo(-w, 40); c.lineTo(-w, -k); for (let i = 0; i < 7; i++) { const x = -w / 2 + w * (i + .5) / 7; c.arc(x, -k, w / 14, Math.PI, 0, true); } c.lineTo(w, -k); c.lineTo(w, 40); c.closePath(); c.clip(); kare(c, 0, f.kind); }
  // vurulunca sallanan, yemek fırlatan şeyler. gizli olanın yeri yalnızca arada bir göz kırpan ışıktan anlaşılır
  D.zula = (c, o) => {
    if (o.bos && o.son) return; const t = A.time; if (o.tip === 'gizli') { const k = Math.max(0, Math.sin(t * 1.3 + o.id * 2)) ** 10, X = Math.round(o.x / 2) * 2, Y = Math.round((o.y - 34) / 2) * 2; if (k > .1) { c.fillStyle = '#fff6da'; const b = k > .6 ? 8 : 4; c.fillRect(X - b, Y - 1, b * 2, 2); c.fillRect(X - 1, Y - b, 2, b * 2); } A.glow(c, o.x, o.y - 34, 26, '#ffe6b0', k * .7); return; }
    const e = o.t < .9 ? Math.exp(-o.t * 5.5) : 0, w = Math.sin(o.t * 34) * e, us = o.tip === 'agac' || o.tip === 'totem' || o.tip === 'palmiye' || o.tip === 'kulube' || o.tip === 'otomatu' || o.tip === 'uydu'; c.save(); c.translate(o.x, o.y + 4); c.rotate(w * (us ? .035 : .1) * (o.dir || 1)); c.scale(1 + w * (us ? .02 : .12), 1 - w * (us ? .02 : .16)); kare(c, M.zone(o.x), 'z' + (o.tip === 'kafa' && o.t < .32 ? 'kafaa' : o.tip === 'totem' && o.t < .34 ? 'totema' : (o.tip === 'agac' || o.tip === 'palmiye') && o.bos ? o.tip + 'b' : o.tip)); c.restore();
  };
  const alev = (c, y, r, n, k) => { const t = A.time; A.glow(c, 0, y, r * 4, '#ff8a2e', k); for (let i = 0; i < n; i++) { const u = (t * 1.6 + i / n) % 1; A.glow(c, Math.sin(i * 5 + t * 2.7) * r * .45 * (1 - u), y - u * r * 2, r * .75 * (1 - u * .7), i % 3 ? '#ff7a1e' : '#ffd27a', 1 - u * .7); } };
  D.pillar = (c, x, y, on, soluk) => { if (M.zone(x) > 6 || M.sehirli(L) && !L.duraklar) return M.lamba(c, x, y, on, soluk); c.save(); c.translate(x, y); if (soluk) c.globalAlpha = .55; kare(c, M.zone(x), 'dikili'); if (on) { A.glow(c, 0, -80, 130, '#ffa03a', .35); alev(c, -162, 20, 9, .85); } c.restore(); };
  D.cauldron = (c, x, y, full) => {
    const t = A.time; c.save(); c.translate(x, y); A.glow(c, 0, -20, 90, '#ff7a24', .5 + Math.sin(t * 11) * .05); kare(c, M.zone(x), 'kazan'); for (let i = 0; i < 16; i++) { const k = (t * 1.5 + i / 16) % 1; A.glow(c, Math.sin(i * 7) * 34 * (1 - k * .5), -4 - k * 34, 19 * (1 - k * .6), i % 3 ? '#ff6a1a' : '#ffc85a', 1 - k); } if (full) A.glow(c, 0, -97, 60, '#ffb04a', .6);
    for (let i = 0; i < 5; i++) { const k = (t * .22 + i / 5) % 1; A.puff(c, Math.sin(t * .7 + i * 2) * 16, -104 - k * 170, 18 + k * 44, full ? '#f2dcb4' : '#cfd8d4', .4 * (1 - k)); } c.restore();
  };
  // mağara ağzı; önünde durunca aşağı ok belirir
  D.kapi = (c, k, on) => { const z = M.zone(k.x), ic = L.oda_(k.x) !== L.odalar[0] && (z === 4 || z === 5); c.save(); c.translate(k.x, k.y + 4); kare(c, z, ic ? 'magarai' : 'magara'); c.restore(); if (z > 6 && z < 22 && D.kapiYazi) D.kapiYazi(c, k, esad(z, 'magara')); if (on) { const y = Math.round((k.y - 178 + Math.abs(Math.sin(A.time * 5)) * 10) / 2) * 2, x = Math.round(k.x / 2) * 2, R = [[-4, 0, 8, 16], [-12, 14, 24, 4], [-8, 18, 16, 4], [-4, 22, 8, 4]]; c.fillStyle = '#0a080f'; for (const r of R) c.fillRect(x + r[0] - 2, y + r[1] - 2, r[2] + 4, r[3] + 4); c.fillStyle = '#ffd070'; for (const r of R) c.fillRect(x + r[0], y + r[1], r[2], r[3]); } };
  // ───────── Gonca: bölüm sonunda bekler, yemek gelince sarılırlar ─────────
  // k: { x, y, st: 'bek' | 'sel' | 'kos' | 'saril', t, yon }
  const gonca = (c, n, kafa, uyu) => { // kafa: 0 gövde ve kolye, 1 kafa ve saçındaki
    let y = GY.gyer[n]; if (uyu && kafa === undefined) y = [y[0] + 3, y[1] + 4, .3 + Math.sin(A.time * 1.6) * .09, 'o']; const y_ = () => { c.save(); c.translate(y[0], y[1]); c.rotate(y[2]); }; if (kafa !== 1) { kare(c, V.kare.gonca && V.kare.gonca['e' + no('elbise') + '-' + n] ? 'gonca' : 'giysi', 'e' + no('elbise') + '-' + n); if (tak('taki')) { y_(); kare(c, 'giysi', tak('taki')); c.restore(); } } if (kafa !== 0) { y_(); kare(c, 'giysi', 'gk-' + y[3]); if (tak('sac')) kare(c, 'giysi', tak('sac')); c.restore(); }
  };
  M.gonca = gonca; M.kadin = (c, k) => {
    const t = A.time, i = say(4, k.st === 'kos' ? t * 3 : k.st === 'sel' ? t * 1.6 : k.st === 'saril' ? t * 1.1 : t * .7), n = k.st + i; c.save(); c.translate(k.x, k.y + 2); c.scale(k.yon, 1);
    if (k.st !== 'saril') gonca(c, n, undefined, k.uyu); else { // ikisi iç içe: Gonca'nın gövdesi, Zobu, kafalar, en öne Zobu'nun kolu
      const s = GY.syer[i], g = q => { c.save(); c.translate(26, 0); c.scale(-1, 1); gonca(c, n, q); c.restore(); }, z = f => { c.save(); c.translate(s[0], s[1]); c.rotate(s[2]); c.scale(1.2, 1.2); f(); c.restore(); };
      if (M.giy.sirt) z(() => kare(c, 'giysi', tak('sirt') + i)); g(0); kare(c, 'a' + no('ayak'), 'sar' + i); kare(c, 'p' + no('post'), 'sar' + i); g(1); z(() => { kare(c, 0, 'kafa-' + (i & 1 ? 'o' : 'm')); takilar(c); }); kare(c, 'giysi', GY.o['sk' + no('post')] ? 'sk' + no('post') : 'sarkol');
    }
    c.restore();
  };
  M.kalp = (c, x, y, b, a = 1) => { c.save(); c.globalAlpha *= a; c.translate(x, y); const u = 2 * Math.max(1, Math.round(b / 7)), K = ['.11.11.', '1221111', '1211111', '.11111.', '..111..', '...1...']; for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 0]]) K.forEach((q, j) => [...q].forEach((v, i) => { if (v !== '.') { c.fillStyle = ox || oy ? '#2a140f' : v === '2' ? '#ffd0d0' : '#ff4a5e'; c.fillRect((i - 3.5 + ox) * u, (j - 3 + oy) * u, u, u); } })); c.restore(); };
  // logo: taş harfler birer birer düşer. t: sahne süresi, b: büyütme
  M.logo = (c, x, y, t, b = 1) => { const H = ['G', 'U', 'M', 'B', 'U', 'R'], F = H.map(h => V.kare.ort['harf-' + h]), top = F.reduce((a, f) => a + f[2] + 1, 0) * U * b; let X = x - top / 2; H.forEach((h, i) => { const f = F[i], k = t - .15 - i * .13, d = k < .35 ? Math.max(0, 1 - (k / .35) ** 2) * 700 : 0, s = k > .35 && k < .65 ? Math.sin((k - .35) / .3 * Math.PI) * .14 : 0, w = k > .7 ? Math.round(Math.sin(t * 1.6 + i * .8) * 1.4) * 2 : 0; if (k > 0) { c.save(); c.translate(Math.round((X + f[5] * U * b) / 2) * 2, Math.round((y - d + w) / 2) * 2); c.scale(b * (1 + s), b * (1 - s)); kare(c, 0, 'harf-' + h); c.restore(); } X += (f[2] + 1) * U * b; }); };
  D.spring = (c, s) => { if (s.gizli) return; const k = s.t < .6 ? Math.sin(s.t * 30) * Math.exp(-s.t * 6) : 0; c.save(); c.translate(s.x, s.y + 3); c.scale(1 + k * .1, 1 - k * .22); kare(c, M.zone(s.x), 'davul'); c.restore(); };
  D.crack = (c, x, y) => { c.save(); c.translate((x + .5) * T, (y + 1) * T); if ((x + y) & 1) c.scale(-1, 1); kare(c, M.zone((x + .5) * T), 'catlak'); c.restore(); };
  D.plat = (c, x, y, w, kind, sh = 0) => {
    const z = M.zone(x + w / 2); c.save(); c.translate(x + w / 2 + sh, y); if (kind === 'cr') { kare(c, z, 'ufalan', w / (2 * T)); c.restore(); return; }
    const tv = L.ceil[Math.max(0, Math.min(L.W - 1, Math.floor((x + w / 2) / T)))], ip = tv ? Math.max(20, y - tv * T) : 1500; for (const X of [-w * .4, w * .4]) { c.fillStyle = '#2a140e'; c.fillRect(Math.round(X / 2) * 2 - 2, -ip, 6, ip); c.fillStyle = '#c79a5c'; c.fillRect(Math.round(X / 2) * 2, -ip, 2, ip); } kare(c, z, 'sal', w / (2 * T)); c.restore();
  };
})(globalThis.GB = globalThis.GB || {});
