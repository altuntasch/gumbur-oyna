// GÜMBÜR — uzay sezonunun bölüm verisi. taspolis.js'ten sonra yüklenir, bölümleri aynı listenin sonuna ekler. DOM çağırmaz.
// Yeni parçalar levels.js içindeki Builder'da: .tv tavanda gezen, .isik yer çekimini çeviren sütun, .ak hava akımı, .gt gök taşı, .parca saklı UFO parçası
(function (G) {
  const T = G.T, ILK = G.STAGES.length, SON = ILK + 13;
  Object.assign(G.DEKOR, {
    ayarac: { w: 4, b: [[0, 2, 4]] }, mkulube: { w: 4, b: [[0, 3, 4]], yay: [3, 118], tur: 2 }, put: { w: 2, b: [[0, 2, 2]] }, ctezgah: { w: 4, b: [[0, 3, 4]], yay: [3, 124], tur: 2 }, tencereb: { w: 4, b: [[0, 4, 4]], yay: [4, 124], tur: 2 }, kavanozb: { w: 3, b: [[0, 5, 3]], tur: 3 }, bos: { w: 3, b: [[0, 5, 3]] },
    masau: { w: 5, b: [[0, 2, 5]] }, konsol: { w: 3, b: [[0, 2, 3]] }, koltuku: { w: 2 }, bulutz: { w: 4, b: [[0, 1, 4]], yay: [1, 124] }, petekb: { w: 3, b: [[0, 3, 3]] }, bayraku: { w: 1 }, mangal: { w: 2 }, tabela: { w: 3 }, taht: { w: 7 }, sutunc: { w: 1 }, kraterk: { w: 3 }, uydu: { w: 3 }, kristal: { w: 3, tur: 2 }, tencereev: { w: 4 },
    tabcorba: { w: 3 }, tabburger: { w: 3 }, tabmuze: { w: 3 }, tabkral: { w: 3 }, tabufo: { w: 3 },
  });
  G.SEZON.push({ ad: 'Uzay', ilk: ILK, son: SON }); G.sezon = i => i >= ILK && i <= SON ? 2 : i >= G.SEZON[1].ilk ? 1 : 0;
  const eski = G.zorluk; G.zorluk = i => i >= ILK ? Math.min(1, .18 + (i - ILK) * .062) : eski(i);
  const AY = 'peynir tup peynir nar|simit peynir halkas|but kebap pizza|devpeynir devburger', MARS = 'marsbiber tup marsbiber tup2|taco marsbiber patates|kebap burger but|devburger devdoner', CELIK = 'tup tup2 tup elma|halkas simit kurabiye|burger pizza donut|devdonut devpizza';

  G.STAGES.push(
    // 1. Akşam yemeğinden sonra, mağaranın çevresinde el ele
    { name: 'Gece Yürüyüşü', theme: 0, sd: 71, sof: 'nar mantar elma kiraz|simit peynir yumurta|but baklava pide|devkarpuz devbut', make: b => b.b(22)
      .g(15).tip(3, 'ikili').f(6, 1, 'bugday', 5).z(13, 'cali', 'nar+nar mantar')
      .g(12, 5).f(1, 1, 'mantar', 4).p(5, 3, 4).f(5, 3, 'nar', 4).z(10, 'agac', 'karpuz nar+nar karpuz')
      .gap(3).arc(-1, 1, 5)
      .g(14, 4).tip(1, 'degis').hid(6, 5, 'bal').f(5, 4, 'nar', 3).e('civik', 10).f(2, 1, 'bugday', 4)
      .g(6, 6).f(1, 1, 'mantar', 4)
      .g(13, 5).cp(1).tip(3, 'isiklar').e('vizviz', 7, 4).sp(4).box(6, 6, 4).f(6, 6, 'baklava', 4).z(11, 'kutuk', 'nar mantar+mantar but')
      .gap(4).mv(0, 0, 2, 2, 0, 3.8).arc(-1, 2, 6)
      .g(12, 6).kapi(4, 'a').e('civik', 8).f(1, 1, 'nar', 3).br(10, 0, 1, 3, 'nar')
      .g(5, 8).f(1, 1, 'mantar', 3).gap(3).p(1, 1, 1).f(1, 1, 'nar')
      .g(16, 5).tip(1, 'vizbin').e('vizviz', 7, 3).e('civik', 11).p(4, 3, 3).p(8, 5, 4).f(8, 5, 'simit', 4).sun(9, 7).z(14, 'kup', 'nar+nar simit+simit')
      .gap(4).cr(0, 1, 2).cr(2, 2, 2).arc(0, 3, 4)
      .g(12, 7).cp(1).f(3, 1, 'bugday', 5).e('civik', 7).z(10, 'kaya', 'mantar baklava+baklava').parca(5, 0)
      .g(10, 4).e('vizviz', 4, 5).p(3, 3, 3).p(6, 5, 3).f(6, 5, 'nar', 3).sun(7, 7)
      .g(5, 6).f(1, 1, 'mantar', 3).gap(5).mv(0, 0, 2, 0, 2, 3.4).mv(3, 1, 2, 0, 1.6, 3.6).f(1, 3, 'nar', 3)
      .g(14, 5).kapi(2, 'b').e('vizviz', 7, 4).e('civik', 10).f(5, 1, 'bugday', 5).o(8, 4, 'kalp')
      .g(20, 4).f(2, 1, 'nar', 5).z(9, 'agac', 'karpuz nar karpuz').end(14, 'isinla')
      .oda(4, b => b.roof(3).g(9, 4).kapi(2, 'a').f(4, 1, 'mantar', 4).z(7, 'yuva', 'yumurta+yumurta')
        .g(6, 6).e('civik', 3).f(1, 1, 'bal', 2).gap(4).mv(0, 0, 2, 2, 0, 3.6).arc(-1, 2, 6, 'nar')
        .g(11, 5).p(3, 2, 3).p(6, 4, 3).sun(7, 4).z(9, 'gizli', 'baklava+but', 1).o(4, 1, 'torba')
        .g(9, 4).f(1, 1, 'simit', 3).kapi(6, 'b')) },
    // 2. UFO'nun içi: yer çekimi kapalı, zıplama havada kulaca dönüşür
    { name: "UFO'nun İçi", theme: 0, sd: 72, sof: CELIK, make: b => b.b(23).roof(2)
      .g(14).tip(3, 'kulac').d(8, 'konsol').f(4, 3, 'bugday', 6).f(4, 6, 'nar', 6)
      .g(8, 7).f(1, 2, 'mantar', 5).g(10, 4).tip(1, 'kask').e('parlak', 6).f(2, 4, 'nar', 6).z(3, 'kapsul', 'nar+nar mantar')
      .gap(5).arc(0, 4, 5).box(2, 1, 1).f(2, 6, 'simit')
      .g(12, 5).cp(1).box(4, 3, 4, 1).f(4, 1, 'nar', 4).f(4, 5, 'baklava', 4).e('kopukcu', 9).tip(6, 'kopukcu')
      .g(4, 9).f(1, 1, 'mantar', 2).g(4, 4).f(0, 5, 'nar', 3).g(4, 9).f(1, 1, 'mantar', 2)
      .g(14, 4).tv('kabuklu', 7).tip(1, 'kabuklu').f(3, 1, 'bugday', 8).z(12, 'otomatu', 'nar simit+simit but').p(5, 5, 4).sun(6, 6.4)
      .gap(6).mv(0, 2, 2, 0, 3, 4).mv(4, 5, 2, 0, -3, 4).f(1, 4, 'nar', 4)
      .g(12, 5).cp(1).kapi(4, 'a').e('parlak', 8).f(1, 2, 'mantar', 3).o(6, 5, 'isin').tip(5, 'isin')
      .roof(5).g(12, 4).f(1, 1, 'nar', 10).e('civik', 6).e('civik', 9).roof(2)
      .g(12, 4).box(2, 5, 3).f(2, 7, 'baklava', 3).box(7, 3, 3).f(7, 5, 'simit', 3).z(8, 'robotz', 'nar+nar simit but').e('vizviz', 5, 6)
      .gap(8).arc(0, 3, 8, 'nar').box(3, 5, 2).f(3, 7, 'simit', 2).cr(3, 1, 2)
      .g(13, 6).cp(1).e('kopukcu', 9).br(11, 0, 1, 4, 'nar').f(3, 1, 'bugday', 6).f(3, 5, 'mantar', 6)
      .g(12, 4).d(2, 'konsol').d(6, 'koltuku').parca(9, 0).tv('kabuklu', 5).f(3, 6, 'nar', 5).hid(10, 6, 'bal')
      .g(4, 8).f(1, 2, 'simit', 2).gap(7).box(0, 1, 2).box(5, -2, 2).f(0, 3, 'nar', 2).f(5, 0, 'nar', 2).sun(3, 3.4)
      .g(14, 5).kapi(3, 'b').e('parlak', 7).e('parlak', 11).f(4, 3, 'mantar', 7).o(9, 6, 'kalp')
      .g(18, 4).f(2, 1, 'nar', 5).d(13, 'konsol').z(3, 'kapsul', 'simit+simit but').end(10, 'kapsul')
      .oda(23, b => b.roof(2).g(8, 4).kapi(2, 'a').f(3, 4, 'nar', 5).g(4, 8).f(0, 2, 'simit', 4).gap(6).arc(0, 2, 6, 'nar').box(2, 0, 2)
        .g(10, 5).e('kopukcu', 5).box(3, 5, 4).f(3, 7, 'baklava', 4).sun(4, 3).z(8, 'gizli', 'baklava+but', 1).g(9, 4).kapi(6, 'b').o(2, 4, 'can').f(1, 1, 'mantar', 4)) },
    // 3. Ay: yarım yer çekimi, uzun zıplayış
    { name: 'Ay', theme: 0, sd: 73, sof: AY, make: b => b.b(24)
      .g(16).tip(3, 'ay').d(8, 'bayraku').f(5, 1, 'bugday', 6).f(5, 4, 'nar', 6)
      .g(8, 8).f(1, 1, 'mantar', 5).gap(6).arc(0, 3, 6)
      .g(14, 5).tip(1, 'kurt').e('kurt', 7).z(12, 'kristalz', 'nar+nar mantar').f(2, 1, 'bugday', 4).p(4, 5, 5).f(4, 5, 'nar', 5)
      .g(16, 4).cp(2).d(6, 'ayarac').f(6, 2, 'mantar', 4).e('civik', 12).p(10, 4, 3).p(13, 8, 3).f(13, 8, 'baklava', 3).sun(14, 9.4)
      .gap(8).arc(0, 3, 8)
      .g(10, 6).kapi(4, 'a').e('kurt', 8).f(1, 1, 'nar', 3)
      .g(5, 10).f(1, 1, 'simit', 3).gap(7).mv(2, -2, 2, 0, 3, 4.4).f(2, 4, 'nar', 3)
      .g(16, 5).cp(1).gy(5, 0).gy(9, .5).f(3, 1, 'bugday', 9).e('vizviz', 7, 5).z(14, 'kapsul', 'nar+nar simit but').p(6, 6, 4).f(6, 6, 'simit', 4).o(8, 8, 'tokmak').tip(4, 'tokmak')
      .g(12, 7).e('kurt', 4).e('kurt', 9).f(1, 1, 'mantar', 9).f(4, 5, 'nar', 4)
      .gap(9).cr(1, 1, 2).cr(5, 3, 2).arc(0, 5, 9, 'nar')
      .g(14, 5).d(4, 'uydu').e('civik', 9).z(11, 'uydu', 'nar mantar+mantar but').f(2, 1, 'bugday', 6).hid(5, 5, 'bal')
      .g(4, 9).g(12, 5).cp(5).p(2, 5, 3).p(7, 8, 3).sun(8, 9.4).f(2, 5, 'nar', 3).parca(9, 0).e('vizviz', 5, 6)
      .gap(6).p(1, 3, 1).p(4, 6, 1).f(1, 3, 'nar').f(4, 6, 'simit')
      .g(14, 7).kapi(3, 'b').e('kurt', 8).br(11, 0, 1, 6, 'nar').f(5, 1, 'mantar', 3).o(6, 5, 'kalp')
      .g(12, 4).sp(3).p(5, 9, 5).f(5, 9, 'baklava', 5).e('civik', 7).f(1, 1, 'bugday', 6)
      .gap(5).arc(0, 3, 5)
      .g(20, 5).e('kurt', 4).f(3, 1, 'nar', 7).d(7, 'ayarac').z(12, 'kristalz', 'simit+simit but').end(16, 'bayrak')
      .oda(24, b => b.roof(2).g(8, 4).kapi(2, 'a').f(3, 1, 'nar', 4).gap(6).arc(0, 3, 6, 'nar').g(10, 5).e('kurt', 5).p(2, 4, 3).p(6, 7, 3).sun(7, 7).f(2, 4, 'simit', 3)
        .gap(5).mv(1, 0, 2, 2, 0, 3.6).f(1, 3, 'mantar', 3).g(10, 4).e('civik', 5).kapi(8, 'b').z(3, 'gizli', 'baklava+baklava', 1).o(6, 4, 'can')) },
    // 4. Canavar: Ay Solucanı
    { name: 'Ay Solucanı', theme: 0, sd: 74, sof: AY, make: b => b.b(24).arena('aysol', b => b.p(8, 4, 3).p(13, 4, 3).p(3, 6, 3).p(18, 6, 3).f(3, 6, 'nar', 3).f(18, 6, 'nar', 3)) },
    // 5. Mars: Çamurluların köyü
    { name: 'Kızıl Çöl', theme: 0, sd: 75, sof: MARS, make: b => b.b(25)
      .g(15).tip(3, 'mars').f(5, 1, 'bugday', 5).z(12, 'mantaru', 'nar+nar mantar')
      .g(14, 5).tip(1, 'camurlu').e('camurlu', 8).d(2, 'mkulube').f(2, 5, 'nar', 4).f(8, 1, 'mantar', 4)
      .gap(4).arc(-1, 2, 6)
      .g(16, 4).cp(1).e('camurlu', 7).e('kurtk', 12).p(5, 3, 4).p(9, 6, 4).f(5, 3, 'nar', 4).f(9, 6, 'simit', 4).sun(11, 7.4)
      .g(5, 7).f(1, 1, 'mantar', 3)
      .g(14, 4).d(4, 'put').tip(2, 'put').f(4, 2, 'baklava', 2).e('camurlu', 9).e('camurlu', 12).z(1, 'yumurtau', 'simit nar+nar')
      .gap(6).mv(0, 0, 2, 3, 0, 4).arc(0, 3, 6)
      .g(12, 6).cp(1).kapi(4, 'a').o(7, 1, 'kopukt').tip(6, 'kopukt').e('civik', 10).f(1, 1, 'bugday', 3)
      .g(16, 5).e('kurtk', 4).e('kurtk', 9).e('vizviz', 7, 4).f(2, 1, 'nar', 10).p(6, 4, 4).f(6, 4, 'mantar', 4).z(14, 'kapsul', 'nar simit+simit but')
      .g(4, 8).gap(5).cr(0, 0, 2).cr(3, 1, 2).arc(0, 2, 5, 'nar')
      .g(18, 5).cp(1).d(2, 'mkulube').d(8, 'mkulube').f(2, 6, 'nar', 4).f(8, 6, 'baklava', 4).sun(9, 8).e('camurlu2', 14).f(13, 1, 'bugday', 4)
      .gap(3).p(1, 2, 1).f(1, 2, 'nar')
      .g(14, 6).gy(4, 0).gy(7, .33).gy(10, .66).f(3, 1, 'mantar', 9).e('vizviz', 6, 5).p(5, 3, 4).f(5, 3, 'simit', 4).parca(12, 0)
      .g(12, 4).kapi(3, 'b').e('camurlu', 7).br(10, 0, 1, 4, 'nar').hid(6, 5, 'bal').f(4, 1, 'nar', 5)
      .gap(6).mv(1, 0, 2, 0, 3, 3.6).f(1, 5, 'nar', 3).p(4, 2, 1)
      .g(16, 6).e('kurtk', 5).e('camurlu', 10).z(13, 'mantaru', 'nar+nar simit but').f(2, 1, 'bugday', 8).o(8, 4, 'kalp').p(7, 3, 3)
      .g(20, 4).d(2, 'mkulube').f(2, 5, 'mantar', 4).f(8, 1, 'nar', 4).d(9, 'mangal').end(15, 'kapi26')
      .oda(25, b => b.roof(2).g(9, 4).kapi(2, 'a').f(4, 1, 'nar', 4).e('camurlu', 7).gap(5).mv(0, 0, 2, 2, 0, 3.6).arc(0, 3, 5).g(12, 5).p(2, 3, 3).p(6, 6, 3).sun(7, 6).f(2, 3, 'simit', 3).e('kurtk', 8)
        .g(9, 4).kapi(6, 'b').z(2, 'gizli', 'baklava+but+baklava', 1).o(4, 1, 'can')) },
    // 6. Mars şehri: tencere evler, tüp yemek
    { name: 'Mars Şehri', theme: 0, sd: 76, sof: MARS, make: b => b.b(26)
      .g(16).tip(3, 'marssehir').d(9, 'tabcorba').f(5, 1, 'bugday', 4).z(14, 'otomatu', 'nar+nar simit')
      .g(16, 4).tip(1, 'parlak').d(3, 'ctezgah').f(3, 6, 'nar', 4).e('parlak', 11).f(9, 1, 'mantar', 4)
      .gap(3).arc(-1, 2, 5)
      .g(18, 5).cp(1).d(4, 'tencereb').f(4, 7, 'baklava', 4).e('parlak', 11).e('vizviz', 9, 5).p(11, 4, 4).f(11, 4, 'nar', 4).z(16, 'robotz', 'nar+nar simit but')
      .g(5, 7).f(1, 1, 'mantar', 3).gap(5).mv(0, 0, 2, 3, 0, 3.8).arc(0, 2, 5)
      .g(14, 5).kapi(3, 'a').e('civik', 7).e('civik', 11).f(5, 1, 'bugday', 6).o(8, 3, 'yorunge').tip(6, 'yorunge')
      .g(20, 4).cp(1).d(3, 'ctezgah').d(9, 'tencereb').f(3, 6, 'nar', 4).f(9, 8, 'simit', 4).sun(11, 9.4).e('parlak', 15).e('parlak', 18)
      .gap(4).cr(0, 1, 2).cr(2, 2, 2).arc(0, 3, 4)
      .g(16, 6).bant(2, 7, 150).f(2, 1, 'mantar', 7).e('camurlu', 12).e('vizviz', 6, 4).z(14, 'tencerez', 'mantar nar+nar but').p(6, 4, 4).f(6, 4, 'nar', 4)
      .g(4, 9).f(1, 1, 'simit', 2)
      .g(18, 4).cp(1).d(2, 'tabburger').ic(7, 9, 'kasikd').ic(11, 9, 'kasikd').e('parlak', 9).e('civik', 14).f(6, 1, 'bugday', 7).parca(16, 0).p(8, 4, 4).f(8, 4, 'nar', 4)
      .gap(7).mv(0, 0, 2, 2, 0, 3.6).mv(5, 1, 2, 0, 2, 3.6).f(1, 3, 'nar', 5)
      .g(20, 5).d(2, 'tencereb').d(12, 'ctezgah').f(2, 8, 'mantar', 4).f(12, 7, 'baklava', 4).p(7, 6, 4).sun(8, 7.4).e('parlak', 9).e('camurlu2', 18).o(4, 1, 'kalp')
      .g(14, 5).kapi(3, 'b').e('kopukcu', 9).br(12, 0, 1, 4, 'nar').f(5, 1, 'nar', 4).hid(7, 5, 'bal')
      .gap(3).p(1, 1, 1).f(1, 1, 'nar')
      .g(22, 4).e('parlak', 5).f(2, 1, 'bugday', 6).z(9, 'otomatu', 'simit+simit but').d(12, 'mangal').end(17, 'meydan')
      .oda(26, b => b.roof(3).g(9, 4).kapi(2, 'a').d(5, 'masau').f(5, 2, 'simit', 4).g(8, 6).e('parlak', 5).f(1, 1, 'nar', 5).gap(4).mv(0, 0, 2, 2, 0, 3.4).arc(-1, 2, 6)
        .g(12, 5).bant(1, 6, -160).f(1, 1, 'mantar', 6).p(5, 4, 3).sun(6, 4).z(9, 'gizli', 'baklava+but', 1).o(3, 1, 'can').g(8, 4).kapi(5, 'b').f(1, 1, 'nar', 3)) },
    // 7. Canavar: Mars Pehlivanı
    { name: 'Er Meydanı', theme: 0, sd: 77, sof: MARS, make: b => b.b(33).arena('pehlivan', b => b.p(4, 4, 4).p(12, 5, 4).p(20, 4, 4).f(12, 5, 'nar', 4)) },
    // 8. Jüpiter: bulutların üstü, kızıl fırtına
    { name: 'Jüpiter', theme: 0, sd: 78, sof: 'pamuk uzum pamuk cilek|pamuk dondurma kurabiye|pasta donut kunefe|devpamuk devpasta', make: b => b.b(27)
      .g(14).tip(3, 'jupiter').f(5, 1, 'bugday', 5).z(12, 'kapsul', 'nar+nar mantar')
      .gap(8).d(1, 'bulutz', -1).tip(-2, 'bulutz').f(1, 4, 'nar', 4).arc(5, 5, 3)
      .g(12, 7).e('vizviz2', 5, 4).e('civik', 8).f(1, 1, 'mantar', 5).z(10, 'mantaru', 'nar+nar simit')
      .gap(7).ak(1, 5, -4, 5, 0, -470).tip(-3, 'ruzgar').f(2, 1, 'nar', 3).f(2, 4, 'nar', 3)
      .g(10, 9).cp(1).kapi(5, 'a').f(1, 1, 'bugday', 3).e('kopukcu', 8)
      .gap(5).arc(0, 2, 5).p(2, 0, 1)
      .g(14, 6).sp(3).box(5, 6, 4).f(5, 6, 'baklava', 4).sun(7, 7.4).e('civik', 8).f(5, 1, 'nar', 5).z(12, 'uydu', 'simit nar+nar but')
      .gap(13).d(0, 'bulutz', -1).d(5, 'bulutz', 1).d(9, 'bulutz', 0).f(0, 4, 'nar', 4).f(5, 6, 'simit', 4).f(9, 5, 'nar', 4)
      .g(12, 6).cp(1).e('vizviz2', 4, 5).e('vizviz2', 9, 4).f(2, 1, 'mantar', 7).o(6, 3, 'gazoz').tip(4, 'gazoz')
      .gap(12).p(3, 1, 2).p(8, 3, 2).f(3, 1, 'nar', 2).f(8, 3, 'nar', 2).arc(1, 6, 9, 'nar').gt(6, 4, 34, 60, 1.6)
      .g(12, 7).e('civik', 6).parca(9, 0).z(3, 'kristalz', 'simit+simit but').f(4, 1, 'bugday', 4).p(4, 4, 4).f(4, 4, 'nar', 4)
      .gap(9).ak(0, 4, -5, 6, 0, -500).ak(5, 4, -5, 7, 0, -500).f(1, 5, 'nar', 3).f(5, 7, 'simit', 3).sun(8, 8)
      .g(12, 8).cp(1).kapi(3, 'b').e('kopukcu', 8).f(4, 1, 'mantar', 3).hid(6, 4, 'bal').o(10, 1, 'kalp')
      .gap(6).cr(0, 0, 2).cr(3, 1, 2).arc(0, 3, 6)
      .g(16, 5).e('vizviz2', 6, 4).e('civik', 9).e('civik', 13).f(2, 1, 'bugday', 10).p(4, 4, 4).p(9, 6, 4).f(9, 6, 'baklava', 4)
      .gap(10).d(1, 'bulutz', 0).d(6, 'bulutz', 1).f(1, 5, 'nar', 4).f(6, 6, 'nar', 4)
      .g(20, 6).z(4, 'kapsul', 'nar+nar simit but').f(6, 1, 'nar', 5).e('kopukcu', 10).end(16, 'tava')
      .oda(27, b => b.g(8, 5).kapi(2, 'a').f(4, 1, 'nar', 3).gap(9).ak(1, 7, -4, 6, 0, -480).f(1, 5, 'simit', 7).g(8, 8).e('vizviz2', 4, 4).p(2, 4, 4).sun(3, 4).gap(8).d(1, 'bulutz', -2).d(5, 'bulutz', -3).f(1, 3, 'nar', 7)
        .g(9, 5).z(2, 'gizli', 'baklava+but', 1).o(4, 1, 'can').kapi(6, 'b')) },
    // 9. Satürn: halkanın üstünde dev tavayla kayış
    { name: "Satürn'ün Halkaları", theme: 0, sd: 79, sof: 'halkas elma halkas portakal|halkas simit kurabiye|donut pide lahmacun|devdonut', make: b => b.b(28)
      .g(8, 10).yo(8, 10).tip(2, 'tava').yo(18, 7).f(2, 1, 'nar', 12)
      .yo(16, 9).f(3, 1, 'mantar', 8).gap(4).arc(-1, 2, 6).yo(14, 7).z(9, 'kapsul', 'nar+nar simit')
      .yo(20, 4).f(2, 1, 'bugday', 12).e('civik', 16).gap(5).arc(-1, 2, 7).yo(16, 6).sun(8, 3)
      .yo(18, 9).cp(4).f(6, 1, 'nar', 9).gap(6, 7).arc(-1, 2, 8, 'nar').yo(22, 4).e('civik', 9).f(12, 1, 'mantar', 8)
      .yo(14, 6).sp(8).f(9, 5, 'baklava', 5).gap(5).yo(18, 8).br(9, 0, 1, 2, 'nar').f(11, 1, 'nar', 5)
      .yo(10, 10).gap(7, 7).arc(-1, 2, 9, 'simit').yo(20, 4).e('civik', 8).e('civik', 15).f(2, 1, 'bugday', 5).o(12, 3, 'yorunge')
      .yo(20, 8).cp(5).f(8, 1, 'mantar', 10).gap(4).arc(-1, 2, 6).yo(12, 6).z(6, 'kapsul', 'simit+simit but').gap(5).arc(-1, 2, 7, 'nar').yo(18, 4).sun(12, 3)
      .yo(12, 5).e('civik', 6).sp(10).f(11, 6, 'nar', 1).yo(16, 9).f(2, 4, 'simit', 6).gap(7, 6).arc(-1, 2, 9).yo(22, 4).f(4, 1, 'nar', 14).e('civik', 18)
      .yo(16, 7).cp(4).br(11, 0, 1, 2, 'nar').gap(5).arc(-1, 2, 7).yo(18, 9).f(3, 1, 'bugday', 12).gap(6, 7).arc(-1, 3, 8, 'baklava').yo(20, 4).z(10, 'kapsul', 'nar+nar but')
      .yo(14, 6).sp(7).f(8, 5, 'nar', 5).yo(12, 9).gap(7, 6).arc(-1, 2, 9, 'nar').yo(20, 4).e('civik', 9).e('civik', 16).sun(5, 3).f(10, 1, 'mantar', 5).o(14, 3, 'kalp')
      .yo(18, 8).f(3, 1, 'nar', 13).gap(5).arc(-1, 2, 7).yo(20, 5).f(2, 1, 'simit', 8).yo(30, 4).end(20, 'muze') },
    // 10. Canavar: Koleksiyoncu
    { name: 'Koleksiyoncu', theme: 0, sd: 80, sof: CELIK, make: b => b.b(29).arena('avci', b => b.p(3, 4, 4).p(11, 5, 6).p(21, 4, 4).f(11, 5, 'nar', 6)) },
    // 11. Neptün: kovanın içi, tavan sakinleri ve elmas yağmuru
    { name: 'Neptün Kovanı', theme: 0, sd: 81, sof: 'buzlu tup buzlu uzum|buzlu2 dondurma simit|donut pasta baklava|devdonut devpasta', make: b => b.b(30)
      .g(14).tip(3, 'neptun').f(5, 1, 'bugday', 5).z(12, 'kristalz', 'nar+nar mantar')
      .g(14, 5).tip(1, 'elmas').ic(5, 9, 'elmas').ic(9, 9, 'elmas').f(3, 1, 'nar', 8).e('civik', 11)
      .gap(4).arc(-1, 2, 6).roof(2)
      .g(16, 5).cp(1).tv('kabuklu', 6).tv('kabuklu', 12).f(3, 1, 'mantar', 9).z(14, 'yumurtau', 'nar simit+simit').p(6, 4, 4).f(6, 4, 'simit', 4)
      .g(5, 8).f(1, 1, 'nar', 3)
      .g(12, 5).o(2, 1, 'el').tip(1, 'el').box(4, 5, 7, 1).f(4, 3, 'nar', 7).e('kopukcu', 9)
      .gap(7).box(0, 5, 7, 1).f(1, 3, 'nar', 5).mv(2, 0, 2, 2, 0, 3.6)
      .g(14, 6).cp(1).kapi(4, 'a').tv('kabuklu2', 9).e('civik', 11).f(6, 1, 'bugday', 5)
      .g(18, 4).d(3, 'petekb').d(10, 'petekb').f(3, 3, 'mantar', 3).f(10, 3, 'mantar', 3).p(6, 6, 4).f(6, 6, 'baklava', 4).sun(8, 7.4).tv('kabuklu', 15).e('kopukcu', 16)
      .gap(5).cr(0, 0, 2).cr(3, 1, 2).arc(0, 3, 5)
      .roof(4).g(14, 5).gy(4, 0).gy(8, .5).f(3, 1, 'nar', 8).tv('kabuklu', 11).roof(2)
      .g(4, 8).f(1, 1, 'simit', 2).gap(6).mv(0, -1, 2, 0, 3, 3.6).mv(4, 1, 2, 0, -3, 3.6).f(1, 3, 'nar', 4)
      .g(16, 5).cp(1).tv('kabuklu2', 5).tv('kabuklu2', 11).e('civik', 8).z(13, 'mantaru', 'nar+nar simit but').f(2, 1, 'bugday', 9).parca(15, 0).o(7, 4, 'kalp')
      .roof(0).g(14, 6).ic(4, 8, 'elmas').ic(7, 8, 'elmas').ic(10, 8, 'elmas').f(3, 1, 'mantar', 8).e('vizviz2', 7, 4).p(6, 4, 3).p(9, 6, 3).sun(10, 7.4)
      .gap(5).mv(0, 0, 2, 3, 0, 3.6).arc(0, 2, 5).roof(2)
      .g(14, 5).kapi(3, 'b').br(11, 0, 1, 5, 'nar').tv('kabuklu', 7).f(4, 1, 'nar', 5).hid(8, 4, 'bal')
      .g(20, 4).d(3, 'petekb').f(3, 3, 'simit', 3).e('kopukcu', 9).f(8, 1, 'nar', 4).z(12, 'kristalz', 'simit+simit but').end(16, 'kovan')
      .oda(30, b => b.roof(2).g(9, 4).kapi(2, 'a').f(4, 1, 'nar', 4).tv('kabuklu', 6).gap(6).box(0, 6, 6).f(0, 4, 'simit', 6).mv(1, 0, 2, 2, 0, 3.6).g(12, 5).tv('kabuklu2', 5).p(3, 3, 3).p(7, 5, 3).sun(8, 5).z(10, 'gizli', 'baklava+but', 1)
        .g(8, 4).o(2, 1, 'can').f(1, 1, 'mantar', 4).kapi(6, 'b')) },
    // 12. Saray: mavi ışık tavana, pembe ışık yere düşürür
    { name: "Zıkkım'ın Sarayı", theme: 0, sd: 82, sof: 'tup elma tup2 nar|halkas buzlu2 simit pamuk|kebap pizza kunefe but|devpizza devpamuk devpeynir', make: b => b.b(31).roof(2)
      .g(16).tip(3, 'saray').d(8, 'tabkral').f(4, 1, 'bugday', 5).z(14, 'tencerez', 'nar+nar simit')
      .g(12, 4).tip(1, 'isik').isik(6, 1).f(7, 7, 'nar', 5).e('parlak', 10)
      .gap(12).f(1, 7, 'nar', 10).arc(3, 5, 6, 'mantar')
      .g(12, 4).isik(4, 0).f(1, 7, 'nar', 3).f(6, 1, 'mantar', 4).z(10, 'kavanozz', 'nar simit+simit')
      .g(14, 6).cp(1).e('parlak', 6).e('camurlu2', 11).f(3, 1, 'bugday', 6).d(3, 'masau').f(3, 2, 'simit', 5)
      .roof(3).g(6, 4).isik(4, 1).gap(5).roof(5).gap(5).roof(3).gap(6).f(-10, 7, 'nar', 5).f(-5, 5, 'nar', 5).f(0, 7, 'nar', 5)
      .g(12, 4).roof(2).tv('kabuklu', 5).isik(9, 0).f(1, 7, 'mantar', 6)
      .g(14, 5).cp(1).kapi(4, 'a').e('parlak', 9).f(6, 1, 'bugday', 5).z(12, 'otomatu', 'nar+nar simit but').p(7, 4, 4).f(7, 4, 'baklava', 4)
      .gap(5).mv(0, 0, 2, 2, 0, 3.6).arc(0, 2, 5)
      .g(18, 5).ic(5, null, 'kasikd').ic(9, null, 'kasikd').ic(13, null, 'kasikd').e('camurlu2', 11).f(3, 1, 'nar', 11).sun(9, 5).p(8, 5, 3).o(15, 1, 'cekim').tip(12, 'cekim')
      .g(5, 8).f(1, 1, 'simit', 3)
      .g(10, 4).isik(5, 1).box(8, 5, 2, 1).f(1, 1, 'nar', 3)
      .gap(16).box(3, 4, 1, 2).box(9, 6, 2, 1).f(0, 6, 'nar', 16).sun(12, 3)
      .g(12, 4).isik(3, 0).cp(7).f(5, 1, 'mantar', 5).parca(10, 0)
      .g(16, 6).e('parlak', 5).e('parlak', 10).tv('kabuklu', 8).d(11, 'masau').f(11, 2, 'baklava', 5).f(2, 1, 'bugday', 7).o(7, 4, 'kalp')
      .gap(4).cr(0, 1, 2).cr(2, 2, 2).arc(0, 3, 4)
      .g(14, 5).kapi(3, 'b').br(11, 0, 1, 5, 'nar').e('civik', 8).f(4, 1, 'nar', 5).hid(7, 5, 'bal')
      .g(22, 4).e('camurlu2', 6).z(3, 'tencerez', 'simit+simit but').f(5, 1, 'nar', 6).d(12, 'sutunc').d(19, 'sutunc').end(16, 'tahtkapi')
      .oda(31, b => b.roof(2).g(9, 4).kapi(2, 'a').isik(6, 1).f(3, 1, 'nar', 3).gap(8).f(0, 7, 'simit', 8).g(6, 4).isik(3, 0).g(8, 6).p(2, 3, 3).sun(3, 3).z(6, 'gizli', 'baklava+but+baklava', 1).g(8, 4).o(2, 1, 'can').f(1, 1, 'mantar', 4).kapi(6, 'b')) },
    // 13. Canavar: Kral Zıkkım
    { name: 'Kral Zıkkım', theme: 0, sd: 83, sof: 'nar simit|simit|donut|devdonut', make: b => b.b(31).roof(3).arena('zikkim', b => b.p(3, 3, 4).p(10, 4, 4).f(3, 3, 'nar', 4).f(10, 4, 'nar', 4)) },
    // 14. Eve dönüş: bacalı UFO, peşte filo
    { name: 'Eve Dönüş', theme: 0, sd: 84, sof: 'tup peynir marsbiber halkas|pamuk halkas buzlu2 simit|but kebap baklava|devbut', make: b => {
      b.ucus = 1; b.b(32); let k = 0; const u = (n, f) => { b.gap(n); f && f(k++); };
      u(26, () => b.tip(3, 'ucus').f(8, 5, 'nar', 6).f(15, 7, 'nar', 5));
      const dalga = (n, y, a, t = 'nar') => { for (let i = 0; i < n; i++) b.f(4 + i * 1.5, y + Math.sin(i * .55) * a, t); };
      u(26, () => { dalga(13, 5, 2.4); b.gt(12, 8.4, 46).gt(20, 1.6, 40); });
      u(26, () => { b.gt(5, 3, 54).gt(12, 7, 44, 70, 1.3).gt(19, 3, 50, 60, 1.1); b.f(5, 6.4, 'simit', 3).f(12, 3, 'nar', 3).f(19, 6.6, 'simit', 3); b.sun(23, 1); });
      u(28, () => { b.cp(2).tip(1, 'korna').e('vizviz', 10, 6).e('vizviz', 15, 4).e('vizviz', 20, 7).f(6, 4, 'mantar', 9, 2); });
      u(30, () => { dalga(15, 6, 2.8, 'bugday'); b.gt(6, 1, 40).gt(11, 9, 46).gt(17, 2, 44, 50).gt(23, 8, 50).o(27, 5, 'kalp'); });
      u(30, () => { b.e('vizviz2', 8, 7).e('vizviz2', 12, 3).e('vizviz', 18, 8).gt(15, 5, 58).f(14, 8.4, 'baklava', 3).f(14, 1, 'simit', 3).gt(25, 3, 40, 90, 1.5); });
      u(26, () => { b.cp(2).tip(1, 'filo'); dalga(14, 4, 2, 'mantar'); });
      u(34, () => { dalga(18, 5.4, 3.2); b.gt(9, 9, 44).gt(17, 1, 44).gt(26, 8.6, 48).sun(30, 9); });
      u(34, () => { b.e('vizviz', 9, 5).e('vizviz2', 14, 8).e('vizviz', 19, 3).e('vizviz2', 25, 6).f(6, 7, 'simit', 6, 2).f(18, 5.4, 'nar', 6, 2); });
      u(30, () => { b.cp(2).gt(6, 7, 56, 40, 1.2).gt(13, 3, 56, 40, 1.4).gt(20, 7.4, 56, 40, 1.1).gt(27, 2.6, 48); b.f(6, 3, 'baklava', 3).f(13, 7, 'baklava', 3).f(20, 3.4, 'baklava', 3).o(24, 8, 'torba'); });
      u(34, () => { dalga(18, 5, 3, 'bugday'); b.e('vizviz', 12, 8).e('vizviz', 22, 2).gt(17, 9, 40).gt(28, 5, 52, 70, 1.6); });
      b.filo = [130, 262]; b.b(22); b.h = 3;
      u(8, () => b.f(1, 6, 'nar', 6)); b.g(26, 3).cp(2).f(4, 5, 'simit', 8, 2).g(10, 5).f(1, 5, 'nar', 7).g(8, 3).sun(4, 4).g(30, 4).f(2, 4, 'nar', 9, 2).d(24, 'mangal');
      return b.end(21, 'ates'); } },
  );
  G.STAGES.slice(ILK, SON + 1).forEach((s, i) => { s.sezon = 1; s.uzay = 1; s.zor = G.zorluk(ILK + i); });
  [3, 6, 9, 12].forEach(k => { G.STAGES[ILK + k].canavar = 1; });
  // uzay haritası: vadiden Ay'a, Mars'a, dev gezegenlere ve kralın sarayına, sonra eve
  const YOL = [3, 5, 6, 5, 4, 5, 4, 7, 8, 7, 5, 6, 8, 4], BOL = { 0: 22, 1: 23, 2: 24, 4: 25, 5: 26, 6: 33, 7: 27, 8: 28, 9: 29, 10: 30, 11: 31, 13: 22 }, SUS = { 1: 'konsol', 2: 'ayarac', 4: 'mkulube', 5: 'ctezgah', 9: 'bos', 10: 'petekb', 11: 'sutunc', 13: 'mangal' };
  G.SAHNE.harita3 = { name: '', theme: 0, sd: 85, make: b => { b.b(22).g(4, 3); b.duraklar = []; b.ilk = ILK; YOL.forEach((h, i) => { if (i && BOL[i] != null) b.b(BOL[i]); b.g(9, h); const x = b.X(4); b.duraklar.push(x); b.cps.push({ x: x + 70, y: b.Y(0) }); if (SUS[i]) b.d(6, SUS[i]); }); b.g(6, 4); return b; } };
  // kaçırılma: gece, mağaranın önü. Son sahne: vadide şafak, kral sofrada
  G.SAHNE.ac5 = { name: '', theme: 0, sd: 48, make: b => { b.b(22).g(17, 4).g(20, 4); b.ek = ['uzay', 'gonca', 'solen']; return b; } };
  G.SAHNE.ac6 = { name: '', theme: 0, sd: 48, make: b => { b.b(22).g(17, 4).g(20, 4); b.ek = ['uzay', 'gonca', 'solen']; return b; } };
  G.SAHNE.son3 = { name: '', theme: 0, sd: 48, make: b => { b.b(0).g(17, 4).g(20, 4); b.ek = ['uzay', 'gonca', 'solen', 'zikkim']; return b; } };
  Object.assign(G.SIPARIS, { 28: ['kiraz', 7], 29: ['tup', 10], 30: ['peynir', 12], 32: ['marsbiber', 12], 33: ['taco', 6], 35: ['pamuk', 12], 38: ['buzlu', 10], 39: ['halkas', 5] });
  // UFO parçaları: durak → {0} kahraman ile {1} için not. Dördü canavarlardan, biri halkalardan, biri dönüşten çıkar
  Object.assign(G.KART, { 28: 'Yürüyüşe çıktık. Gökte bir tencere kapağı gördük, o da bizi gördü.', 29: 'Burada düşmek yok. {0} çorbayı havada kaşıkladı.', 30: "Ay'ın tadına baktık. Peynirmiş, biraz bayat.", 31: 'Solucan bizi yutamadı. {0} onu yutmayı denedi.', 32: 'Çamurlular {0} için heykel dikmek istedi. Burger kazandı.', 33: 'Tüpten yemek yedik. Tüpü de yedik.', 34: 'Pehlivanla el sıkıştık. El hâlâ yağlı.', 35: 'Bulutun üstünde zıpladık. Bulut da bizi sevdi.', 36: 'Tavayla kaydık. Bu sefer fren bendeydi, yine yoktu.', 37: 'Kavanozun etiketinde {0} yazıyordu. İçine sığmadı.', 38: 'Burada herkes tavanda oturuyor. Sofra da tavanda, dökülmüyor.', 39: 'Sarayda yukarısı aşağı. {0} ikisinde de acıktı.', 40: "Kral ilk kez çorba içti. Ağladı, tabağı da yaladı.", 41: 'Eve kendi uçan kazanımızla döndük. Park yeri mağaranın önü.' });
})(globalThis.GB = globalThis.GB || {});
