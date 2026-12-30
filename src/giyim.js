// Giyilenler, sayaçlar, başarılar. Görüntüden bağımsız, DOM çağırmaz. Hiçbiri güç vermez.
(function (G) {
  // [ad, laf, yer, çizim, açılma koşulu]. Yerler: bas, yuz, sirt, post, ayak (Zobu); sac, taki, elbise (Gonca)
  G.GIYIM = {
    yaprak: ['Yaprak taç', 'Sulamayı unutma', 'bas', 'yaprak', ['zul', 25]], tencere: ['Tencere miğfer', 'Gonca bunu arıyordu', 'bas', 'tencere', ['bay', 10]],
    yavru: ['Uyuyan yavru', 'Sakın uyandırma', 'bas', 'yavru', ['ser', 100]], kafatasi: ['Mamut kafatası', 'İçi biraz tozlu', 'bas', 'kafatasi', ['bol', 6]],
    hasir: ['Hasır şapka', 'Keçi kenarından yedi', 'bas', 'hasir', ['yol', 2000]], bere: ['Ponponlu bere', 'Kulakları üşümüş', 'bas', 'bere', ['bol', 4]], fotr: ['Fötr şapka', 'Dedesinin dedesinden', 'bas', 'fotr', ['vur', 400]], silindir: ['Silindir şapka', 'İçinden tavşan çıkmadı', 'bas', 'silindir', ['sar', 8]], kasket: ['Kemikli kasket', 'Mahallenin en havalısı', 'bas', 'kasket', ['zip', 600]],
    gozluk: ['Taş gözlük', 'Önünü pek görmüyor', 'yuz', 'gozluk', ['gun', 9]], ciceksakal: ['Çiçekli sakal', 'Arılar da beğendi', 'yuz', 'ciceksakal', ['sar', 5]],
    leopar: ['Leopar post', 'Boyama, kimse incinmedi', 'post', 1, ['yol', 3000]], buzpost: ['Buz kürkü', 'Yazın hiç giyilmez', 'post', 2, ['bol', 5]],
    hawaii: ['Tatil gömleği', 'Denizi hiç görmedi', 'post', 3, ['yem', 400]], orgu: ['Örgü yelek', 'Gonca ördü, biraz dar', 'post', 4, ['sar', 6]], yaprakpost: ['Yaprak takım', 'Rüzgârda dikkat', 'post', 5, ['zul', 15]], mayo: ['Dede mayosu', 'O zaman modaydı', 'post', 6, ['dus', 5]], damat: ['Damatlık', 'Gonca henüz bilmiyor', 'post', 7, ['bol', 9]],
    pelerin: ['Köz pelerini', 'Uçurmuyor, denedik', 'sirt', 'pelerin', ['bol', 9]],
    cizme: ['Kürk çizme', 'Sol teki kimde?', 'ayak', 1, ['bol', 4]], kosu: ['Kemik Koşar', 'Son model, taş taban', 'ayak', 2, ['yol', 1000]], basket: ['Mağara Basket', 'Zıplatmaz ama havalı', 'ayak', 3, ['zip', 300]],
    koyun: ['Koyun botu', 'Koyun hâlâ üşüyor', 'ayak', 4, ['sar', 3]], sisme: ['Ay botu 3000', 'Aya gitmedi, gidecek', 'ayak', 5, ['dus', 10]],
    cicektac: ['Çiçek taç', 'Zobu topladı, çiçekler biraz ezilmiş', 'sac', 'cicektac', ['sar', 2]], toka: ['Kemik toka', 'Zobu ile takım', 'sac', 'toka', ['bol', 1]],
    kolye: ['Diş kolye', 'Gurgur\'un süt dişleri', 'taki', 'kolye', ['bol', 3]], solen: ['Şölen elbisesi', 'Tek leke yok, henüz', 'elbise', 1, ['yem', 600]], kiselb: ['Kış elbisesi', 'Cebinde sıcak taş var', 'elbise', 2, ['bol', 5]],
    genis: ['Plaj şapkası', 'Gölgesine iki kişi sığar', 'sac', 'genis', ['yem', 300]], gbere: ['Pembe bere', 'Ponponu gerçek bulut', 'sac', 'gbere', ['bol', 4]], klos: ['Çan şapka', 'Eski ama çok şık', 'sac', 'klos', ['vur', 250]], kocayaprak: ['Koca yaprak', 'Şapka, şemsiye, salata', 'sac', 'kocayaprak', ['zul', 10]],
    yazlik: ['Çiçekli yazlık', 'Kelebekler peşinde', 'elbise', 3, ['bol', 0]], puantiye: ['Puantiyeli elbise', 'Anneannesinin sandığından', 'elbise', 4, ['ser', 60]], yaprakelb: ['Yaprak elbise', 'Her sabah taze', 'elbise', 5, ['zul', 40]], palto: ['Kürklü palto', 'İçinde üç kazak var', 'elbise', 6, ['bol', 6]], kot: ['Tişört ve kot etek', 'Kot henüz icat edilmedi', 'elbise', 7, ['zip', 450]], orguelb: ['Örgü elbise', 'Kendi ördü, tam oldu', 'elbise', 8, ['sar', 7]],
  };
  G.GONCANIN = { sac: 1, taki: 1, elbise: 1 };
  // ikisi birden giyince sarılma değişir: [Zobu'nunki, Gonca'nınki, laf, renkler]
  G.TAKIM = [['buzpost', 'kiselb', 'Sıcacık!', ['#ffffff', '#cfe2f0', '#9adcf8']], ['leopar', 'solen', 'Şölen var!', ['#ffd84a', '#ff8a2e', '#ff6a7a']], ['hawaii', 'yazlik', 'Tatil başladı!', ['#6ee0dc', '#ffd84a', '#ff8ab0']], ['yaprakpost', 'yaprakelb', 'Yemyeşil!', ['#6fae3c', '#cff08a', '#5a9a34']], ['orgu', 'orguelb', 'Yumuşacık!', ['#ffd070', '#ffc0d4', '#fffaf0']], ['fotr', 'klos', 'Eski günler!', ['#ffd070', '#e8c070', '#fff4e0']], ['damat', 'puantiye', 'Çok şıksın!', ['#ffffff', '#e2402c', '#ffd84a']], ['ciceksakal', 'cicektac', 'Bahar geldi!', ['#ff8ab0', '#fff4e0', '#ffd84a']]];
  G.istYeni = st => ({ sure: 0, yol: 0, zip: 0, vur: 0, ser: 0, bay: 0, dus: 0, yem: 0, zul: 0, sar: Object.keys(st || {}).length, uzun: 0, uyku: 0, temiz: 0, bel: {}, ye: {} }); // eski kayıtta biten bölüm kadar sarılmış sayılır
  G.BELA = { pit: 'Yırtıcı', boga: 'Boynuzlu', dik: 'Dikenli', uc: 'Uçan', tuk: 'Tüküren yılan', balik: 'Hamsi', orumcek: 'Örümcek', kurbaga: 'Kurbağa', paytak: 'Paytak', asirgan: 'Yemek hırsızı', korbocek: 'Kor böceği', gurgur: 'Gurgur', buzdis: 'Buzdiş', kozkanat: 'Közkanat', baca: 'Baca', sarkit: 'Buz sarkıtı', cukur: 'Çukur', kaza: 'Kendi sakarlığı' };
  G.BASARI = [['Hamsiye yenildi', 'Bir hamsi bayılttı', i => i.bel.balik > 0], ['Bekletti', "Gonca'yı bir bölümde 10 dakika bekletti", i => i.uzun >= 600], ['Kalın kafa', '50 kez bayıldı', i => i.bay >= 50], ['Horul horul', 'Ayakta uyuyakaldı', i => i.uyku > 0], ['Dipsiz mide', '1.000 yemek yedi', i => i.yem >= 1000], ['Pervane', '500 kez sopa savurdu', i => i.vur >= 500], ['Pırıl pırıl', 'Bir canavarı hiç yara almadan yendi', i => i.temiz > 0], ['Moda ikonu', '10 parça kıyafet açtı', (i, n) => n >= 10]];
  // kimin vurduğu: en yakındaki tehlike
  G.vuran = s => {
    const p = s.p, d = q => Math.hypot(q.x - p.x, q.y - p.y); let a = 'kaza', m = 190;
    for (const q of s.gey) if (q.on && Math.abs(q.x - p.x) < 70) return 'baca'; for (const q of s.ice) if (q.st >= 2 && Math.abs(q.x - p.x) < 50 && q.t < .3) return 'sarkit';
    if (s.boss) return s.boss.type; for (const e of s.ents) if (e.st === 'act' && d(e) < m) { m = d(e); a = e.type; } return a;
  };
})(globalThis.GB = globalThis.GB || {});
