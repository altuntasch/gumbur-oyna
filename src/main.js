// GÜMBÜR — ana döngü: girdi, kamera, parçacıklar, arayüz.
(function (G) {
  const { T, H, Art: A, Audio: S, Tema: TM, Piksel: PK, Kroki: KR, Dil } = G, M_ = Dil.s, $ = s => document.querySelector(s), cv = $('#cv'), ana = cv.getContext('2d', { alpha: false }), D = TM.A; let c = ana;
  const AD = { o: 'Zobu', k: 'Gonca' }; // kahraman ve onu bekleyen: adlar yalnız burada
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let sim = null, stage = 0, mode = 'title', VW = 1200, VH = 700, sc = 1, portrait = false, parts = [], shake = 0, slow = 0, iris = 0, irisDir = 0, irisCb = null, cam = { x: 0, y: 0 }, camMax = 0, last = 0, acc = 0, resultT = 0;

  // ── kayıt ──
  const KEY = 'gumbur-v1', SON = G.STAGES.length - 1; let save = { v: 4, open: 0, st: {}, m: true, s: true, story: 0, tema: 'boyali', can: 5, sopa: 'tokmak', sop: ['tokmak', 'kutuk', 'diken'], def: {}, cn: {}, kose: true, dil: /^tr/i.test(navigator.language || '') ? 'tr' : 'en' }; // can: kalan can, sop: haberi verilmiş sopalar, def: tadılan yemekler, cn: tahtadaki canı alınmış bölümler, kose: köşe krokisi açık mı, st[i].r: rozetler
  try { // v: 2 = 10 bölüm. Eski kayıtta 9 bölüm vardı, Derin Orman ayrı denemeydi (den)
    const k = JSON.parse(localStorage.getItem(KEY) || 'null'); if (k && !k.dil) k.dil = 'tr'; if (k && !k.v) { const es = [0, 1, 3, 4, 5, 6, 7, 8, 9], st = {}; for (const i in k.st || {}) if (es[i] != null) st[es[i]] = k.st[i]; if (k.den) st[2] = k.den; k.st = st; k.open = es[Math.min(8, k.open || 0)]; delete k.den; k.story = 0; k.v = 2; }
    if (k && k.v < 3) { k.tema = 'boyali'; k.v = 3; } if (k && k.v < 4) { k.can = Math.min(5, k.can || 5); k.v = 4; } // v: 3 = varsayılan görünüm yağlı boya, canlar ve sopalar geldi. v: 4 = canlar kıtlaştı
    save = Object.assign(save, k || {}); if (!TM.list.some(a => a[0] === save.tema)) save.tema = 'boyali'; if (!(save.can > 0)) save.can = 5; if (!TM.SOPALAR.includes(save.sopa)) save.sopa = 'tokmak'; if (!Array.isArray(save.sop)) save.sop = ['tokmak', 'kutuk', 'diken']; save.def = save.def || {}; delete save.ayak; save.ist = Object.assign(G.istYeni(save.st), save.ist); save.giy = save.giy || {}; for (const y in save.giy) if (!G.GIYIM[save.giy[y]] || G.GIYIM[save.giy[y]][2] !== y) delete save.giy[y]; save.cn = save.cn || {}; if (save.dev && !(G.STAGES[save.dev.i] && save.dev.y && save.dev.z)) delete save.dev;
    if (save.st[9]) save.open = Math.max(save.open, 10); // eskiden son bölüm onuncuydu
  } catch (e) { }
  const canavar = i => !!i && (i % 3 === 0 || i === SON); // tek ekranlık bölümler: üç canavar ve şölen
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { } };
  // müzik ve ses 0-4 arası; eski kayıtta açık/kapalıydı. Dil: ilk açılışta cihazın dili, eski oyuncuda Türkçe
  for (const q of ['m', 's']) save[q] = typeof save[q] === 'number' ? Math.max(0, Math.min(4, Math.round(save[q]))) : save[q] ? 4 : 0; const sesler = () => S.set({ m: save.m / 4, s: save.s / 4 }); sesler(); Dil.sec(save.dil);

  // ── metinler ──
  let touch = matchMedia('(pointer:coarse)').matches;
  const TIPS = {
    kayak: ['Kazan kendi kayar. Boşluk ile zıpla, sol ok frenler', 'Kazan kendi kayar. ZIPLA ile atla, sol ok frenler'], vurkay: ['Yoldakine X ile vur, çarpma', 'Yoldakine tokmakla vur, çarpma'], kirkay: ['Çatlak taşı kır, yoksa toslarsın', ''],
    zula: ['Gördüğün her şeye X ile vur, bazen boşluğa da', 'Gördüğün her şeye tokmakla vur, bazen boşluğa da'],
    move: ['Ok tuşlarıyla ya da A ve D ile koş', 'Soldaki oklarla koş'], jump: ['Boşluk ile zıpla. Basılı tutarsan daha yükseğe çıkarsın', 'ZIPLA tuşunu basılı tutarsan daha yükseğe çıkarsın'],
    hit: ['X ile tokmağı indir, hayvanı sersemlet', 'Tokmak tuşuyla hayvanı sersemlet'], bat: ['Sersemleyene bir daha vur, diğerlerinin üstüne uçsun', ''],
    break: ['Çatlak taşlar tokmakla kırılır', ''], slam: ['Havadayken aşağı + X: gümle ve yeri del', 'Havadayken aşağı ok ve tokmak: gümle, yeri del'],
    spike: ['Dikenlinin üstüne zıplama, tokmakla vur', ''], seed: ['Yılanın zehrine vurursan geri uçar', ''], bounce: ['Sersem hayvanın sırtından yükseğe zıplarsın', ''], boga: ['Boynuzlu başını eğince saldırır, üstünden atla', ''],
    ice: ['Buz kayar. Erken yavaşla', ''], crumble: ['Bu taşlar ufalanıyor, oyalanma', ''], icicle: ['Sarkıtlar altından geçince düşer', ''], geyser: ['Baca köpürünce bekle, sönünce geç', ''], raptor: ['Yırtıcıyı sersemlet, bir daha vurup diğerlerinin üstüne uçur', ''],
    kroki: ['M tuşu krokiyi açar: neresi kaldı, hangi mağara nereye çıkıyor', 'Köşedeki krokiye dokun: neresi kaldı, hangi mağara nereye çıkıyor'],
    kapi: ['Mağara ağzında aşağı oka bas, içeri gir', ''],
    gurgur: ['Dalgaların üstünden atla. Yorulunca vur. Tükürüğünü ona geri yolla', ''], buzdis: ['Koşunca üstünden atla, duvara toslayınca vur. Kartopunu geri yolla', ''], kozkanat: ['Dalışından kaç, gagası saplanınca vur. Ateşi iki kez geri yolla', ''],
    konuk: ['İki kez vur, sofradaki yerine uçsun. Tabakları kaptırma', ''], dede: ["Gonca'nın attığı yemeğe vur, Dağ Dede'ye uçsun", ''],
  };
  const STORY = {
    0: [AD.o + ' ile ' + AD.k, AD.k + ' bu akşam şölen veriyor. Yemekleri toplamak ' + AD.o + "'ya kaldı. Yolda yarısını kendisi yemezse herkese yetecek."],
    3: ['Küs kurbağa', 'Koca Gurgur şölene çağrılmadığına küsmüş, bataklığın yolunu kapatmış. ' + AD.o + ' gönül almayı bir tek tokmakla bilir.'],
    4: ['Bal karda', "Şölenin balı Kırağı Diyarı'nda. Mamut Buzdiş balın başına oturmuş, paylaşmaya hiç niyeti yok."],
    7: ['Kazan uçtu!', "Şölen tam hazırdı. Közkanat dolu kazanı kaptığı gibi Kor Dağı'na uçtu. " + AD.o + ' hâlâ aç, peşinden koşuyor.'],
    10: ['Kazan kaydı!', 'Kazan geri alındı, eve az kaldı. Derken ayakları kaydı! ' + AD.o + ' ile ' + AD.k + ' kazanın içinde, dağdan aşağı. Közkanat da utandı, dökülenleri topluyor.'],
    11: ['Büyük şölen', "Kokuyu duyan herkes Nar Vadisi'ne koştu. " + AD.o + "'nun işi zor: herkesi yerine oturtacak, tabakları koruyacak. Uzaktan da güm güm ayak sesleri geliyor."],
  };
  const PRIZE = { 3: 'Gurgur sofraya oturdu', 6: 'Buzdiş bal getirdi', 9: 'Közkanat kazanı geri verdi', 10: 'Kazan eve vardı', 11: 'Herkes doydu!' };
  const SON_SOZ = ["Bu kez yemeği ben getirdim!", 'Son lokma senin olsun', 'Yaşasın şölen!', 'Çıt', 'Çıt çıt!', 'Baba?', 'Ha?!', 'Devam edecek...', 'Yuppi!'];
  // ── sopalar ── yalnız görünüş: hepsi aynı kuvvette. k: açılma koşulu, ses: vuruş sesi
  const SOPA = {
    tokmak: ['Taş tokmak', 'Zobu ile yaşıt', '#fff0c8', 'tas'], kutuk: ['Kütük sopa', 'Ormandan, bedava', '#e8c890', 'tahta'], diken: ['Dikenli sopa', 'Mağara adamının klasiği', '#fff0c8', 'tahta'],
    kemik: ['Koca kemik', 'Sahibi aramıyor', '#ffffff', 'kemik', ['bol', 0]], but: ['Koca but', 'Vururken yeme', '#ffb070', 'yumus', ['puan', 40000]], mantar: ['Zehirsiz mantar', 'Galiba zehirsiz', '#ff9a88', 'yumus', ['gun', 5]],
    oklava: ['Gonca\'nın oklavası', 'Ödünç, haberi yok', '#ffe0a4', 'tahta', ['tat', 20]], terlik: ['Uçan terlik', 'Hedefini hep bulur', '#9ac4ff', 'terlik', ['puan', 120000]], balik: ['Buz gibi balık', 'Gurgur hediye etti', '#a4e0ff', 'yumus', ['bol', 3]],
    dis: ['Mamut dişi', 'Buzdiş yenisini çıkardı', '#fff0d2', 'kemik', ['bol', 6]], kaktus: ['Kaktüs', 'Tutacak yerini bulana aşk olsun', '#a8f08a', 'yumus', ['gun', 12]], tava: ['Yumurtalı tava', 'Yumurta hiç düşmüyor', '#ffe07a', 'tava', ['tat', 40]],
    buz: ['Buz sarkıtı', 'Eritmeden kullan', '#d8f8ff', 'buz', ['bol', 5]], kor: ['Kor topuz', 'Közkanat\'ın yuvasından', '#ff9a4a', 'tas', ['bol', 9]], altin: ['Altın tokmak', 'Şölenin kralına', '#ffe87a', 'altin', ['gun', 21]],
  };
  // yemek adları: defterde ve ilk tadışta yazar
  const YEMEK = { nar: 'Nar', elma: 'Elma', uzum: 'Üzüm', cilek: 'Çilek', kiraz: 'Kiraz', muz: 'Muz', portakal: 'Portakal', ananas: 'Ananas', karpuz: 'Karpuz', domates: 'Domates', patlican: 'Patlıcan', havuc: 'Havuç', misir: 'Mısır', mantar: 'Mantar', bugday: 'Buğday', bal: 'Bal', peynir: 'Peynir', yumurta: 'Yumurta', balik: 'Balık', but: 'But', simit: 'Simit', cay: 'Çay', ayran: 'Ayran', corba: 'Çorba', lahmacun: 'Lahmacun', pide: 'Pide', doner: 'Döner', kebap: 'Şiş kebap', kofte: 'Köfte', manti: 'Mantı', dolma: 'Dolma', pilav: 'Pilav', kunefe: 'Künefe', baklava: 'Baklava', lokum: 'Lokum', pizza: 'Pizza', burger: 'Hamburger', sosisli: 'Sosisli', patates: 'Patates kızartması', taco: 'Taco', sushi: 'Suşi', ramen: 'Ramen', kruvasan: 'Kruvasan', krep: 'Krep', kurabiye: 'Kurabiye', donut: 'Donut', pasta: 'Pasta', dondurma: 'Dondurma', devkarpuz: 'Dev karpuz', devdonut: 'Dev donut', devpizza: 'Dev pizza', devburger: 'Dev hamburger', devbaklava: 'Bir tepsi baklava', devdoner: 'Dev döner', devbut: 'Dev but', devpasta: 'Üç katlı pasta' };
  const nk = Dil.sayi, toplam = () => Object.values(save.st).reduce((a, b) => a + (b.p || 0), 0), gunler = () => Object.values(save.st).reduce((a, b) => a + (b.s || 0), 0), tatlar = () => Object.keys(save.def).filter(k => YEMEK[k]).length;
  const GIY = G.GIYIM, GIYK = Object.keys(GIY), giyAcik = () => GIYK.filter(acikMi).length, acikMi = k => { const q = (SOPA[k] || GIY[k])[4]; return !q || (q[0] in save.ist ? save.ist[q[0]] >= q[1] : q[0] === 'bol' ? !!save.st[q[1]] : { puan: toplam, gun: gunler, tat: tatlar }[q[0]]() >= q[1]); };
  const SAYAC = { zip: '{0} kez zıpla ({1})', yol: '{0} metre koş ({1})', ser: '{0} hayvan sersemlet ({1})', bay: '{0} kez bayıl ({1})', dus: '{0} kez çukura düş ({1})', zul: '{0} saklı yemek yeri bul ({1})', vur: '{0} kez sopa savur ({1})', sar: "Gonca'ya {0} kez sarıl ({1})", yem: '{0} yemek ye ({1})' };
  const kosul = k => { const q = (SOPA[k] || GIY[k])[4]; return SAYAC[q[0]] ? M_(SAYAC[q[0]], nk(q[1]), nk(Math.floor(save.ist[q[0]]))) : q[0] === 'bol' ? (canavar(q[1]) && q[1] < 10 ? M_(BN[G.buildStage(q[1]).boss.type] + (q[1] === 6 ? "'i" : "'" + (q[1] === 3 ? 'u' : 'ı')) + ' yen') : M_('{0} bölümünü bitir', G.STAGES[q[1]].name)) : q[0] === 'puan' ? M_('Toplam {0} puan topla ({1})', nk(q[1]), nk(toplam())) : q[0] === 'gun' ? M_('{0} güneş taşı bul ({1})', q[1], gunler()) : M_('{0} çeşit yemek tat ({1})', q[1], tatlar()); };
  const BN = { gurgur: 'Gurgur', buzdis: 'Buzdiş', kozkanat: 'Közkanat', dede: 'Dağ Dede' };

  // ── girdi ──
  const key = {}, inp = { l: 0, r: 0, d: 0, j: 0, h: 0, jp: 0, hp: 0 }, tch = {};
  const MAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowDown: 'd', KeyS: 'd', ArrowUp: 'j', KeyW: 'j', Space: 'j', KeyZ: 'j', KeyX: 'h', KeyJ: 'h', KeyK: 'h', ControlLeft: 'h', Enter: 'h' };
  addEventListener('keydown', e => {
    S.start(); document.body.classList.add('klv');
    if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'play') pause(); else if (mode === 'paused') resume(); else if (mode === 'dolap' || mode === 'defter' || mode === 'kroki' || mode === 'ayar' || mode === 'duvar') kapat(); return; }
    if (e.code === 'KeyM') { if (mode === 'play') kroki('play'); else if (mode === 'kroki') kapat(); return; }
    if ((mode === 'dolap' || mode === 'defter') && e.code.startsWith('Arrow')) { const N = [...$(mode === 'dolap' ? '#dizi' : '#ddizi').children], i = N.indexOf(document.activeElement), en = N.findIndex(n => n.offsetTop > N[0].offsetTop), h = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -en, ArrowDown: en }[e.code]; e.preventDefault(); const n = N[i < 0 ? 0 : i + h]; if (n) { n.focus(); if (mode === 'dolap' && sekme !== 'sopa') giyBak(n.dataset.k); else n.click(); } else if (h > 0) $(mode === 'dolap' ? '#dgeri' : '#egeri').focus(); return; }
    if (mode === 'map' && MAP[e.code] && e.target.tagName !== 'BUTTON') { const k = MAP[e.code]; e.preventDefault(); if (e.repeat) return; if (k === 'l' || k === 'r') sec(hedef + (k === 'l' ? -1 : 1)); else if (k !== 'd') oyna(); return; }
    if (mode === 'map' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) { e.preventDefault(); sec(hedef + (e.code === 'ArrowLeft' ? -1 : 1)); return; }
    if (mode !== 'play') return;
    const k = MAP[e.code]; if (!k) return; e.preventDefault(); if (e.repeat) return; key[e.code] = k; if (k === 'j') inp.jp = 1; if (k === 'h') inp.hp = 1; if (touch) { touch = false; ui(); }
  });
  addEventListener('keyup', e => { delete key[e.code]; });
  addEventListener('blur', () => { for (const k in key) delete key[k]; if (mode === 'play') pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pause(); S.pause(document.hidden); });
  const TB = { tl: 'l', tr: 'r', td: 'd', tj: 'j', th: 'h' };
  function readTouches(e) {
    if (mode !== 'play') return; if (e.target.closest && e.target.closest('button')) return;
    e.preventDefault(); if (!touch) { touch = true; ui(); }
    const was = { ...tch }; for (const k in tch) delete tch[k];
    for (const t of e.touches) { let best = null, bd = 74; for (const id in TB) { const r = $('#' + id).getBoundingClientRect(), d = Math.hypot(t.clientX - r.x - r.width / 2, t.clientY - r.y - r.height / 2); if (d < bd) { bd = d; best = TB[id]; } } if (best) tch[best] = 1; }
    if (tch.j && !was.j) inp.jp = 1; if (tch.h && !was.h) inp.hp = 1;
    for (const id in TB) $('#' + id).classList.toggle('dn', !!tch[TB[id]]);
  }
  for (const ev of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) document.addEventListener(ev, readTouches, { passive: false });
  for (const ev of ['touchend', 'pointerup', 'click']) addEventListener(ev, () => S.start(), { capture: true, passive: true }); // iPhone sese parmak kalkınca izin verir
  addEventListener('pointerdown', () => { S.start(); document.body.classList.remove('klv'); }); addEventListener('contextmenu', e => e.preventDefault());
  let padWas = {};
  function readInput() {
    for (const k of ['l', 'r', 'd', 'j', 'h']) inp[k] = tch[k] ? 1 : 0; for (const x in key) inp[key[x]] = 1;
    const p = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean);
    if (p) { const b = i => p.buttons[i] && p.buttons[i].pressed, ax = p.axes[0] || 0, ay = p.axes[1] || 0; if (b(14) || ax < -.4) inp.l = 1; if (b(15) || ax > .4) inp.r = 1; if (b(13) || ay > .5) inp.d = 1; const j = b(0), h = b(2) || b(1); if (j) inp.j = 1; if (h) inp.h = 1; if (j && !padWas.j) inp.jp = 1; if (h && !padWas.h) inp.hp = 1; padWas = { j, h }; }
  }

  // ── görünüm ──
  const ucan = () => !!sim && !!sim.L.boss && /kozkanat|dede/.test(sim.L.boss.type); let ucanda = false; // havadaki canavar ekranda kalsın: kamera uzak ve yukarı bakar
  function resize() {
    ucanda = ucan();
    const w = innerWidth, h = innerHeight, as = w / h, d = devicePixelRatio || 1; portrait = as < .95;
    if (portrait) { VW = 720; VH = VW / as; } else { VH = h < 480 && !ucan() ? 620 : 700; VW = VH * as; if (VW > 1560) { VW = 1560; VH = VW / as; } if (VW < 760) { VW = 760; VH = VW / as; } }
    // ekran pikselinin tam katı: her oyun pikseli aynı boyda
    const n = Math.max(1, Math.round(h * d * PK.U / VH)), lw = Math.ceil(w * d / n), lh = Math.ceil(h * d / n); PK.boyut(lw, lh); c = PK.c; cv.width = lw; cv.height = lh; cv.style.cssText = `width:${lw * n / d}px;height:${lh * n / d}px`; VW = lw * PK.U; VH = lh * PK.U; sc = 1 / PK.U; document.documentElement.style.setProperty('--u', (h > 1000 && w > 1000 ? 3 : 2) + 'px'); document.documentElement.style.setProperty('--z', h > 1000 && w > 1000 ? 3 : 2);
    camMax = H * T + (portrait ? Math.max(250, VH * .2) : 0) - VH;
  }
  addEventListener('resize', () => { resize(); cam.snap = 1; });

  // ── parçacıklar: duman, kıvılcım, taş kırığı ──
  const P = (x, y, o) => { if (parts.length < 260) parts.push({ x, y, vx: 0, vy: 0, g: 0, r: 6, life: .5, t: 0, col: '#fff', k: 'puff', a: 0, va: 0, ...o }); };
  const R = (a, b) => a + Math.random() * (b - a), th = () => TM.renk(sim.p.x);
  const burst = (x, y, n, sp, o) => { for (let i = 0; i < n; i++) { const a = R(0, 6.28), v = R(.3, 1) * sp; P(x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .3, a, va: R(-9, 9), ...o, r: (o.r || 6) * R(.6, 1.3), life: (o.life || .5) * R(.7, 1.2) }); } };
  const dust = (x, y, n, sp = 130, r = 20) => { for (let i = 0; i < n; i++) { const d = i & 1 ? 1 : -1; P(x + d * R(4, 18), y - 5, { vx: d * R(.3, 1) * sp, vy: -R(8, 60), r: R(.6, 1.2) * r, life: R(.5, .95), col: th().dust, al: .42 }); } };
  const sparks = (x, y, n, sp, col, dir = 0) => { for (let i = 0; i < n; i++) { const a = dir ? (dir > 0 ? 0 : Math.PI) + R(-.9, .7) : R(0, 6.28), v = R(.35, 1) * sp; P(x, y, { k: 'spark', vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, g: 900, r: R(1.2, 2.6), life: R(.2, .5), col }); } };
  const shards = (x, y, n, sp, cols, r = 8) => { for (let i = 0; i < n; i++) { const a = R(0, 6.28), v = R(.3, 1) * sp; P(x + R(-14, 14), y + R(-14, 14), { k: 'rock', vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .5, g: 1600, r: R(.4, 1.2) * r, life: R(.5, .9), a, va: R(-12, 12), col: cols[i % cols.length] }); } };
  const txt = (x, y, t, col = '#f6dfb0', size = 24) => P(x, y, { k: 'txt', s: Array.isArray(t) ? M_(...t) : M_(t), col, vy: -52, life: 1.15, r: size });
  const ring = (x, y, r, col = '#fff') => P(x, y, { k: 'ring', r, life: .32, col });
  const quake = v => { if (!calm) shake = Math.max(shake, v); };
  const drops = (x, y, n, sp) => { const col = TM.renk(x).su, z = TM.zone(x); for (let i = 0; i < n; i++) P(x + R(-20, 20), y, { k: z === 1 || z === 6 ? 'ember' : 'dot', vx: R(-.3, .3) * sp, vy: -R(.3, 1) * sp, g: 1500, r: R(2, 5), life: R(.5, .9), col }); };
  const HAM = ['Ham!', 'Hart!', 'Kıtır!', 'Nam nam!', 'Löp!'], SOZ = { cay: 'Hüüüp!', simit: 'Çıtır çıtır!', karpuz: 'Şap şup!', baklava: 'Oooh!', but: 'Hart hurt!', yumurta: 'Lüp!', balik: 'Kılçıklı!', bal: 'Mmmm!' };
  const KIRINTI = { nar: ['#a82a22', '#d93a40'], mantar: ['#d8a06a', '#e6d8bd'], bal: ['#ffca58', '#f7b437'], but: ['#a8622a', '#e6d0a0'], yumurta: ['#e9dfc6', '#5f7a4a'], karpuz: ['#d0302a', '#2f6a22', '#14100c'], simit: ['#c4853c', '#f0dca0'], baklava: ['#e0a040', '#7a9a30'], balik: ['#4a9ad8', '#fff0dc'], bugday: ['#ffc83a', '#d8901c'], cay: ['#c2501a', '#e88a3a'] }; { const K = [['elma domates cilek kiraz sosisli', '#e2382e', '#ff9a70'], ['portakal havuc misir muz ananas patates', '#ffb02e', '#ffe07a'], ['uzum patlican', '#8a48c8', '#c88af0'], ['dolma', '#6a9a38', '#b4f07a'], ['ayran manti pilav sushi', '#ffffff', '#d8c8b0'], ['donut lokum pasta devdonut devpasta', '#ff7ab0', '#ffe0a8'], ['kebap kofte doner burger devburger devdoner devbut', '#a8522a', '#6abf3a']]; for (const [k, a, b] of K) for (const q of k.split(' ')) KIRINTI[q] = [a, b]; }
  const kirinti = k => KIRINTI[k] || ['#e0a040', '#ffe0a0'], SOZ2 = { corba: 'Hüüüp!', cay: 'Hüüüp!', ayran: 'Lıkır lıkır!', kebap: 'Acılı!', dondurma: 'Beynim dondu!', kunefe: 'Oooh, peynir uzadı!', lahmacun: 'Dürüm yapsana!', ramen: 'Fıışşt!', pizza: 'Uzuyor uzuyor!', portakal: 'Ekşi!', cilek: 'Mis!', elma: 'Kırt!', havuc: 'Kıtır!' }, DEVSOZ = ['Hart!', 'Hurt!', 'Ham!', 'Löp!', 'Geğğ!'];
  const soz = q => { for (const t of parts) if (t.soz) t.life = 0; txt(sim.p.x, sim.p.y - 146, q, '#ffe6b0', 26); parts[parts.length - 1].soz = 1; };
  const tat = k => { if (save.def[k] || !YEMEK[k]) return false; save.def[k] = 1; store(); txt(sim.p.x, sim.p.y - 176, ['Yeni tat: {0}', YEMEK[k]], '#ffd070', 28); S.play('yenitat'); return true; };
  // güçler: ad, ışık, yazı rengi, ilk söz, açıklama
  const GUC = { biber: ['Acı biber', '#ff6a2a', '#ffb050', 'Yandım anam!', 'Hızlısın, kimse dokunamaz'], pazi: ['Dev sopa', '#6ac8ea', '#b4ecff', 'Sopa büyüdü!', 'Bir vuruşta uçurur'], tuy: ['Kuş tüyü', '#b0a0ff', '#d8d0ff', 'Kuş gibisin!', 'Havada bir daha zıpla'] };
  const FX = {
    jump: e => dust(e.x, e.y, 3, 70, 14), land: e => { if (e.v > 500) dust(e.x, e.y, 5, 130, 17); }, slam: e => { quake(e.big ? 20 : 12); dust(e.x, e.y, e.big ? 18 : 12, e.big ? 460 : 340, e.big ? 44 : 30); shards(e.x, e.y - 6, e.big ? 12 : 7, 420, th().chip, 7); },
    stun: e => { sparks(e.x, e.y, 9, 420, '#ffe6b0'); dust(e.x, e.y, 4, 120, 18); quake(5); }, bat: e => { sparks(e.x, e.y, 16, 760, '#fff0c8', e.dir); ring(e.x, e.y, 70, '#fff0c8'); dust(e.x, e.y, 5, 200, 22); quake(10); },
    combo: e => { if (e.n > 1) txt(e.x, e.y - 8, ['{0} kat', e.n], e.n > 3 ? '#ff9a5a' : '#ffe0a0', 26 + Math.min(5, e.n) * 4); }, stomp: e => dust(e.x, e.y, 5, 140), boing: e => { dust(e.x, e.y, 6, 200, 18); }, spring: e => { dust(e.x, e.y - 34, 7, 190, 16); ring(e.x, e.y - 36, 70, '#e8d0a0'); },
    eat: e => { sparks(e.x, e.y, 6, 200, '#ffe2a0'); shards(e.x, e.y, 5, 190, kirinti(e.kind), 4); P(e.x + R(-8, 8), e.y - 26, { k: 'txt', s: '+' + e.s, col: ['', '#fff6dc', '#ffe0a0', '#ffb050', '#ff7a5a'][e.m], vy: -74, life: .7, r: e.s >= 1000 ? 32 : 20 }); if (tat(e.kind)) return; const s = SOZ2[e.kind] || SOZ[e.kind]; if (Math.random() < (s ? .3 : .12) && !parts.some(q => q.k === 'txt' && q.soz)) soz(s || HAM[Math.random() * HAM.length | 0]); },
    isir: e => { shards(e.x, e.y - 40, 14, 420, kirinti(e.kind), 9); quake(5); ring(e.x, e.y, 90, '#ffe6b0'); txt(e.x + R(-60, 60), e.y - 70 - e.n * 16, '+' + e.s, '#ffd070', 26); soz(DEVSOZ[e.n - 1]); }, ziyafet: e => { quake(12); ring(e.x, e.y + 60, 220, '#ffd070'); sparks(e.x, e.y + 60, 30, 620, '#ffe6a0'); txt(e.x, e.y - 46, ['{0} bitti!', YEMEK[e.kind]], '#ffd070', 34); tat(e.kind); }, devdus: e => { quake(11); dust(e.x, e.y, 14, 360, 34); },
    kat: e => { txt(e.x, e.y - 20, ['Puan x{0}', e.m], ['', '', '#ffe0a0', '#ffb050', '#ff7a5a'][e.m], 34); }, can: e => { if (e.odul) { save.cn[stage] = 1; store(); } ring(e.x, e.y + 60, 190, '#9af07a'); sparks(e.x, e.y + 60, 30, 560, '#d8ffb0'); txt(e.x, e.y - 34, '1 can kazandın!', '#b4f07a', 34); }, tamkalp: e => { ring(e.x, e.y, 130, '#ff8a9a'); txt(e.x, e.y - 34, 'Kalpler tamam', '#ff9aa8', 28); }, torba: e => { shards(e.x, e.y, 16, 480, ['#ffc02a', '#fff4a0', '#c87a14'], 8); txt(e.x, e.y - 30, '+' + nk(e.s), '#ffd070', 34); },
    guc: e => { ring(e.x, e.y + 60, 200, GUC[e.g][1]); sparks(e.x, e.y + 60, 26, 560, GUC[e.g][2]); quake(6); txt(e.x, e.y - 40, GUC[e.g][3], GUC[e.g][2], 34); if (GUC[e.g][4]) txt(e.x, e.y - 6, GUC[e.g][4], '#fff6dc', 24); }, gucbitti: e => txt(e.x, e.y, ['{0} bitti', GUC[e.g][0]], '#e6d8bd', 22), cift: e => { for (let i = 0; i < 9; i++) P(e.x + R(-24, 24), e.y - R(0, 30), { k: 'tuy', vx: R(-90, 90), vy: R(10, 120), g: -60, r: R(4, 8), life: R(.5, 1), a: R(0, 6), va: R(-5, 5), col: '#fff4e0' }); ring(e.x, e.y, 60, '#d8d0ff'); }, bitti: () => bitti(),
    patla: e => { quake(20); ring(e.x, e.y, 190, '#ffb050'); dust(e.x, e.y + 20, 12, 420, 44); shards(e.x, e.y, 18, 620, ['#3a2c44', '#ff7a2a', '#ffc04a'], 10); for (let i = 0; i < 16; i++) P(e.x, e.y, { k: 'ember', vx: R(-360, 360), vy: R(-420, 80), r: R(4, 9), life: R(.4, .8), col: '#ff8a2e' }); txt(e.x, e.y - 60, 'BUM!', '#ffb050', 36); }, fitil: e => txt(e.x, e.y - 30, 'Tısss', '#ffb050', 22), vrak: e => txt(e.x, e.y - 30, 'Vrak!', '#ffe07a', 20), vik: e => txt(e.x, e.y - 20, 'Vik!', '#d8f0ff', 20), hihi: e => txt(e.x, e.y - 24, 'Hi hi hi!', '#ffb078', 24), kay: e => dust(e.x, e.y, 6, 200, 18), sicra: e => dust(e.x, e.y, 3, 90, 13), ip: () => { },
sun: e => { sparks(e.x, e.y, 26, 520, '#ffd070'); ring(e.x, e.y, 130, '#ffd070'); txt(e.x, e.y - 34, ['Güneş taşı {0}/3', e.n], '#ffd98a', 28); }, secret: e => { txt(e.x, e.y - 26, 'Gizli yemek!', '#ffe6b0', 24); sparks(e.x, e.y, 10, 260, '#ffe6b0'); },
    crack: e => { shards(e.x, e.y, 13, 460, th().chip, 12); dust(e.x, e.y + 10, 6, 130, 28); quake(6); }, clank: e => sparks(e.x, e.y, 9, 420, '#ffdca0'), tink: e => { sparks(e.x, e.y, 12, 480, '#dcecf4'); }, hurt: e => { if (sim.L.kayak) { const Y = ['nar', 'but', 'simit']; for (let i = 0; i < 3; i++) atis.push({ kind: Y[i], x0: sim.p.x, y0: sim.p.y - 100, x1: tk.x + sim.p.vx * .5, y1: tk.y - 40, t: -i * .1 }); txt(tk.x + 60, tk.y - 110, 'Dökülen bende!', '#ffb078', 22); } quake(12); sparks(e.x, e.y, 10, 420, '#ff6a4a'); dust(e.x, e.y, 4, 120); }, die: () => quake(14),
    splash: e => drops(e.x, e.y, 20, 640), blip: e => drops(e.x, e.y, 7, 340), warp: e => dust(e.x, e.y, 6, 120, 26), respawn: () => { parts.length = 0; cam.snap = 1; iris = 0; irisDir = 1; }, cp: e => { if (mode === 'play') { save.dev = sim.durum(); store(); } for (let i = 0; i < 22; i++) P(e.x + R(-16, 16), e.y - 70, { k: 'ember', vx: R(-70, 70), vy: -R(60, 260), r: R(2, 5), life: R(.6, 1.3), col: '#ffa040' }); txt(e.x, e.y - 100, 'Ateş yandı, kaydedildi', '#ffd98a', 24); },
    crumble: e => { shards(e.x, e.y + 10, 9, 190, th().chip, 9); dust(e.x, e.y + 12, 5, 90, 24); }, shatter: e => shards(e.x, e.y, 12, 380, ['#dff4fa', '#8fb8c8', '#ffffff'], 7), pop: e => { if (e.kind === 'ates') for (let i = 0; i < 9; i++) P(e.x, e.y, { k: 'ember', vx: R(-190, 190), vy: R(-190, 90), r: R(3, 6), life: .5, col: '#ff8a2e' }); else shards(e.x, e.y, 7, 260, { kartopu: ['#ffffff', '#c4dce4'], sarkit: ['#dff4fa', '#8fb8c8'] }[e.kind] || ['#b8c85a', '#5f7024'], 5); },
    poof: e => dust(e.x, e.y + 14, 9, 150, 30), thud: e => { dust(e.x, e.y, 6, 220, 22); quake(e.big ? 9 : 4); }, wake: e => txt(e.x, e.y - 14, 'Grrr!', '#ff9a7a', 20), atla: e => dust(e.x, e.y + 38, 3, 110, 14), kask: e => { txt(e.x, e.y - 34, 'Tonk!', '#ffe6b0', 28); sparks(e.x, e.y, 12, 420, '#ffe6b0', e.dir); quake(5); P(e.x, e.y - 6, { k: 'tencere', vx: e.dir * 320, vy: -520, g: 1600, a: 0, va: e.dir * 11, life: 1.1 }); }, snort: e => { for (let i = 0; i < 5; i++) P(e.x + R(30, 46) * Math.sign(sim.p.x - e.x), e.y + 14, { vx: R(20, 90) * Math.sign(sim.p.x - e.x), vy: R(-20, 30), r: 15, life: .5, col: '#e8dcc8', al: .4 }); }, charge: e => dust(e.x, e.y, 9, 260, 30), roar: () => quake(14),
    bosshit: e => { sparks(e.x, e.y, 26, 900, '#fff0c8', e.dir); ring(e.x, e.y, 120, '#fff0c8'); dust(e.x, e.y, 7, 240, 30); quake(16); if (e.top) txt(e.x, e.y - 40, 'Bir daha!', '#ffe6a0', 34); }, daze: e => txt(e.x, e.y - 40, 'Şimdi!', '#ffe6a0', 34), bossdie: () => { slow = 1.1; quake(26); }, heal: e => txt(e.x, e.y, 'Güç buldun', '#f0b48a', 22), quota: e => { txt(e.x, e.y - 26, 'Bu kadar yemek yeter!', '#ffd98a', 26); { TM.gegir = A.time; S.play('gegir'); quake(12); txt(e.x + sim.p.face * 60, e.y + 20, 'GEĞĞĞRK!', '#d8e68a', 40); for (let i = 0; i < 7; i++) P(e.x + sim.p.face * 30, e.y + 34, { vx: sim.p.face * R(90, 260), vy: R(-50, 30), r: R(14, 26), life: R(.6, 1.1), col: '#b9c46a', al: .45 }); } }, need: e => txt(e.x, e.y, ['{0} yemek daha lazım', e.n], '#f6e6c8', 28),
    // komik bölümler: her şeye vurulur, her yemeğe bir söz düşer
    zula: e => { dust(e.x, e.y + 20, 4, 150, 20); shards(e.x, e.y, 5, 300, e.tip === 'cali' || e.tip === 'agac' ? ['#3d5a22', '#6b8a34', '#28401a'] : e.tip === 'gizli' ? ['#ffe6b0', '#ffd070'] : th().chip, 7); quake(4); if (e.tip === 'gizli') { txt(e.x, e.y - 40, 'Aha!', '#ffe6b0', 30); ring(e.x, e.y, 90, '#ffe6b0'); } },
    zpatla: e => { dust(e.x, e.y + 16, 12, 260, 34); shards(e.x, e.y, 18, 520, e.tip === 'gizli' ? ['#ffe6b0', '#ffd070', '#fff6da'] : th().chip, 12); quake(9); ring(e.x, e.y, 110, '#ffe6b0'); txt(e.x, e.y - 50, e.tip === 'gizli' ? 'Aha!' : 'Güm!', '#ffe6b0', 32); },
    zbos: e => { dust(e.x, e.y, 2, 90, 14); const s = M_('Tak tak. Kimse yok'); if (!parts.some(q => q.s === s)) txt(e.x, e.y - 40, 'Tak tak. Kimse yok', '#e6d8bd', 20); }, davul: e => ring(e.x, e.y, 60, '#e8d0a0'), tas: e => sparks(e.x, e.y, 7, 300, '#ffdca0'), sek: e => { if (e.v > 300) dust(e.x, e.y, 2, 70, 11); },
    tonk: e => { txt(e.x, e.y - 44, 'Tonk!', '#ffe6b0', 32); sparks(e.x, e.y, 10, 300, '#ffe6b0'); quake(7); }, koca: e => { txt(e.x, e.y - 30, 'Koca but! +500', '#ffd070', 36); ring(e.x, e.y + 40, 150, '#ffd070'); },
    kapi: e => { dust(e.x, e.y, 5, 90, 18); irisDir = -1; iris = 1; irisCb = null; }, kapi2: e => { parts.length = 0; cam.snap = 1; irisDir = 1; iris = 0; const z = TM.zone(e.x); if (z === 4 || z === 5) txt(e.x + 40, e.y - 150, 'Vay canına!', '#ffe6b0', 26); },
    // Büyük Şölen
    dalgaK: e => txt(e.x, e.y, e.n > 2 ? 'Son konuklar!' : e.n > 1 ? 'Daha geliyorlar!' : 'Konuklar geldi!', '#ffe6a0', 34), kap: e => { txt(e.x, e.y - 30, 'Kaptım!', '#ff9a7a', 26); quake(4); }, geri: e => { txt(e.x, e.y - 40, 'Tabak kurtuldu', '#b4f07a', 24); ring(e.x, e.y, 70, '#b4f07a'); }, yiyor: e => { txt(e.x, e.y - 24, 'Nam nam!', '#ffe6b0', 22); shards(e.x, e.y + 30, 6, 160, ['#ffc04a', '#a8522a'], 5); },
    otur: e => { dust(e.x, e.y + 60, 6, 160, 20); sparks(e.x, e.y, 10, 300, '#ffe6b0'); txt(e.x, e.y - 30, 'Afiyet olsun!', '#ffe6b0', 22); }, bosaldi: e => { txt(e.x, e.y, 'Sofra boş kaldı!', '#ff9a7a', 34); quake(14); }, gumgum: e => { txt(e.x, e.y, 'Güm... Güm...', '#ffb078', 36); }, acim: e => txt(e.x, e.y, 'Bana da bir tabak var mı?', '#ffe6b0', 28),
    atti: () => { es.at = .5; }, yedi: e => { txt(e.x, e.y - 40, 'Ham! Misafirindi o', '#ffe6b0', 24); }, besle: e => { ring(e.x, e.y, 120, '#ffd070'); sparks(e.x, e.y, 18, 420, '#ffe6a0'); shards(e.x, e.y, 10, 300, kirinti(e.ad), 7); txt(e.x, e.y - 60, ['{0} tabak', e.n], '#ffd070', 32); quake(6); }, doydu: e => { txt(e.x, e.y, 'Ellerine sağlık!', '#ffe6b0', 34); },
    win: () => { if (stage === SON) return finalBasla(); resultT = 6; kosus(); },
  };
  // ── Gonca ── bölüm sonunda bekler; yemek gelince koşar, sarılırlar. Kuralları etkilemez.
  let es = null, atis = [], tk = { x: 0, y: 0 }, kz = null, fin = null; // tk: peşten uçan Közkanat, kz: yolun sonunda duran kazan, fin: son sahne
  function kayakAdim(dt) { // Közkanat arkadan gelir; dökülenleri toplar
    const p = sim.p, X = Math.max(p.x - 250, cam.x + 70), Y = Math.max(cam.y + 215, sim.L.gy(p.x) < 1e4 ? sim.L.gy(p.x) - 190 : tk.y) + Math.sin(A.time * 2.4) * 18; if (!tk.x || Math.abs(tk.x - X) > 900) Object.assign(tk, { x: X, y: Y }); tk.x += (X - tk.x) * Math.min(1, dt * 4); tk.y += (Y - tk.y) * Math.min(1, dt * 2.5);
    if (!sim.done && p.ground && Math.abs(p.vx) > 420 && Math.random() < dt * 26) dust(p.x - 40, p.y, 1, 90, 15); const a = p.ground ? slope(p.x) : Math.max(-.35, Math.min(.35, p.vy / 2600)); tk.a = (tk.a || 0) + (a - (tk.a || 0)) * Math.min(1, dt * 12);
  }
  function kadinKoy() { const g = sim.L.goal; atis = []; fin = kz = null; tk.x = 0; TM.uyut = false; if (sim.solen) { es = { x: sim.solen.m - 330, y: sim.L.gy(sim.solen.m), st: 'bek', yon: 1, t: 0, n: 1 }; return; } es = g && !sim.L.kayak ? { x: g.x + 128, y: 0, st: 'bek', yon: -1, t: 0, n: 0 } : null; if (es) es.y = sim.L.gy(es.x); }
  function kosus() { // kazandı: erzak kazana uçar, kadın koşar
    const p = sim.p, g = sim.L.goal; if (sim.L.kayak) { kz = { x: p.x, y: p.y, a: tk.a || 0 }; sim.yuru = Math.min(p.x + 170, sim.L.W * 64 - 70); es = { x: p.x + 6, y: p.y, yon: 1, n: 0 }; } if (!es) { const y = p.x - cam.x > VW * .55 ? -1 : 1; es = { x: Math.max(40, Math.min(sim.L.W * T - 40, p.x + y * VW * .62)), y: p.y, yon: -y, n: 0 }; }
    es.st = 'kos'; es.t = kz ? -.55 : 0; if (g && !kz) { const Y = [...new Set(sim.foods.filter(f => f.got && f.kind !== 'gunes').map(f => f.kind))]; for (let i = 0; i < 7; i++) atis.push({ kind: Y[i % Math.max(1, Y.length)] || 'but', x0: p.x + p.face * 14, y0: p.y - 96, x1: g.x + R(-22, 22), y1: g.y - 100, t: -i * .13 }); }
  }
  function kadinAdim(dt) {
    if (sim.L.kayak) kayakAdim(dt); if (fin) return finalAdim(dt); if (sim.solen) { es.at = (es.at || 0) - dt; es.t += dt; es.st = es.at > 0 ? 'sel' : 'bek'; es.yon = Math.sign(sim.p.x - es.x) || 1; return; } for (const a of es ? [] : atis) a.t += dt; if (!es) { atis = atis.filter(a => a.t < .55); return; } const p = sim.p, L = sim.L, d = p.x - es.x; es.t += dt; const yer = () => { const y = L.gy(es.x); es.y = Math.abs(y - p.y) < 200 || !sim.done ? y : p.y; };
    if (!sim.done) { const yak = Math.abs(d) < 620 && !p.dead && L.oda_(p.x) === L.oda_(es.x); if (yak && es.st === 'bek') { es.st = 'sel'; if (es.t > 3 || !es.n) { es.n++; txt(es.x, es.y - 176, sim.count >= sim.quota ? 'Yaşasın, yemek!' : 'Yemek nerede?', '#ffd0d8', 26); } es.t = 0; } else if (!yak && es.st === 'sel') { es.st = 'bek'; es.t = 0; } if (d) es.yon = Math.sign(d); yer(); }
    else if (es.st === 'kos' && es.t > 0) { es.yon = Math.sign(d) || 1; p.face = -es.yon; const a = Math.min(Math.abs(d) - 30, 430 * dt); es.x += es.yon * a; yer(); if (Math.abs(p.x - es.x) < 32) { es.st = 'saril'; es.yon = -es.yon; es.x = p.x + es.yon * 18; es.y = p.y; es.t = 0; es.k = 0; resultT = 3.4; save.ist.sar++; es.tk = G.TAKIM.find(q => Object.values(save.giy).includes(q[0]) && Object.values(save.giy).includes(q[1])); S.play('muck'); txt(p.x + es.yon * 20 - (es.tk ? 80 : 0), p.y - 190, es.tk ? es.tk[2] : 'Muck!', '#ffd0d8', 36); dust(p.x, p.y, 6, 150, 18); } }
    else if (es.st === 'saril' && (es.k -= dt) < 0) { es.k = .3; P(es.x + R(-46, 46), es.y - R(110, 150), { k: 'kalp', vx: R(-22, 22), vy: -R(50, 95), r: R(9, 15), life: 1.5 }); if (es.tk) for (let i = 0; i < 9; i++) P(es.x + R(-130, 130), es.y - R(150, 260), { k: 'ember', vx: R(-30, 30), vy: R(20, 70), g: 40, r: R(3, 6), life: R(1, 1.8), col: es.tk[3][i % 3] }); }
    for (const a of atis) { const o = a.t; a.t += dt; if (o < .55 && a.t >= .55) { drops(a.x1, a.y1, 4, 190); S.play('blip'); } } atis = atis.filter(a => a.t < .55);
  }
  // ── son sahne ── Gonca bu kez yemeği getirir, son lokma onun olur, herkes uyur, tepe kıpırdar
  function finalBasla() { const m = sim.solen.m; fin = { t: 0, m, z: m - 470, dolu: 1, son: !!save.st[SON] }; sim.yuru = fin.z; atis = []; es.st = 'bek'; es.tk = null; sim.boss.st = 'mut'; sim.shots.length = 0; resultT = 0; S.music('son'); ui(); }
  function soyle(x, y, i, r = 28, col = '#ffe6b0') { txt(x, y, SON_SOZ[i], col, r); Object.assign(parts[parts.length - 1], { life: 2.3, vy: -13 }); }
  function finalAdim(dt) {
    const f = fin, p = sim.p, b = sim.boss, y = sim.L.gy(f.m), bas = inp.j || inp.h || f.bas, hz = f.t > .8 && bas ? 3 : 1; dt *= hz; const o = f.t; f.t += dt; const t = f.t, an = k => o < k && t >= k; es.t += dt; es.y = y; p.inv = 0;
    if (f.son && t > 1.2 && bas) { resultT = .01; return; }
    if (t < 13.2) {
      if (Math.abs(p.x - f.z) < 14 || t > 3) p.face = 1; if (an(.8)) es.tasi = 'devbut'; if (t > 1 && es.st !== 'saril' && t < 4) { const d = f.z + 74 - es.x; es.yon = Math.sign(d) || -1; if (Math.abs(d) > 8) { es.st = 'kos'; es.x += Math.sign(d) * Math.min(Math.abs(d), 190 * dt); } else { es.st = 'sel'; es.yon = -1; } }
      if (an(2.2)) soyle(es.x, y - 215, 0, 28, '#ffd0d8'); if (an(4.6)) { p.ye = 0; es.st = 'bek'; es.tasi = 'but'; shards(p.x + 30, y - 90, 14, 320, kirinti('but'), 8); soz('Hart hurt!'); S.play('isir', { n: 2, kind: 'but' }); }
      if (an(6.6)) { es.tasi = null; f.ver = 0; soyle(p.x, y - 175, 1); } if (f.ver != null && f.ver < 1) { f.ver = Math.min(1, f.ver + dt / 1.1); if (f.ver === 1) { shards(es.x - 14, y - 90, 10, 200, kirinti('but'), 5); S.play('eat', { kind: 'but', n: 2 }); } }
      if (an(9.1)) { es.st = 'saril'; es.yon = -1; es.x = p.x + 18; es.t = 0; es.k = 0; save.ist.sar++; es.tk = null; S.play('muck'); txt(p.x + 20, y - 190, 'Muck!', '#ffd0d8', 36); soyle(f.m + 60, y - 330, 2, 36, '#ffd070'); }
      if (es.st === 'saril') { if ((es.k -= dt) < 0) { es.k = .3; P(es.x + R(-46, 46), y - R(110, 150), { k: 'kalp', vx: R(-22, 22), vy: -R(50, 95), r: R(9, 15), life: 1.5 }); const X = f.m + R(-620, 620), Y = y - R(300, 460), col = ['#ffd070', '#ff8ab0', '#8ad8ff', '#b4f07a'][Math.random() * 4 | 0]; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; P(X, Y, { k: 'ember', vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, g: 120, r: 5, life: R(.7, 1.1), col }); } if (Math.random() < .4) S.play('patla'); } for (const e of sim.ents) if (e.st === 'otur') e.zip = Math.abs(Math.sin(t * 6 + e.id)) * 16; }
      if (an(12.4)) { irisDir = -1; iris = 1; irisCb = null; S.music('ev'); }
    } else {
      if (o < 13.2) { f.gece = 1; b.uyu = 1; TM.uyut = true; es.st = 'bek'; es.uyu = 1; es.yon = -1; es.x = f.z + 62; p.x = f.z; sim.yuru = undefined; for (const e of sim.ents) e.zip = 0; cam.snap = 1; iris = 0; irisDir = 1; parts.length = 0; f.z_ = 0; }
      if (t < 21 && (f.z_ -= dt) < 0) { f.z_ = .55; const K = [[p.x, 120], [es.x, 140], [b.x - 180, 120], [f.m - 655, 170], [f.m - 800, 190], ...sim.ents.filter(e => e.st === 'otur').map(e => [e.x, e.h + 10])], q = K[Math.random() * K.length | 0]; txt(q[0], y - q[1], 'Zzz', '#dfe6f2', 22); }
      const ex = b.x + 24, ey = b.y - 256; f.kam = t > 15.4 && t < 21.6 ? ex : 0; if (an(16.6)) { b.yum = 1; soyle(ex, ey - 120, 3); S.play('crack'); shards(ex, ey - 40, 10, 240, ['#5a9a3c', '#a4d45c'], 7); } if (an(18.2)) { b.yum = 2; soyle(ex, ey - 120, 4); S.play('crack'); } b.salla = t > 15.8 && t < 19.8 ? .6 + (t > 18.2 ? .5 : 0) : 0;
      if (an(19.8)) { b.yum = 3; f.yv = { x: ex, y: ey - 14, i: 0 }; S.play('zpatla', { tip: 'kup' }); shards(ex, ey - 50, 22, 460, ['#e8d8b0', '#fffae4', '#a8906c'], 10); ring(ex, ey - 40, 150, '#ffe6b0'); }
      if (f.yv) { const v = f.yv, k = Math.max(0, Math.min(1, (t - 21.2) / 2.6)); if (k > 0) { const n = 3, u = k * n, j = Math.floor(Math.min(n - .001, u)), q = u - j, X = [ex, f.m + 150, f.m - 130, f.z + 150], Y = [ey - 14, y - 60, y - 60, y]; if (j !== f.j) { f.j = j; S.play('jump'); } v.x = X[j] + (X[j + 1] - X[j]) * q; v.y = Y[j] + (Y[j + 1] - Y[j]) * q - Math.sin(q * Math.PI) * 120; v.i = 1; } if (an(20.6)) txt(v.x, v.y - 120, SON_SOZ[8], '#b4f07a', 26); if (k === 1) v.i = t > 24.4 && Math.floor(t * 3) & 1 ? 2 : 0; }
      if (an(24.4)) soyle(f.z + 160, y - 130, 5, 40, '#b4f07a'); if (an(26)) { TM.uyut = false; p.tonk = .3; p.face = 1; f.uyan = 1; es.uyu = 0; es.st = 'sel'; es.yon = 1; soyle(p.x - 10, y - 185, 6, 36); S.play('tonk'); }
      if (an(27.6)) { f.kapan = 1; } if (t > 30.4) { resultT = .01; }
    }
  }
  for (const [k, v] of [['pointerdown', 1], ['pointerup', 0], ['pointercancel', 0]]) document.addEventListener(k, () => { if (fin) fin.bas = v; }); // ekrana basılı tutunca son sahne hızlanır
  const VURUS = { stun: 1, bat: 1, zula: 1, zpatla: 1, crack: 1, bosshit: 1 };
  // sayaçlar: olaylardan toplanır, duvarda yazar, kıyafetleri açar
  let vurdu = 'kaza', yara = 0; const SAY = { jump: 'zip', swing: 'vur', stun: 'ser' };
  function say_(e) {
    const i = save.ist, k = e.k, art = (o, a) => { o[a] = (o[a] || 0) + 1; }; if (SAY[k]) i[SAY[k]]++; else if (k === 'eat' || k === 'ziyafet') { i.yem++; art(i.ye, e.kind); } else if (k === 'zpatla' || k === 'secret') i.zul++;
    else if (k === 'hurt') { vurdu = G.vuran(sim); yara++; } else if (k === 'splash' && Math.abs(e.x - sim.p.x) < 4) { i.dus++; vurdu = 'cukur'; yara++; } else if (k === 'die') { i.bay++; art(i.bel, vurdu); store(); } else if (k === 'win') { if (sim.boss && !yara) i.temiz++; i.uzun = Math.max(i.uzun, Math.round(sim.sure)); }
  }
  function events() { const E = sim.ev; sim.ev = []; for (const e of E) { say_(e); if (FX[e.k]) FX[e.k](e); S.play(e.k, e); if (VURUS[e.k] && sim.p.atk < .25) S.play('sopa', { m: SOPA[save.sopa][3] }); } if (mode === 'play' && sim.hak !== save.can && sim.hak > 0) { save.can = sim.hak = Math.min(G.COKCAN, sim.hak); store(); } }
  function bitti() { save.can = 5; delete save.dev; store(); setMode('bitti'); iris = 1; irisDir = 0; S.music('ev'); }

  // ── arayüz ──
  const hudWas = {}; const hset = (k, v, f) => { if (hudWas[k] !== v) { hudWas[k] = v; f(v); } };
  function hud() {
    const p = sim.p, b = sim.boss; let t = null; if (sim.solen) { t = sim.done || b.dead ? null : b.st === 'ac' ? 'dede' : sim.solen.d < 2 ? 'konuk' : null; } else if (b) { if (sim.t < 7) t = b.type; } else for (const q of sim.L.tips) if (Math.abs(q.x + 110 - p.x) < 330) t = q.id; hudWas.tip = t;
    hset('kapi', !!sim.kapi(), v => $('#td').classList.toggle('yan', v));
  }
  // göstergeler oyunun içine piksel piksel çizilir; yerlerini sayfadaki boş kutulardan alır
  function pano() {
    const p = sim.p, b = sim.boss, r = cv.getBoundingClientRect().width / PK.w || 1, a = $('#hearts').getBoundingClientRect(), d = $('#pause').getBoundingClientRect(), i = $('#tip').getBoundingClientRect(), v = hudWas.tip;
PK.pano(c, { t: A.time, can: Math.max(0, p.hp), enCok: p.maxHp, hak: Math.max(0, save.can - (p.dead ? 1 : 0)), puan: sim.score, kat: sim.chainT > 0 ? sim.kat() : 1, katT: sim.chainT / 1.6, guc: Object.keys(GUC).filter(k => p[k] > 0).map(k => [M_(GUC[k][0]), p[k] / G.SURE[k], GUC[k][1], GUC[k][2]]), yem: b ? null : sim.count, kota: sim.quota || sim.total, gun: sim.suns, dev: b && sim.solen ? (fin ? null : b.gizli ? [M_('Tabaklar'), sim.solen.tabak, 8] : [M_('{0} doyuyor', M_(BN.dede)), b.max - b.hp, b.max]) : b ? [M_(BN[b.type]), b.hp, b.max] : null, sol: Math.round(a.left / r), sag: Math.round((d.left - 6) / r), ust: Math.round(a.top / r), ipY: Math.round(i.top / r) + (innerHeight > innerWidth ? Math.max(koseBoy() ? 26 : 0, Object.keys(GUC).filter(k => p[k] > 0).length * 19 + (sim.chainT > 0 && sim.kat() > 1 && !koseBoy() ? 8 : 0)) : 0), ipucu: v ? M_(TIPS[v][touch ? 1 : 0] || TIPS[v][0]) : '', kare: simge, kose: koseBoy() ? KOSE_W() + 4 : 0, ipS: koseBoy() && innerWidth > innerHeight ? Math.round((d.left - 6) / r) - KOSE_W() - 2 : 0 });
    const m = $('#mini'), n = koseBoy(); if (!n !== m.hidden) m.hidden = !n; if (n) { const w = KOSE_W(), x = Math.round((d.left - 6) / r) - w, y = Math.round(a.top / r) + 46; KR.kose(c, sim, x, y, w, A.time); const q = [x, y, w, r].join(); if (kosede !== q) { kosede = q; m.style.cssText = `left:${x * r}px;top:${y * r}px;width:${w * r}px;height:${n * r}px`; } }
  }
  let kosede = 0; const KOSE_W = () => PK.w > 500 ? 116 : 92; const koseBoy = () => save.kose && !sim.L.boss ? 38 : 0;
  const simge = (ad, x, y, soluk) => { c.save(); if (soluk) c.globalAlpha = .3; c.translate(x, y); c.scale(sc, sc); TM.kare(c, 0, ad); c.restore(); };
  function ui() {
    document.querySelectorAll('.scr').forEach(n => n.classList.toggle('on', n.id === mode)); $('#hud').classList.toggle('on', (mode === 'play' || mode === 'paused') && !fin); $('#touch').classList.toggle('on', touch && mode === 'play' && !fin);
    $('#play').textContent = M_(save.dev || save.open || save.st[0] ? 'Devam et' : 'Oyna'); if (mode === 'ayar') ayarYaz(); for (const k in hudWas) delete hudWas[k];
  }
  function setMode(m) { mode = m; for (const k in tch) delete tch[k]; for (const k in key) delete key[k]; ui(); const f = { title: '#play', paused: '#resume', result: '#next', story: '#go', map: '#mgo', bitti: '#btek', dolap: '#dgeri', defter: '#egeri', kroki: '#kgeri', ayar: '#agor', duvar: '#vgeri' }[m]; const n = f && $(f); if (n) n.focus({ preventScroll: true }); }
  function wipe(cb) { irisDir = -1; iris = 1; irisCb = cb; }
  function load(i, cp = -1, dev) { stage = i; sim = new G.Sim(i, cp, dev); G.sim = sim; if (G.STAGES[i]) { sim.hak = save.can; if (save.st[i]) sim.gez.fill(1); if (save.cn[i]) for (const f of sim.foods) if (f.kind === 'o-can') f.kind = 'o-torba'; } // bir bölümün canı bir kez alınır, biten bölümün krokisi açıktır
    if (ucan() !== ucanda) resize(); TM.sopa = save.sopa; TM.giy = save.giy; yara = 0; vurdu = 'kaza'; parts.length = 0; cam.snap = 1; resultT = 0; acc = 0; kadinKoy(); }
  // görseller inene kadar ekran karanlık kalır; inmezse yeniden denenebilir
  let yukNo = 0; function hazirla(f) {
    const no = ++yukNo, L = sim.L, y = $('#yuk'), k = save.tema; if (TM.hazir(k, L)) { y.classList.remove('on'); f(); return; }
    y.classList.add('on'); y.firstElementChild.textContent = M_('Yükleniyor'); $('#yeni').hidden = true; TM.yukle(k, L, a => { if (no === yukNo) y.firstElementChild.textContent = M_('Yükleniyor %{0}', Math.round(a * 100)); }).then(() => { if (no !== yukNo) return; y.classList.remove('on'); f(); }, () => { if (no !== yukNo) return; y.firstElementChild.textContent = M_('Görseller inmedi'); $('#yeni').hidden = false; $('#yeni').onclick = () => hazirla(f); });
  }
  const ac = () => { iris = 0; irisDir = 1; cam.snap = 1; }, onceden = i => { if (G.STAGES[i]) TM.yukle(save.tema, G.buildStage(i)).catch(() => { }); };
  const muzik = L => { S.music(G.STAGES[L.idx] ? L.idx : 'ev'); S.magara(false); };
  function start(i) { if (STORY[i] && save.story <= i) { wipe(() => { save.story = i + 1; store(); $('#story h2').textContent = M_(STORY[i][0]); $('#story p').textContent = M_(STORY[i][1]); $('#go').onclick = () => { S.play('ui'); go(i); }; load(i); setMode('bekle'); hazirla(() => { setMode('story'); ac(); muzik(sim.L); }); }); return; } go(i); }
  function go(i, cp, dev) { wipe(() => { load(i, cp, dev); setMode('bekle'); hazirla(() => { setMode('play'); muzik(sim.L); ac(); }); }); }
  const devam = () => { const d = save.dev; if (d) go(d.i, d.cp, d); else start(save.open); };
  function tema() { save.tema = TM.sonraki(save.tema); store(); ui(); hazirla(() => { }); }
  // ── ayarlar ── görünüm, müzik, ses, dil; ana sayfadan ve moladan açılır
  const ayar = nerden => { don = nerden; setMode('ayar'); };
  function ayarYaz() { $('#agor').textContent = M_(TM.ad(save.tema)); $('#adil').textContent = Dil.list.find(q => q[0] === save.dil)[1]; for (const [q, n] of [['m', '#amuz'], ['s', '#ases']]) { [...$(n).children].forEach((c, i) => c.classList.toggle('var', i < save[q])); $(n).setAttribute('aria-valuenow', save[q]); $(n + 'a').disabled = !save[q]; $(n + 'c').disabled = save[q] > 3; } $('#atam').hidden = !document.documentElement.requestFullscreen; $('#atam').previousElementSibling.hidden = $('#atam').hidden; $('#atam').textContent = M_(document.fullscreenElement ? 'Kapat' : 'Aç'); }
  const kis = (q, y) => { save[q] = Math.max(0, Math.min(4, save[q] + y)); sesler(); store(); ayarYaz(); };
  function dilSec(k) { save.dil = k; Dil.sec(k); store(); Dil.sayfa(); ui(); }
  function pause() { if (mode === 'play') setMode('paused'); } function resume() { setMode('play'); }

  // ── ana sayfa ── oyunun kendi sahnesi: Gonca kazanın başında, Zobu yemeğin peşinde
  const sah = { t: 0, a: 0 };
  function title() {
    load('title'); const L = sim.L, x = L.W * T / 2; Object.assign(sah, { t: 0, a: 0, ev: x - 150, kaz: x + 70 }); sim.p.x = x - 150; sim.p.y = L.gy(sim.p.x); L.goal = { x: sah.kaz, y: L.gy(sah.kaz) }; es = { x: x + 190, y: 0, st: 'bek', yon: -1, t: 0, n: 1 }; es.y = L.gy(es.x);
    sim.zulas = [['agac', -480], ['kutuk', 330], ['cali', -300], ['agac', 560]].map(([tip, d], i) => ({ tip, x: x + d, y: L.gy(x + d), h: 60, id: i, t: 9, yem: [], n: 0 })); setMode('title'); S.music('ev'); hazirla(ac);
  }
  function sahneAdim(dt) { // küçük gösteri: şakalaşır, kazana koşup aşırır, Gonca kovalar
    const p = sim.p, u = { l: 0, r: 0, d: 0, j: 0 }, o = sah.t; sah.t += dt; const t = sah.t % 17, git = x => { if (Math.abs(p.x - x) > 14) u[p.x < x ? 'r' : 'l'] = 1; else return true; }, an = k => t >= k && (o % 17) < k;
    if (t > 8 && t < 9.6) { if (git(sah.kaz - 62)) p.face = 1; } else if (t >= 9.6 && t < 10.7) { p.face = 1; if (an(9.62)) { p.ye = 0; txt(p.x - 34, p.y - 100, 'Ham!', '#ffe6b0', 26); } } else if (t >= 10.7 && t < 14) { git(sah.ev - 130); } else if (t >= 14 && t < 15) git(sah.ev); else if (t >= 15) p.face = 1;
    if (an(10.3)) txt(es.x, es.y - 150, AD.o + '!', '#ffd0d8', 26); const kv = t > 10.6 && t < 12.6, dn = t >= 12.6 && t < 14.6, hx = kv ? sah.ev - 20 : sah.kaz + 120; if (kv || dn) { const d = hx - es.x; if (Math.abs(d) > 6) { es.yon = Math.sign(d); es.x += es.yon * 300 * dt; es.st = 'kos'; } else { es.st = 'sel'; es.yon = -1; } } else { es.yon = -1; es.st = t > 6.4 && t < 8.4 ? 'sel' : 'bek'; } es.y = sim.L.gy(es.x);
    return u;
  }
  // ── harita ── oyunun içinde yürünen yol, her bölüm bir ateş taşı
  let hedef = 0;
  function map() { wipe(() => { load('harita'); hedef = Math.max(0, Math.min(save.open, save.dev ? save.dev.i : save.son == null ? save.open : save.son)); const p = sim.p, x = sim.L.duraklar[hedef]; p.x = x; p.y = sim.L.gy(x); es = null; setMode('map'); bilgi(); S.music('yol'); hazirla(ac); onceden(hedef); }); }
  function sec(i) { i = Math.max(0, Math.min(save.open, i)); if (i !== hedef) { hedef = i; S.play('ui'); bilgi(); onceden(i); } }
  function bilgi() { const r = save.st[hedef], b = canavar(hedef), dv = save.dev && save.dev.i === hedef; $('#mad').textContent = hedef + 1 + '. ' + M_(G.STAGES[hedef].name); $('#mbi').textContent = b ? (r ? M_('Yenildi, rozet {0}/2', rozSay(hedef, r.r || 0)) : M_(hedef === SON ? 'Herkes davetli' : 'Bölüm sonu canavarı')) : r ? M_('Güneş taşı {0}/3, yemek %{1}, rozet {2}/3, puan {3}', r.s, r.f, rozSay(hedef, r.r || 0), nk(r.p)) : M_('Daha oynanmadı'); $('#mgo').textContent = M_(dv ? 'Devam et' : 'Oyna'); $('#mbas').hidden = !dv; $('#ml').disabled = !hedef; $('#mr').disabled = hedef >= save.open; }
  const oyna = () => { S.play('ui'); if (save.dev && save.dev.i === hedef) devam(); else start(hedef); };
  function haritaAdim() { const p = sim.p, d = sim.L.duraklar[hedef] - p.x, u = { l: 0, r: 0, d: 0, j: 0 }; if (Math.abs(d) < 12) { p.vx = 0; return u; } u[d < 0 ? 'l' : 'r'] = 1; const y = sim.L.gy(p.x + Math.sign(d) * 70); if (y < p.y - 30 && p.ground) { u.jp = 1; sah.j = .3; } if ((sah.j -= 1 / 60) > 0) u.j = 1; return u; }
  $('#cv').addEventListener('pointerdown', e => { if (mode !== 'map') return; const r = cv.getBoundingClientRect(), x = cam.x + (e.clientX - r.x) / r.width * VW; let b = -1, m = 200; sim.L.duraklar.forEach((q, i) => { if (Math.abs(q - x) < m) { m = Math.abs(q - x); b = i; } }); if (b < 0 || b > save.open) return; if (b === hedef && Math.abs(sim.p.x - sim.L.duraklar[b]) < 40) oyna(); else sec(b); });

  function result() {
    const L = sim.L, o = save.st[stage] || { s: 0, f: 0, p: 0 }, rz = (o.r || 0) | (sim.rz || 0), pct = L.boss ? 100 : Math.min(100, Math.round(sim.count / sim.total * 100)), yeni = { s: Math.max(o.s, sim.suns), f: Math.max(o.f, pct), p: Math.max(o.p, sim.score), r: rz, t: Math.min(o.t || 1e9, Math.round(sim.sure)) }; save.st[stage] = yeni; save.open = Math.max(save.open, Math.min(SON, stage + 1)); save.son = Math.min(SON, stage + 1); delete save.dev; store();
    $('#result h2').textContent = M_(PRIZE[stage] || 'Afiyet olsun!'); const rs = $('#rsun'); rs.innerHTML = ''; if (!L.boss) for (let i = 0; i < 3; i++) { const n = TM.simge('gunes0', 2); if (i < sim.suns) n.className = 'got'; rs.append(n); }
    const PR = { yemek: v => M_('Yemek %{0}', v), ayakta: () => M_('Hiç bayılmadın'), gunes: () => M_('Üç güneş taşı'), saglam: v => M_('{0} sağlam kalp', v), tabak: v => M_('{0} dolu tabak', v) }, rows = [...(sim.primler || []).map(q => [PR[q[0]](q[1]), '+' + nk(q[2])]), [M_('Puan'), nk(sim.score)], ...(yeni.p > sim.score ? [[M_('En iyi puan'), nk(yeni.p)]] : []), [M_('Toplam puan'), nk(toplam())]]; if (stage === SON) { rows.unshift([M_('Toplam güneş taşı'), gunler() + '/' + G.STAGES.filter((q, i) => !canavar(i)).length * 3]); S.music('son'); } $('#result dl').innerHTML = rows.map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('');
    const ys = [...TM.SOPALAR, ...GIYK].filter(k => acikMi(k) && !save.sop.includes(k)).slice(0, 2), yk = $('#rsopa'); save.sop.push(...ys); store(); yk.innerHTML = ''; yk.hidden = !ys.length; for (const k of ys) { const b = document.createElement('button'); b.className = 'yeni'; if (SOPA[k]) b.append(TM.simge('s-' + k + '3', 2, 'sopa')); else TM.yukle(save.tema).then(() => b.prepend(ikon(k, 2)), () => { }); b.append(M_(SOPA[k] ? 'Yeni sopa: {0}' : 'Yeni kıyafet: {0}', (SOPA[k] || GIY[k])[0])); b.onclick = () => { S.play('ui'); if (SOPA[k]) sopaSec(k); else { save.giy[GIY[k][2]] = k; store(); } dolap('result', SOPA[k] ? 'sopa' : G.GONCANIN[GIY[k][2]] ? 'gonca' : 'zobu', k); }; yk.append(b); }
    $('#next').textContent = M_(stage === SON ? 'Haritaya dön' : 'Sonraki bölüm'); rozetler($('#rroz'), stage, sim.rz || 0, rz); { const k = L.boss ? 0 : Math.max(0, sim.total - sim.count), g = L.boss ? 0 : 3 - sim.suns; $('#rkal').textContent = k || g ? M_('Kalan: {0}', [g ? M_('{0} güneş taşı', g) : '', k ? M_('{0} yemek', k) : ''].filter(Boolean).join(', ')) : ''; } setMode('result'); onceden(stage + 1);
  }
  // ── rozetler ve kroki ── her bölümde üç hedef; yanık olan bu sefer ya da daha önce alınmış
  const sn = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0'), ROZ = [[1, 'Tam sofra'], [2, 'Bayılmadan'], [4, 'Hızlı']], rozSay = (i, r) => ROZ.filter(q => r & q[0]).length, rozKac = i => canavar(i) ? 2 : 3;
  function rozetler(n, i, yeni, hep) { n.innerHTML = ''; for (const [b, ad] of ROZ) { if (b === 1 && rozKac(i) === 2) continue; const s = document.createElement('span'); s.className = (hep | Math.max(0, yeni)) & b ? 'var' : ''; s.textContent = M_(ad) + (b === 4 ? ' ' + (yeni < 0 && sim.sure < 6000 ? sn(sim.sure) + '/' : '') + sn(sim.hedef()) : ''); n.append(s); } }
  function kroki(nerden) {
    if (!sim || sim.L.boss || sim.L.sahne) return; don = nerden; setMode('kroki'); $('#kad').textContent = M_(G.STAGES[stage].name); const kap = $('#kkay'), v = $('#kcv'), ic = $('#kic'), z = +getComputedStyle(document.documentElement).getPropertyValue('--z') || 2;
    // önce yazılar, sonra ekrana sığan en büyük kroki
    const K = KR.kalan(sim), od = sim.L.oda_(sim.p.x), no = sim.L.odalar.indexOf(od), sy = f => K.filter(f).length, k = $('#kkal'); k.innerHTML = '';
    for (const [t, ad] of [['gunes', 'güneş'], ['soru', 'gizli'], ['zula', 'zula'], ['dev', 'dev'], ['odul', 'ödül'], ['yemek', 'yemek']]) { const n = sy(a => a.t === t); if (!n) continue; const s = document.createElement('span'); if (t !== 'yemek') s.append(KR.simge(t, z)); s.append(M_('{0} ' + ad, n)); k.append(s); }
    const Y = [], b = sy(a => a.oda === no && a.x < sim.p.x), i = sy(a => a.oda === no && a.x >= sim.p.x); if (b) Y.push(M_('geride {0}', b)); if (i) Y.push(M_('ileride {0}', i)); sim.L.odalar.forEach((o, m) => { if (m === no) return; const n = sy(a => a.oda === m); if (n) Y.push(m ? M_(sim.L.ceil[o.x0 + o.x1 >> 1] ? '{0} mağarası {1}' : '{0} geçidi {1}', sim.kapilar.filter(q => sim.L.oda_(q.x) === o).map(q => q.ad.toUpperCase()).join('-'), n) : M_('ana yolda {0}', n)); }); $('#kyer').textContent = K.length ? M_('Kalan: {0}', Y.join(', ')) : M_('Hiçbir şey kalmadı!'); $('#ksure').textContent = sim.cps.some(q => q.on) ? M_('Ateşe dokun, oraya dön') : ''; rozetler($('#kroz'), stage, -1, (save.st[stage] || {}).r || 0); $('#kkose').textContent = M_('Köşede: {0}', save.kose ? 'açık' : 'kapalı');
    let q; const lv = $('#kroki .dol'); lv.style.maxHeight = 'none'; for (let u = 4; u > 1; u--) { q = KR.butun(v, sim, u); v.style.height = v.height * z + 'px'; if (lv.offsetHeight < $('#kroki').clientHeight - 22) break; } lv.style.maxHeight = '';
    v.style.width = v.width * z + 'px'; v.style.height = v.height * z + 'px'; for (const b of [...ic.querySelectorAll('button')]) b.remove(); for (const [i, x, y] of q.ates) { const b = document.createElement('button'); b.setAttribute('aria-label', M_('{0}. ateşe dön', i + 1)); b.style.cssText = `left:${x * z - 22}px;top:${y * z - 30}px`; b.onclick = () => { S_ui(); kapat(); if (mode === 'paused') resume(); if (sim.isinla(i)) { cam.snap = 1; ac(); } }; ic.append(b); }
    kap.scrollLeft = q.zobu[0] * z - kap.clientWidth / 2;
  }
  const S_ui = () => { S.start(); S.play('ui'); };
  // ── sopa ve yemek ekranları ── hangi ekrandan açıldıysa oraya döner
  let don = 'title', bak = 'tokmak', dT = 0; const onz = { x: 0, y: 0, face: 1, vx: 0, vy: 0, ground: true, atk: 9, slam: 0, run: 0, land: 9, ye: 9, tonk: 9, inv: 0, ctl: 0, dead: 0, pazi: 0 };
  const goz = (cv2, sec, kilit, ad, f) => { const b = document.createElement('button'); b.className = 'goz' + (kilit ? ' kilit' : '') + (sec ? ' sec' : ''); b.setAttribute('aria-label', ad); b.append(cv2); b.onclick = f; return b; };
  function sopaSec(k) { bak = k; if (acikMi(k)) { save.sopa = TM.sopa = k; store(); } }
  // dolap: sopalar, Zobu'nun ve Gonca'nın kıyafetleri. Kıyafete basınca giyer, yine basınca çıkarır
  const YER = ['bas', 'yuz', 'post', 'sirt', 'ayak', 'sac', 'taki', 'elbise']; let sekme = 'sopa', giyB = ''; const giyList = () => GIYK.filter(k => !!G.GONCANIN[GIY[k][2]] === (sekme === 'gonca')).sort((a, b) => YER.indexOf(GIY[a][2]) - YER.indexOf(GIY[b][2]));
  const ikon = (k, b = 1) => { const [, , y, n] = GIY[k]; return y === 'ayak' ? TM.simge('dur0', b, 'a' + n, 17) : y === 'post' ? TM.simge('dur0', b, 'p' + n) : y === 'elbise' ? TM.simge('e' + n + '-bek0', b, 'giysi', 28, 21) : TM.simge(y === 'sirt' ? 'pelerin0' : n, b, 'giysi'); };
  function giyBak(k) { giyB = k; const q = GIY[k], a = k && acikMi(k), s = a && save.giy[q[2]] === k; $('#dad').textContent = !k ? (sekme === 'gonca' ? AD.k : AD.o) : a ? M_(q[0]) : '???'; $('#dko').textContent = !k ? M_('Birine dokun, giysin') : a ? M_(q[1]) : kosul(k); [...$('#dizi').children].forEach(n => { const j = n.dataset.k; n.classList.toggle('sec', save.giy[GIY[j][2]] === j); n.classList.toggle('bak', j === k); if (j === k) n.scrollIntoView({ block: 'nearest' }); }); return s; }
  function giy(k) { if (acikMi(k)) { const y = GIY[k][2]; if (save.giy[y] === k) delete save.giy[y]; else save.giy[y] = k; store(); } giyBak(k); }
  function sopaYaz() { const q = SOPA[bak], a = acikMi(bak); $('#dad').textContent = a ? M_(q[0]) : '???'; $('#dko').textContent = a ? M_(q[1]) : kosul(bak); [...$('#dizi').children].forEach((n, i) => { n.classList.toggle('sec', TM.SOPALAR[i] === save.sopa); n.classList.toggle('bak', TM.SOPALAR[i] === bak); }); }
  function dolap(nerden, sk = 'sopa', bk = '') {
    don = nerden; sekme = sk; bak = save.sopa; const d = $('#dizi'), sp = sk === 'sopa', N = sp ? TM.SOPALAR : giyList(); for (const q of ['sopa', 'zobu', 'gonca']) $('#s' + q).classList.toggle('ana', q === sk); $('#dsay').textContent = N.filter(acikMi).length + '/' + N.length; $('#szobu').textContent = AD.o; $('#sgonca').textContent = AD.k; $('#dbas').textContent = M_(sp ? 'Sopalar' : 'Dolap');
    const diz = () => { d.innerHTML = ''; for (const k of N) { const b = goz(sp ? TM.simge('s-' + k + '3', 1, 'sopa') : ikon(k), 0, !acikMi(k), M_(acikMi(k) ? (SOPA[k] || GIY[k])[0] : sp ? 'Kilitli sopa' : 'Kilitli kıyafet'), () => { S.start(); dT = 0; if (sp) { sopaSec(k); sopaYaz(); S.play(acikMi(k) ? 'sopa' : 'zbos', { m: SOPA[k][3] }); } else { giy(k); S.play(acikMi(k) ? 'ui' : 'zbos'); } }); b.dataset.k = k; d.append(b); } setMode('dolap'); if (sp) sopaYaz(); else giyBak(bk); };
    if (sp) diz(); else TM.yukle(save.tema).then(diz, () => { }); // kıyafet çizimleri ilk açılışta iner
  }
  function onizle(dt) { const v = $('#dcv'), q = v.getContext('2d'); dT += dt; const t = dT % 1.9; onz.atk = t < .3 ? t : 9; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, v.width, v.height); q.imageSmoothingEnabled = false; q.setTransform(sc, 0, 0, sc, v.width * .44 | 0, v.height - 8); const es_ = TM.sopa; TM.sopa = acikMi(bak) ? bak : save.sopa; c.save(); if (sekme === 'gonca') TM.kadin(q, { x: 0, y: 0, yon: 1, st: dT % 5 < 2.5 ? 'bek' : 'sel' }); else { if (sekme === 'zobu') { const ks = dT % 6 > 3; onz.atk = 9; onz.vx = ks ? 300 : 0; if (ks) onz.run += 300 * dt; } D.hero(q, onz, {}); if (sekme === 'sopa') A.trail(q, onz, SOPA[TM.sopa][2]); onz.vx = 0; } c.restore(); TM.sopa = es_; }
  // duvar: kaç kez zıpladı, kime yenildi, neyi çok yedi
  function duvar(nerden) {
    don = nerden; const i = save.ist, tep = o => Object.keys(o).sort((a, b) => o[b] - o[a])[0], dk = Math.floor(i.sure / 60), ye = tep(i.ye), bl = tep(i.bel), kg = Math.round(i.yem * .3);
    const R = [['Oynadığın süre', dk < 60 ? M_('{0} dakika', dk) : M_('{0} saat {1} dakika', Math.floor(dk / 60), dk % 60)], ['Koştuğu yol', M_('{0} metre', nk(Math.floor(i.yol)))], ['Zıpladı', nk(i.zip)], ['Sopa savurdu', nk(i.vur)], ['Hayvan sersemletti', nk(i.ser)], ['Bayıldı', nk(i.bay)], ['Çukura düştü', nk(i.dus)], ['Yediği yemek', nk(i.yem)], ['Kaç kilo etti', nk(kg)], ['En çok yediği', ye ? M_(YEMEK[ye] || '?') : '-'], ['Baş belası', bl ? M_(G.BELA[bl]) + ' (' + i.bel[bl] + ')' : '-'], ["Gonca'ya sarıldı", nk(i.sar)], ['Kıyafet', giyAcik() + '/' + GIYK.length]];
    const h = $('#vic'), ek = (e, c, t) => { const n = document.createElement(e); if (c) n.className = c; n.textContent = t; h.append(n); return n; }; h.innerHTML = ''; const liste = Q => { const l = ek('dl', '', ''); for (const [a, b] of Q) { const w = document.createElement('div'), x = document.createElement('dt'), y = document.createElement('dd'); x.textContent = M_(a); y.textContent = b; w.append(x, y); l.append(w); } }; liste(R);
    ek('h3', '', M_('Komik başarılar')); const u = ek('div', 'bsr', ''); for (const [a, b, f] of G.BASARI) { const n = document.createElement('div'), v = f(i, giyAcik()), g = document.createElement('b'); n.className = v ? 'var' : ''; g.textContent = v ? M_(a) : '???'; n.append(g, M_(b)); u.append(n); }
    const T_ = G.STAGES.map((q, j) => [j, save.st[j]]).filter(q => q[1]); if (T_.length) { ek('h3', '', M_('Rekorlar')); liste(T_.map(([j, q]) => [G.STAGES[j].name, (q.t ? sn(q.t) + '  ' : '') + nk(q.p)])); } h.scrollTop = 0; setMode('duvar');
  }
  function defter(nerden) { don = nerden; const d = $('#ddizi'), K = Object.keys(YEMEK); d.innerHTML = ''; for (const k of K) { const a = save.def[k], v = TM.simge(k, 1); if (k.startsWith('dev')) v.className = 'dev'; d.append(goz(v, 0, !a, M_(a ? YEMEK[k] : 'Tadılmadı'), e => { S.play('ui'); [...d.children].forEach(n => n.classList.toggle('bak', n === e.currentTarget)); $('#ead').textContent = a ? M_('{0}, {1} puan', YEMEK[k], nk(G.DEGER[k])) : M_('Bunu daha tatmadın'); })); } $('#ead').textContent = M_('{0}/{1} çeşit tattın', tatlar(), K.length); setMode('defter'); }
  const kapat = () => { const m = don; setMode(m); };
  const on = (id, f) => $(id).onclick = () => { S.start(); S.play('ui'); f(); };
  on('#play', devam); on('#tomap', map); on('#pause', pause); on('#resume', resume); on('#again', () => { delete save.dev; go(stage); }); on('#quit', map); on('#menu', () => wipe(title)); on('#rmap', map); on('#retry', () => go(stage)); on('#next', () => stage === SON ? map() : start(stage + 1));
  on('#ta', () => ayar('title')); on('#pa', () => ayar('paused')); on('#agor', tema); on('#adil', () => dilSec(save.dil === 'tr' ? 'en' : 'tr')); on('#atamam', kapat); for (const [q, n] of [['m', '#amuz'], ['s', '#ases']]) { on(n + 'a', () => kis(q, -1)); on(n + 'c', () => kis(q, 1)); } on('#back', () => wipe(title)); on('#ml', () => sec(hedef - 1)); on('#mr', () => sec(hedef + 1)); on('#mgo', oyna); on('#mbas', () => { delete save.dev; store(); start(hedef); });
  on('#tdv', () => duvar('title')); on('#vgeri', kapat); for (const q of ['sopa', 'zobu', 'gonca']) on('#s' + q, () => dolap(don, q)); on('#ts', () => dolap('title')); on('#ty', () => defter('title')); on('#ps', () => dolap('paused')); on('#py', () => defter('paused')); on('#pk', () => kroki('paused')); on('#mini', () => kroki('play')); on('#kgeri', kapat); on('#kkose', () => { save.kose = !save.kose; store(); $('#kkose').textContent = M_('Köşede: {0}', save.kose ? 'açık' : 'kapalı'); }); on('#dgeri', kapat); on('#egeri', kapat); on('#btek', () => go(stage)); on('#bhar', map);
  document.addEventListener('fullscreenchange', () => { if (mode === 'ayar') ayarYaz(); }); on('#atam', () => { const d = document; (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen()).catch(() => { }); });

  // ── kamera ──
  function camera(dt) {
    const p = sim.p, L = sim.L, sahne = mode === 'title' || L.duraklar, od = L.oda_(p.x), x0 = od.x0 * T, x1 = od.x1 * T;
    let tx = L.kayak && !sim.done ? p.x - VW * .27 : p.x - VW * .44 + p.face * 40 + p.vx * .24, ty = p.y - VH * (portrait ? .56 : .6);
    if (L.boss && VW < 26 * T) tx = (p.x * .62 + sim.boss.x * .38) - VW / 2; if (fin) tx = (fin.kam || (!fin.gece && fin.t > 9 && VW > 1100 ? fin.m - 60 : fin.z + 60)) - VW / 2;
    if (mode === 'title') tx = L.W * T / 2 - VW / 2; else if (L.duraklar) tx = p.x - VW / 2;
    tx = Math.max(x0, Math.min(x1 - VW, tx)); if (x1 - x0 < VW) tx = (x0 + x1 - VW) / 2;
    ty = Math.min(camMax, Math.max(portrait ? Math.min(camMax, -260) : -200, ty)); if (L.boss) ty = ucanda && !portrait ? Math.min(camMax, sim.boss.floor - Math.max(VH * .73, Math.min(VH * .8, 560))) : camMax; if (sahne) ty = Math.min(1370 - VH, L.gy(mode === 'title' ? L.W * T / 2 : p.x) - VH * (portrait ? .6 : mode === 'title' ? (VH <= 640 ? .66 : VW > VH ? .69 : .74) : VH > 640 ? .62 : .57));
    if (p.dead) ty = cam.y;
    if (cam.snap) { cam.x = tx; cam.y = ty; cam.snap = 0; return; }
    cam.x += (tx - cam.x) * (1 - Math.exp(-dt * (L.duraklar ? 3 : 5.5))); const fast = p.y - cam.y > VH * .74 || p.y - cam.y < VH * .3; cam.y += (ty - cam.y) * (1 - Math.exp(-dt * (p.ground || fast ? 5 : 1.6)));
  }

  // ── çizim ──
  let cave = 0;
  const slope = x => { const a = sim.L.gy(x - 14), b = sim.L.gy(x + 14); return a < 1e4 && b < 1e4 && Math.abs(a - b) < 40 ? Math.atan2(b - a, 28) : 0; };
  function draw(dt) {
    const L = sim.L, p = sim.p, t = A.time; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; if (!TM.hazir(save.tema, L)) { ana.fillStyle = '#120b0c'; ana.fillRect(0, 0, PK.w, PK.h); return; }
    TM.sec(save.tema, L); c.setTransform(sc, 0, 0, sc, 0, 0); const gor = { VW, VH, cam, camMax, t, sakin: mode === 'title' }; TM.arka(c, gor);
    // dünya
    let ox = 0, oy = 0; if (shake > .3) { ox = R(-1, 1) * shake; oy = R(-1, 1) * shake; }
    const kx = Math.round((cam.x - ox) / PK.U), ky = Math.round((cam.y - oy) / PK.U); c.save(); c.translate(-kx * PK.U, -ky * PK.U); const x0 = cam.x - 60, x1 = cam.x + VW + 60, vis = (x, m = 170) => x > cam.x - m && x < cam.x + VW + m;
    for (const e of sim.ents) if (e.type === 'balik' && e.st === 'act' && vis(e.x) && e.y < G.LIQ + 90) D.enemy(c, e);
    TM.zemin(c, x0, x1, 0, t); { let i = Math.max(0, Math.floor(x0 / T)); const iN = Math.min(L.W, Math.ceil(x1 / T)); while (i < iN) { if (L.cols[i]) { i++; continue; } let a = i; while (a > 0 && !L.cols[a - 1]) a--; let b = i; while (b < L.W && !L.cols[b]) b++; TM.sivi(c, a * T, b * T, t); i = b; } }
    const yk = sim.kapi(); for (const k of sim.kapilar) if (vis(k.x) && sim.acik(k)) D.kapi(c, k, k === yk && mode === 'play'); if (L.duraklar) durak(); if (sim.solen) D.sofra(c, sim.solen, L.gy(sim.solen.m), 0, fin && fin.gece);
    if (sim.solen) { for (const e of sim.ents) if (e.st === 'otur' && vis(e.x)) D.enemy(c, { ...e, st: 'act', act: 'rest', kas: 0, y: e.y - 6 - (e.zip || 0) }); D.sofra(c, sim.solen, L.gy(sim.solen.m), 1); }
    for (const o of L.cracks) if (!o.gone && vis(o.x * T)) D.crack(c, o.x, o.y);
    for (const m of sim.movers) if (vis(m.x, 300)) { if (m.kind === 'mv') D.plat(c, m.x, m.y, m.w, 'mv'); else if (m.st === 2) { if (m.t < .7) { c.globalAlpha = 1 - m.t / .7; D.plat(c, m.x, m.y + m.fy, m.w, 'cr'); c.globalAlpha = 1; } else if (m.t > 1.9) { c.globalAlpha = .4; D.plat(c, m.x, m.y, m.w, 'cr'); c.globalAlpha = 1; } } else D.plat(c, m.x, m.y, m.w, 'cr', m.st === 1 ? Math.sin(t * 70) * 2.5 : 0); }
    if (!L.duraklar) for (const o of sim.cps) if (vis(o.x)) D.pillar(c, o.x, o.y + 3, o.on); for (const o of sim.springs) if (vis(o.x)) D.spring(c, o); for (const o of sim.zulas) if (vis(o.x, 260)) D.zula(c, o); for (const o of sim.gey) if (vis(o.x)) D.geyser(c, o); for (const o of sim.ice) if (vis(o.x) && (o.st !== 3 || o.t > 2)) D.icicle(c, o.x, o.st === 3 ? o.by : o.y, o.st, o.t);
    if (L.goal && L.kayak) { if (vis(L.goal.x, 340)) D.pillar(c, L.goal.x + 60, L.goal.y + 3, true); } else if (L.goal && vis(L.goal.x, 340)) D.cauldron(c, L.goal.x, L.goal.y, mode === 'title' || sim.count >= sim.quota);
    for (const a of atis) if (a.t > 0) { const k = a.t / .55; D.food(c, { kind: a.kind, x: a.x0 + (a.x1 - a.x0) * k, y: a.y0 + (a.y1 - a.y0) * k - Math.sin(k * Math.PI) * 120, pop: 1, t: 1, don: k * 6 }); }
    const sh = (x, y, w) => { let gy = L.gy(x); const cx = Math.floor(x / T); for (let r = Math.max(0, Math.floor((y - 6) / T)); r < H && r * T < gy; r++) if (sim.grid(cx, r)) { gy = r * T; break; } if (gy > 1e4) return; const d = gy - y, k = 1 - d / 420; if (k <= 0) return; c.save(); c.translate(x, gy); c.rotate(slope(x)); TM.golge(c, w, k); c.restore(); };
    for (const f of sim.foods) if (!f.got && vis(f.x)) D.food(c, f); else if (f.got < .2 && f.got) { c.save(); c.globalAlpha = 1 - f.got * 5; c.translate(f.x, f.y - f.got * 260); c.scale(1 + f.got * 2, 1 + f.got * 2); c.translate(-f.x, -f.y); D.food(c, f); c.restore(); }
    for (const e of sim.ents) if (e.st !== 'gone' && e.st !== 'otur' && vis(e.x) && !(e.type === 'balik' && e.st === 'act')) { sh(e.x, e.y, e.hw); e.sqv = e.sq ? Math.sin((sim.t - e.sq) * 26) * Math.exp(-(sim.t - e.sq) * 7) : 0; const s = !e.d.fly && Math.abs(L.gy(e.x) - e.y) < 6 ? slope(e.x) : 0; e.sl = (e.sl || 0) + (s - (e.sl || 0)) * .2; D.enemy(c, e); if (e.tasi) { c.save(); c.translate(e.x + (e.face || 1) * 20, e.y - e.h - 8); TM.kare(c, 0, 'but'); c.restore(); } }
    if (L.kayak && tk.x) { c.save(); c.translate(tk.x, tk.y); c.scale(.6, .6); D.boss(c, { type: 'kozkanat', x: 0, y: 0, floor: 1e4, st: 'idle', t: 1, open: 0, flash: 9, face: 1, h: 120 }); c.restore(); } if (kz) TM.kizak(c, kz.x, kz.y + 3, kz.a, 0);
    if (sim.boss && !sim.boss.gizli && (sim.solen || !(sim.boss.dead > 2.6))) { sh(sim.boss.x, sim.boss.y, sim.boss.hw); D.boss(c, sim.boss); }
    for (const s of sim.shots) if (vis(s.x)) D.shot(c, s);
    // oyuncu
    if (p.biber > 0 && !p.dead) { A.glow(c, p.x, p.y - 50, 120, '#ff6a1a', .55 + .15 * Math.sin(t * 20)); for (let i = 0; i < 10; i++) { const k = (t * 2.2 + i / 10) % 1; A.glow(c, p.x - p.face * (k * 60) + Math.sin(i * 7 + t * 9) * 16, p.y - 20 - (i % 5) * 18 - k * 30, 26 * (1 - k * .7), i % 3 ? '#ff7a1e' : '#ffd27a', (1 - k) * (p.biber < 2 && Math.floor(t * 8) & 1 ? .3 : 1)); } } if (p.tuy > 0 && !p.dead) A.glow(c, p.x, p.y - 60, 90, '#a898ff', .4);
    if (!p.dead) sh(p.x, p.y, L.kayak && !kz ? 60 : 24); let sy2 = 1; if (!p.ground) sy2 = 1 + Math.min(.05, Math.abs(p.vy) / 22000);
    const sar = es && es.st === 'saril'; if (es && vis(es.x, 200)) { if (!sar) sh(es.x, es.y, 22); TM.kadin(c, es); if (es.tasi) { c.save(); c.translate(es.x + es.yon * 34, es.y - 74); if (es.tasi === 'devbut') c.scale(.55, .55); TM.kare(c, 0, es.tasi); c.restore(); } if (fin && fin.ver > 0 && fin.ver < 1) { c.save(); c.translate(p.x + 34 + (es.x - p.x - 50) * fin.ver, es.y - 78 - Math.sin(fin.ver * 3.14) * 30); c.scale(.8, .8); TM.kare(c, 0, 'but'); c.restore(); } }
    if (!sar && !(p.inv > 0 && p.inv < 5 && !p.dead && Math.floor(p.inv * 14) & 1)) { c.save(); if (sim.gec) c.globalAlpha = Math.max(0, Math.min(1, Math.abs(sim.gec.t - .3) * 5)); if (p.dead) { c.translate(p.x, p.y - 40); c.rotate(p.dead * 3); c.translate(-p.x, -p.y + 40); } if (L.kayak && !kz && !p.dead) { const a = tk.a || 0, g = -64; c.translate(p.x, p.y); c.rotate(a); c.translate(-p.x, -p.y); TM.kadin(c, { x: p.x - 34, y: p.y + g + 6, st: 'sel', yon: 1, t: 0 }); D.hero(c, { ...p, y: p.y + g, ground: true, vx: 0, land: 9, slam: 0 }, { sx: 2 - sy2, sy: sy2 }); c.restore(); TM.kizak(c, p.x, p.y + 3, a, p.vx); } else { D.hero(c, p, { sx: 2 - sy2, sy: sy2, win: !!sim.done && !(fin && (fin.gece || Math.abs(p.vx) > 45 || p.ye < 1)) }); c.restore(); } }
    if (fin && fin.yv) TM.yavru(c, fin.yv.x, fin.yv.y, fin.yv.i, fin.t > 21.2 ? -1 : 1);
    if (TM.uyku && mode === 'play' && Math.floor(t * .9) !== Math.floor((t - dt) * .9)) txt(p.x + p.face * 34, p.y - 108, 'Z' + 'z'.repeat(Math.floor(t * .9) % 3), '#dfe6f2', 22);
    A.trail(c, L.kayak && !kz ? { ...p, y: p.y - 64 } : p, SOPA[save.sopa][2]);
    if (fin && fin.gece) { c.fillStyle = 'rgba(8,10,34,.4)'; c.fillRect(cam.x - 60, cam.y - 60, VW + 120, VH + 120); A.glow(c, fin.m - 250, L.gy(fin.m) - 40, 300, '#ff9a4a', .3); }
    for (const q of parts) { const k = q.t / q.life, f = k > .5 ? (1 - k) / .5 : 1; if (q.k === 'puff') { A.puff(c, q.x, q.y, q.r * (.7 + k * 1.3), q.col, (q.al || .5) * (1 - k)); continue; } c.globalAlpha = f; if (q.k === 'txt') { if (k < .8 || Math.floor(q.t * 24) & 1) { c.globalAlpha = 1; PK.dunya(c, q.s, q.x, q.y, q.col, q.r > 31 ? 2 : 1); } c.globalAlpha = 1; continue; } else if (q.k === 'kalp') TM.kalp(c, q.x + Math.sin(q.t * 5 + q.r) * 7, q.y, q.r, f); else if (q.k === 'tencere') { c.save(); c.translate(q.x, q.y); c.rotate(Math.round(q.a / .39) * .39); TM.tencere(c, 0, 12); c.restore(); } else if (q.k === 'tuy') { c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.fillStyle = q.col; c.beginPath(); c.ellipse(0, 0, q.r, q.r * .35, 0, 0, 7); c.fill(); c.restore(); } else if (q.k === 'spark') { c.strokeStyle = q.col; c.lineWidth = q.r; c.lineCap = 'round'; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx * .028, q.y - q.vy * .028); c.stroke(); } else if (q.k === 'ember') A.glow(c, q.x, q.y, q.r * 3.4, q.col, f); else if (q.k === 'ring') { c.globalAlpha = (1 - k) * .5; c.strokeStyle = q.col; c.lineWidth = 3 * (1 - k) + .5; c.beginPath(); c.arc(q.x, q.y, q.r * (.25 + .75 * Math.sqrt(k)), 0, 7); c.stroke(); } else if (q.k === 'rock') { c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.fillStyle = q.col; c.beginPath(); c.moveTo(-q.r, -q.r * .4); c.lineTo(q.r * .2, -q.r); c.lineTo(q.r, q.r * .1); c.lineTo(0, q.r * .8); c.fill(); c.restore(); } else { c.fillStyle = q.col; c.beginPath(); c.arc(q.x, q.y, q.r * (1 - k * .5), 0, 7); c.fill(); } } c.globalAlpha = 1;
    c.restore();
    TM.hava(c, gor); c.globalAlpha = 1; if (fin && fin.kapan) { const k = Math.min(1, (fin.t - 27.6) / 1); c.fillStyle = `rgba(10,8,15,${k})`; c.fillRect(0, 0, VW, VH); if (k === 1) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); PK.yaz(c, M_(SON_SOZ[7]), PK.w / 2, PK.h / 2 - 10, '#ffe6b0', 2, .5); c.restore(); } }
    // mağarada yalnızca çevren aydınlık
    const inC = L.ceil[Math.floor(p.x / T)] ? 1 : 0; cave += (inC - cave) * Math.min(1, dt * 2.6); if (cave > .01) { const X = p.x - cam.x, Y = p.y - 60 - cam.y, gr = c.createRadialGradient(X, Y, 160, X, Y, Math.max(VW, VH) * .7); gr.addColorStop(0, 'rgba(4,4,8,0)'); gr.addColorStop(.5, `rgba(4,4,8,${.22 * cave})`); gr.addColorStop(1, `rgba(4,4,8,${.66 * cave})`); c.fillStyle = gr; c.fillRect(0, 0, VW, VH); A.glow(c, X, Y, 330, '#ff9a4a', .16 * cave * (1 + Math.sin(t * 13) * .06)); }
    if (p.inv > K_INV - .16 && p.inv < 5 && p.ctl > 0) { c.fillStyle = 'rgba(150,20,8,.28)'; c.fillRect(0, 0, VW, VH); }
    if (mode === 'title') { const g = sah.t, w = PK.w, ly = portrait ? VH * .235 : VH > 640 && VW > 1100 ? 282 : 184; TM.logo(c, VW / 2, ly, g, ly > 210 && !portrait ? 1.5 : 1); if (g > 1.2) { const s = M_(AD.o + "'nun taş devri şöleni"), y = ly / 2 + 9; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); PK.yaz(c, s, w / 2, y, '#ffe6b0', VH > 640 ? 2 : 1, .5); c.restore(); } }
    if (irisDir || iris < 1) perde(Math.max(0, iris)); if ((mode === 'play' || mode === 'paused') && !fin) pano(); PK.bas(ana, kx, ky);
  }
  // geçişler: ekran Zobu'nun çevresinde daralan bir çemberle kapanır
  function perde(k) { const X = mode === 'title' ? VW / 2 : sim.p.x - cam.x, Y = mode === 'title' ? VH / 2 : sim.p.y - 50 - cam.y, r = k * k * Math.hypot(VW, VH) * .75; c.fillStyle = '#0a080f'; c.beginPath(); c.rect(0, 0, VW, VH); c.moveTo(X + Math.max(.1, r), Y); c.arc(X, Y, Math.max(.1, r), 0, Math.PI * 2, true); c.closePath(); c.fill('evenodd'); }
  function durak() { // haritadaki ateş taşları
    sim.L.duraklar.forEach((x, i) => { if (x < cam.x - 260 || x > cam.x + VW + 260) return; const y = sim.L.gy(x) + 3, r = save.st[i], ac = i <= save.open, b = canavar(i); if (i === SON) D.cauldron(c, x + 150, sim.L.gy(x + 150), true); else if (b && !r) D.boss(c, { type: G.buildStage(i).boss.type, x: x + 150, y: sim.L.gy(x + 150), floor: sim.L.gy(x + 150), st: 'idle', t: 1, open: 0, flash: 9, face: -1, h: 150 }); D.pillar(c, x - 64, y, !!r, !ac); if (ac) { PK.dunya(c, '' + (i + 1), x - 64, y - (r ? 214 : 190), i === hedef ? '#ffd070' : '#fff6dc', 2); if (r && !b) for (let k = 0; k < 3; k++) { c.save(); if (k >= r.s) c.globalAlpha = .35; c.translate(x - 64 + (k - 1) * 38, y - 264); c.restore(); c.save(); if (k >= r.s) c.globalAlpha = .55; c.translate(x - 64 + (k - 1) * 42, y - 246); TM.kare(c, 0, 'g-gunes' + (k < r.s ? 1 : 0)); c.restore(); } } else PK.dunya(c, '?', x - 64, y - 190, '#a89a90', 2); });
  }
  const K_INV = G.TUNE.inv;

  // ── döngü ──
  const STEP = 1 / 120;
  function frame(now) {
    requestAnimationFrame(frame); let dt = Math.min(.05, (now - last) / 1000 || .016); last = now; tickGame(dt);
  }
  let hikT = 6, tokT = 7;
  function tickGame(dt) {
    A.time += dt; if (Math.abs(dt - 1 / 60) < .0025) dt = 1 / 60;
    if (irisDir) { iris += irisDir * dt * 2.6; if (irisDir < 0 && iris <= 0) { iris = 0; irisDir = 0; const f = irisCb; irisCb = null; f && f(); } else if (irisDir > 0 && iris >= 1) { iris = 1; irisDir = 0; } }
    if (mode === 'play') {
      readInput(); let k = 1; if (slow > 0) { slow -= dt; k = .3; } acc += dt * k;
      while (acc >= STEP) { acc -= STEP; sim.held = inp.j; sim.step(STEP, inp); inp.jp = inp.hp = 0; }
      if (!sim.done) { save.ist.sure += dt; if (sim.p.ground) save.ist.yol += Math.abs(sim.p.vx) * dt / T; if (TM.uyku) save.ist.uyku = 1; } events(); kadinAdim(dt); if (es && es.st === 'saril' && es.t > .9 && (inp.j || inp.h)) resultT = Math.min(resultT, .05); hud(); if (resultT > 0 && (resultT -= dt) <= 0) result();
      if (TM.soz) { txt(sim.p.x, sim.p.y - 132, TM.soz, '#ffe6b0', 26); TM.soz = null; }
      if (!sim.L.kayak && !sim.done && sim.p.ground && Math.abs(sim.p.vx) > 210 && sim.p.atk > .5 && (tokT -= dt) < 0) { tokT = R(9, 17); TM.tokez = A.time; S.play('tokez'); dust(sim.p.x, sim.p.y, 5, 120, 15); txt(sim.p.x, sim.p.y - 126, ['Hoppala!', 'Ay!', 'Tüh!'][Math.floor(Math.random() * 3)], '#ffe6b0', 26); } // sakar: ara sıra kendi ayağına takılır, hızı değişmez
      if (sim.quota && sim.count >= sim.quota && !sim.done && !sim.p.dead && (hikT -= dt) < 0) { hikT = R(5, 10); TM.hik = A.time; S.play('hik'); txt(sim.p.x, sim.p.y - 124, 'Hık!', '#d8e68a', 26); } // çok yedi
      if (sim.p.dead > .85 && !irisDir && iris === 1) { irisDir = -1; irisCb = null; }
    } else if ((mode === 'title' || mode === 'map') && !$('#yuk').classList.contains('on')) { const u = mode === 'title' ? sahneAdim(dt) : haritaAdim(); acc += dt; while (acc >= STEP) { acc -= STEP; sim.step(STEP, u); u.jp = 0; } sim.ev.length = 0; if (mode === 'title' && TM.soz) { txt(sim.p.x - (VH <= 640 ? 70 : 0), sim.p.y - 132, TM.soz, '#ffe6b0', 26); TM.soz = null; } }
    if (mode !== 'paused' && mode !== 'kroki') { for (const q of parts) { q.t += dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; if (q.k === 'puff' || q.k === 'star') { q.vx *= 1 - 2.5 * dt; } } parts = parts.filter(q => q.t < q.life); shake *= Math.exp(-dt * 11); }
    if (mode === 'play') S.magara(!!sim.L.ceil[Math.floor(sim.p.x / T)]); if (mode === 'dolap' && TM.hazir(save.tema, sim.L)) onizle(dt);
    camera(dt); draw(dt);
  }
  resize(); iris = 1;
  G.dev = { load, setMode, get fin() { return fin; }, tick: tickGame, get mode() { return mode; }, get save() { return save; }, dolap, defter, kroki, sopaSec, ayar, duvar, giy, sarildi: () => !!es && es.st === 'saril', dilSec, inp, key, metinler: () => [...Object.values(TIPS).flat(), ...Object.values(STORY).flat(), ...Object.values(PRIZE), ...SON_SOZ, ...Object.values(SOPA).flatMap(q => q.slice(0, 2)), ...GIYK.flatMap(k => GIY[k].slice(0, 2)), ...G.TAKIM.map(q => q[2]), ...Object.values(G.BELA), ...G.BASARI.flatMap(q => q.slice(0, 2)), ...Object.values(YEMEK), ...HAM, ...DEVSOZ, ...Object.values(SOZ), ...Object.values(SOZ2), ...Object.values(GUC).flatMap(q => [q[0], q[3], q[4]]), ...Object.values(BN), ...G.STAGES.map(q => q.name)].filter(Boolean), kosul,  go: i => { load(i); setMode('play'); iris = 1; irisDir = 0; }, map: () => { map(); iris = 0; tickGame(.001); }, kur: (t, i) => TM.yukle(t || save.tema, i == null ? sim.L : G.buildStage(i)), cam };
  const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => mode === 'play' || mode === 'paused' || (don === 'paused' && (mode === 'dolap' || mode === 'defter' || mode === 'ayar' || mode === 'duvar')) || mode === 'kroki' ? { d: sim.durum() } : {});
  const boot = d => { if (d && d.d && G.STAGES[d.d.i]) { load(d.d.i, d.d.cp, d.d); hazirla(() => setMode('paused')); } else title(); };
  Dil.sayfa(); title(); if (hot && hot.ready) hot.ready(boot); else if (hot && hot.data) boot(hot.data);
  if (!G.noLoop) requestAnimationFrame(frame);
})(globalThis.GB = globalThis.GB || {});
