// GÜMBÜR — ses efektleri, tamamen kodla. Müzik muzik.js içinde.
(function (G) {
  let ac, master, mus, sfx, noise, timer, calan = null, mz = null, on = { m: true, s: true }, icerde = false, sus = null, son = [0, 0], donuk = false;
  // iPhone web sesini zil sesi sayar, sessiz modda keser. Oyun kendini "medya" diye tanıtır; eski iOS için aynı işi sessizce dönen bir ses öğesi yapar
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  function kanal() {
    const ac_ = on.m || on.s; try { if (navigator.audioSession) navigator.audioSession.type = ac_ ? 'playback' : 'ambient'; } catch (e) { }
    if (!IOS) return; if (!ac_) { if (sus) sus.pause(); return; }
    if (!sus) { const n = 8000, b = new DataView(new ArrayBuffer(44 + n)), y = (i, s) => [...s].forEach((h, k) => b.setUint8(i + k, h.charCodeAt(0))); y(0, 'RIFF'); b.setUint32(4, 36 + n, true); y(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, n, true); b.setUint32(28, n, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); y(36, 'data'); b.setUint32(40, n, true); for (let i = 0; i < n; i++) b.setUint8(44 + i, 128); sus = new Audio(URL.createObjectURL(new Blob([b.buffer], { type: 'audio/wav' }))); sus.loop = true; sus.setAttribute('playsinline', ''); }
    if (sus.paused) { const p = sus.play(); if (p) p.catch(() => { }); }
  }
  const N = n => 440 * Math.pow(2, (n - 69) / 12);
  const S = G.Audio = {
    // her dokunuşta çağrılır: ses kapalı kaldıysa açar, donduysa baştan kurar
    start() {
      kanal(); if (ac && (donuk || ac.state === 'closed')) { clearInterval(timer); ac.close().catch(() => {}); ac = mz = null; } donuk = false; son = [0, 0];
      if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      ac = new C(); master = ac.createDynamicsCompressor(); master.threshold.value = -14; master.connect(ac.destination);
      mus = ac.createGain(); sfx = ac.createGain(); mus.connect(master); sfx.connect(master); S.set(on);
      const len = ac.sampleRate; noise = ac.createBuffer(1, len, len); const d = noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      mz = G.Muzik.kur(ac, mus); if (calan != null) mz.cal(calan, ac.currentTime + .15); mz.magara(icerde); timer = setInterval(tick, 40); ac.resume().catch(() => {});
    },
    set(o) { Object.assign(on, o); if (ac) { kanal(); mus.gain.value = on.m ? .5 * on.m ** 1.5 : 0; sfx.gain.value = on.s ? .6 * on.s ** 1.5 : 0; } },
    pause(p) { if (sus) p ? sus.pause() : kanal(); son = [0, 0]; if (ac) p ? ac.suspend().catch(() => {}) : ac.resume().catch(() => {}); },
    music(k) { k = String(k); if (calan === k) return; calan = k; if (mz) mz.cal(k, ac.currentTime + .15); },
    magara(v) { icerde = v; if (mz) mz.magara(v); }, // mağarada davullar susar, yankı büyür
    durum: () => ({ ac: ac ? ac.state : 'yok', t: ac ? ac.currentTime : 0, sus: !!sus && !sus.paused, donuk }),
    play(k, o = {}) { if (ac && on.s && FX[k]) FX[k](ac.currentTime, o); },
  };
  function tone(t, f, d, v, type = 'sine', to, dst = sfx, at = .004) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dst); o.start(t); o.stop(t + d + .02); }
  function hiss(t, d, v, f, q = 1, type = 'bandpass', to, dst = sfx) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b); b.connect(g); g.connect(dst); s.start(t, Math.random() * .5, d + .02); }
  const KIT = { but: 900, simit: 3200, baklava: 2600, karpuz: 1300, yumurta: 700, cay: 420 }; // çiğneme sesi: ne kadar çıtır
  const FX = {
    jump: t => { tone(t, 250, .16, .22, 'triangle', 560); },
    land: t => { tone(t, 130, .07, .16, 'sine', 70); hiss(t, .06, .08, 700); },
    swing: t => hiss(t, .15, .22, 700, 1.2, 'bandpass', 2600),
    stun: t => { tone(t, 210, .13, .55, 'triangle', 80); hiss(t, .07, .4, 1500, .8); tone(t + .05, 900, .2, .09, 'sine', 1500); },
    bat: t => { tone(t, 170, .22, .7, 'triangle', 55); hiss(t, .12, .5, 1100, .6); tone(t, 520, .16, .16, 'square', 1200); },
    combo: (t, o) => [0, 4, 7].forEach((k, i) => tone(t + i * .05, N(72 + k + Math.min(10, o.n * 2)), .18, .14, 'triangle')),
    stomp: t => tone(t, 320, .12, .34, 'triangle', 130), boing: t => { tone(t, 190, .32, .4, 'triangle', 760); tone(t + .02, 380, .28, .1, 'square', 1400); }, spring: t => { tone(t, 150, .38, .42, 'triangle', 900); },
    slamup: t => tone(t, 300, .12, .2, 'triangle', 620), slam: (t, o) => { tone(t, o.big ? 95 : 130, .34, .9, 'sine', 34); hiss(t, .24, .5, 420, .6, 'lowpass'); },
    eat: (t, o) => { if (KIT[o.kind]) for (let i = 0; i < 3; i++) hiss(t + .1 + i * .13, .05, .3, KIT[o.kind], 1.2); const k = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]; tone(t, N(74 + k[Math.min(10, o.n - 1)]), .15, .2, 'triangle'); tone(t + .045, N(81 + k[Math.min(10, o.n - 1)]), .16, .12, 'sine'); },
    sun: t => [0, 4, 7, 12, 16, 19].forEach((k, i) => tone(t + i * .07, N(69 + k), .5, .17, 'triangle')), secret: t => [0, 6, 11, 14].forEach((k, i) => tone(t + i * .06, N(72 + k), .24, .15, 'sine')),
    crack: t => { hiss(t, .2, .6, 900, .7, 'bandpass', 300); tone(t, 180, .12, .3, 'square', 60); }, clank: t => { tone(t, 900, .08, .14, 'square', 700); hiss(t, .05, .2, 3000); }, tink: t => { tone(t, 1500, .16, .16, 'triangle', 1300); tone(t, 2200, .1, .08, 'sine'); },
    hurt: t => { tone(t, 440, .3, .34, 'sawtooth', 130); }, die: t => { tone(t, 520, .8, .34, 'triangle', 70); }, splash: t => hiss(t, .42, .5, 1300, .6, 'bandpass', 350), cp: t => [0, 7, 12, 19].forEach((k, i) => tone(t + i * .09, N(62 + k), .5, .18, 'triangle')),
    creak: t => tone(t, 110, .18, .14, 'sawtooth', 160), crumble: t => hiss(t, .4, .4, 500, .6, 'lowpass'), shatter: t => { hiss(t, .22, .4, 4200, 1.4); tone(t, 1800, .12, .1, 'triangle', 900); }, spit: t => tone(t, 520, .14, .2, 'square', 190), pop: t => tone(t, 520, .07, .2, 'sine', 160), poof: t => hiss(t, .26, .3, 900, .7, 'bandpass', 2400), thud: t => tone(t, 120, .16, .5, 'sine', 45),
    snort: t => hiss(t, .26, .3, 380, 2), charge: t => tone(t, 90, .4, .3, 'sawtooth', 160), screech: t => tone(t, 1200, .28, .14, 'sawtooth', 640), croak: t => { tone(t, 120, .13, .4, 'sawtooth', 80); tone(t + .1, 100, .16, .4, 'sawtooth', 65); }, roar: t => { tone(t, 130, .8, .5, 'sawtooth', 48); hiss(t, .8, .3, 300, .8, 'lowpass'); },
    fire: t => hiss(t, .32, .4, 800, .8, 'bandpass', 300), geyser: t => hiss(t, .7, .2, 500, .5, 'lowpass', 1400), bosshit: t => { FX.bat(t); tone(t, 90, .3, .6, 'square', 50); }, daze: t => [12, 9, 5, 0].forEach((k, i) => tone(t + i * .08, N(67 + k), .2, .15, 'triangle')), bossdie: t => { for (let i = 0; i < 7; i++) FX.slam(t + i * .28, { big: 1 }); },
    heal: t => [0, 5, 9].forEach((k, i) => tone(t + i * .08, N(74 + k), .26, .14, 'sine')), quota: t => [0, 4, 7, 12].forEach((k, i) => tone(t + i * .08, N(67 + k), .32, .18, 'triangle')), need: t => [4, 0].forEach((k, i) => tone(t + i * .16, N(57 + k), .2, .2, 'square')), respawn: t => tone(t, 220, .3, .16, 'triangle', 660),
    win: t => [[0, 0], [4, .13], [7, .26], [12, .39], [7, .56], [12, .69], [16, .86]].forEach(([k, d]) => { tone(t + d, N(67 + k), .42, .24, 'triangle'); tone(t + d, N(55 + k), .42, .14, 'square'); }), ui: t => tone(t, 620, .07, .14, 'triangle', 900),
    // komik sesler
    zula: (t, o) => { const f = { kutuk: 210, kaya: 330, cali: 0, kafa: 270, agac: 170, gizli: 0 }[o.tip]; if (f) { tone(t, f, .13, .55, 'triangle', f * .55); tone(t + .05, f * 1.9, .1, .16, 'sine', f); } else hiss(t, .18, .4, 2600, .8); for (let i = 0; i < (o.n || 1); i++) tone(t + .07 + i * .06, 300 + i * 90, .16, .2, 'sine', 820 + i * 140); },
    zpatla: (t, o) => { hiss(t, .28, .6, 800, .7, 'bandpass', 260); tone(t, 150, .22, .6, 'triangle', 48); tone(t + .08, 260, .3, .28, 'sine', 1050); if (o.tip === 'gizli') FX.secret(t + .06); }, zbos: t => { tone(t, 340, .07, .4, 'triangle', 250); tone(t + .13, 340, .07, .3, 'triangle', 250); },
    davul: t => { tone(t, 150, .3, .7, 'sine', 70); hiss(t, .05, .2, 900); }, tas: t => { tone(t, 720, .22, .22, 'triangle', 640); hiss(t, .05, .25, 2600); }, sek: (t, o) => { const v = Math.min(1, o.v / 700); tone(t, 170 + v * 60, .11, .13 * v, 'triangle', 380); },
    kask: t => { tone(t, 940, .16, .5, 'triangle', 700); tone(t + .02, 1880, .45, .12, 'sine', 1500); hiss(t + .16, .14, .3, 2400); }, wake: t => tone(t, 150, .22, .28, 'sawtooth', 95), atla: t => tone(t, 300, .14, .22, 'sawtooth', 520),
    tonk: t => { tone(t, 620, .1, .55, 'triangle', 380); tone(t + .1, 1300, .5, .1, 'sine', 420); }, koca: t => [0, 4, 7, 12, 7, 12].forEach((k, i) => tone(t + i * .08, N(64 + k), .2, .2, 'triangle')),
    kapi: t => { tone(t, 330, .3, .26, 'triangle', 120); hiss(t, .26, .16, 500, .7, 'lowpass'); }, kapi2: t => { tone(t, 150, .26, .26, 'triangle', 380); }, ui: t => { tone(t, 420, .06, .3, 'triangle', 300); hiss(t, .03, .16, 1400); },
    tokez: t => { tone(t, 420, .16, .3, 'triangle', 150); hiss(t + .1, .08, .3, 900); },
    muck: t => { tone(t, 900, .1, .32, 'sine', 380); hiss(t + .02, .06, .28, 2600); [523, 659, 784].forEach((f, i) => tone(t + .16 + i * .09, f, .22, .22, 'triangle')); },
    // sopanın kendi sesi, vuruşun üstüne biner
    sopa: (t, o) => ({ tas: () => { tone(t, 300, .07, .3, 'triangle', 170); hiss(t, .04, .22, 2400); }, tahta: () => { tone(t, 430, .08, .34, 'triangle', 300); tone(t, 880, .05, .12, 'sine'); }, kemik: () => { tone(t, 980, .06, .26, 'triangle', 760); tone(t + .035, 1240, .05, .16, 'triangle', 980); }, yumus: () => { hiss(t, .1, .42, 520, .9, 'lowpass', 180); tone(t, 190, .1, .26, 'sine', 90); }, terlik: () => { hiss(t, .05, .75, 1900, .7, 'bandpass', 700); tone(t, 260, .05, .2, 'square', 120); }, tava: () => { tone(t, 740, .7, .22, 'sine', 730); tone(t, 1187, .5, .13, 'sine', 1180); tone(t, 1964, .3, .08, 'sine'); hiss(t, .03, .3, 3200); }, buz: () => { [1900, 2500, 3300].forEach((f, i) => tone(t + i * .025, f, .16, .1, 'sine', f * .96)); hiss(t, .06, .16, 5200, 1, 'highpass'); }, altin: () => { [1047, 1568, 2093].forEach((f, i) => tone(t + i * .03, f, .4, .12, 'triangle')); hiss(t, .04, .22, 2400); } }[o.m] || (() => { }))(),
    yenitat: t => [0, 4, 7, 11].forEach((k, i) => tone(t + .12 + i * .055, N(76 + k), .22, .11, 'triangle')), isir: (t, o) => { for (let i = 0; i < 2; i++) hiss(t + i * .05, .07, .5, [900, 1400, 700, 1100, 500][o.n - 1], 1, 'bandpass', 420); tone(t, 200 + o.n * 45, .09, .3, 'triangle', 110); }, ziyafet: t => { FX.gegir(t + .25); [0, 4, 7, 12, 16].forEach((k, i) => tone(t + i * .07, N(67 + k), .34, .18, 'triangle')); }, devdus: t => { tone(t, 120, .3, .8, 'sine', 38); hiss(t, .2, .4, 380, .6, 'lowpass'); },
    kat: (t, o) => [0, 5, 9].forEach((k, i) => tone(t + i * .05, N(70 + o.m * 3 + k), .2, .14, 'square')), can: t => [0, 4, 7, 12, 7, 12, 16, 19].forEach((k, i) => tone(t + i * .075, N(72 + k), .26, .2, 'triangle')), tamkalp: t => [0, 5, 9, 12].forEach((k, i) => tone(t + i * .07, N(72 + k), .3, .16, 'sine')), torba: t => { for (let i = 0; i < 9; i++) tone(t + i * .035, 1500 + Math.random() * 1400, .12, .09, 'triangle'); },
    guc: (t, o) => { tone(t, 180, .5, .3, 'sawtooth', 900); [0, 7, 12, 19].forEach((k, i) => tone(t + .1 + i * .06, N(60 + k), .4, .16, 'square')); if (o.g === 'biber') hiss(t, .6, .4, 700, .8, 'bandpass', 2600); }, gucbitti: t => tone(t, 700, .3, .18, 'triangle', 220), cift: t => { hiss(t, .16, .3, 900, 1, 'bandpass', 2800); tone(t, 420, .16, .2, 'triangle', 860); },
    patla: t => { tone(t, 140, .5, 1, 'sine', 30); hiss(t, .5, .8, 900, .5, 'lowpass', 120); hiss(t, .08, .5, 2600); }, fitil: t => { hiss(t, .9, .22, 4200, 1.5, 'bandpass', 6200); for (let i = 0; i < 4; i++) tone(t + i * .24, 700 + i * 160, .06, .14, 'square'); }, vrak: t => { tone(t, 170, .1, .32, 'sawtooth', 110); tone(t + .11, 230, .13, .32, 'sawtooth', 130); }, sicra: t => tone(t, 150, .08, .18, 'sine', 80), vik: t => { tone(t, 900, .1, .2, 'square', 1500); tone(t + .12, 1100, .1, .18, 'square', 1700); }, kay: t => hiss(t, .5, .22, 1500, .8, 'bandpass', 600), hihi: t => [0, 1, 2, 3].forEach(i => tone(t + i * .09, 880 + (i & 1) * 160, .07, .16, 'triangle', 700)), ip: t => tone(t, 900, .3, .13, 'triangle', 260), bitti: t => [7, 5, 3, 0].forEach((k, i) => tone(t + i * .2, N(55 + k), .4, .22, 'triangle')),
    dalgaK: t => [0, 4, 7].forEach((k, i) => tone(t + i * .12, N(64 + k), .4, .24, 'square')), kap: t => { tone(t, 700, .12, .3, 'square', 300); hiss(t, .06, .3, 1800); }, geri: t => [0, 7, 12].forEach((k, i) => tone(t + i * .05, N(74 + k), .2, .18, 'triangle')), yiyor: t => { for (let i = 0; i < 3; i++) hiss(t + i * .14, .05, .3, 1100, 1.2); },
    otur: t => { tone(t, 120, .16, .6, 'sine', 55); [0, 5, 9].forEach((k, i) => tone(t + .1 + i * .06, N(72 + k), .22, .15, 'triangle')); }, bosaldi: t => [7, 4, 0].forEach((k, i) => tone(t + i * .18, N(55 + k), .4, .3, 'sawtooth')), gumgum: t => { for (const d of [0, .5]) tone(t + d, 70, .4, 1, 'sine', 28); }, acim: t => { tone(t, 95, .5, .5, 'sawtooth', 70); tone(t + .4, 80, .5, .4, 'sawtooth', 110); },
    atti: t => hiss(t, .14, .18, 900, 1.2, 'bandpass', 2200), yedi: t => { for (let i = 0; i < 2; i++) hiss(t + i * .1, .06, .35, 900, 1.2); }, besle: t => { tone(t, 90, .2, .6, 'sine', 60); for (let i = 0; i < 3; i++) hiss(t + .05 + i * .12, .07, .4, 700, 1); [0, 7].forEach((k, i) => tone(t + .1 + i * .07, N(69 + k), .25, .16, 'triangle')); }, doydu: t => { for (let i = 0; i < 12; i++) tone(t + i * .06, 72 - i * 2 + (i & 1) * 16, .08, .45 * (1 - i / 16), 'sawtooth', 50); },
    hik: t => { tone(t, 300, .09, .4, 'triangle', 900); hiss(t + .07, .05, .2, 1800); },
    gegir: t => { for (let i = 0; i < 15; i++) tone(t + i * .043, 105 - i * 2.4 + (i & 1) * 26, .06, .42 * (1 - i / 22), 'sawtooth', 62); hiss(t, .65, .22, 240, 1.4, 'bandpass', 120); },
  };
  function tick() {
    if (!ac || ac.state !== 'running') return; const w = performance.now(); if (ac.currentTime !== son[0] || !son[1]) son = [ac.currentTime, w]; else if (w - son[1] > 1500 && !document.hidden) donuk = true; // iOS bazen "çalışıyor" der ama saat durur
    mz.bekle(ac.currentTime + .05); if (on.m) mz.adim(ac.currentTime + .22, 8); else mz.bekle(ac.currentTime + .22);
  }
})(globalThis.GB = globalThis.GB || {});
