// GÜMBÜR — üçüncü sezonun bölüm verisi: Taşpolis. levels.js'ten sonra yüklenir, bölümleri aynı listenin sonuna ekler. DOM çağırmaz.
// Yeni parçalar: .d(dx, ad, up) üstüne çıkılan şehir eşyası, .bant(dx, w, v) yürüyen bant, .ic(dx, up, ad) gökten düşen eşya, .end(dx, tur) bölüm sonu
(function (G) {
  const T = G.T, ILK = G.STAGES.length;
  // eşyanın gizli basamakları: [soldan kaç karo, kaç karo yukarı, kaç karo geniş]. yay: üstü zıplatır (yükseklik, yarı genişlik)
  G.DEKOR = {
    taksi: { w: 5, b: [[1, 2, 3]] }, otobus: { w: 8, b: [[0, 4, 8]] }, vagon: { w: 9, b: [[0, 3, 9]] }, bank: { w: 2, b: [[0, 1, 2]] }, masa: { w: 3, b: [[0, 1, 3]] }, raf: { w: 3, b: [[0, 2, 3]], tur: 3 }, sinema: { w: 8, b: [[0, 3, 8]] },
    tezgah: { w: 4, b: [[0, 3, 4]], tur: 4, yay: [3, 124] }, sems: { w: 4, b: [[0, 3, 4]], tur: 3, yay: [3, 112] }, dondurma: { w: 4, b: [[0, 3, 4]] }, karpuzcu: { w: 4, b: [[0, 3, 4]] }, simitci: { w: 4, b: [[0, 3, 4]] },
    yuruyen: { w: 4, b: [[1, 1, 1], [2, 2, 1], [3, 3, 1]] }, vapur: { w: 14, b: [[0, 2, 14], [1, 4, 12], [3, 6, 8]] }, kasa: { w: 4 }, tunel: { w: 4 }, agac: { w: 1 }, sezlong: { w: 3 }, pc: { w: 2 }, ekran: { w: 1, tur: 3 }, trafik: { w: 1 }, balonlar: { w: 1 }, kulube: { w: 2 },
    durakmetro: { w: 1 }, durakiskele: { w: 1 }, durakis: { w: 1 }, durakplaj: { w: 1 }, durakmac: { w: 1 }, durakpazar: { w: 1 }, durakpolis: { w: 1 }, durakcikis: { w: 1 }, muzik: { w: 3 }, heykel: { w: 1 }, // sokak sanatçıları: yanında durunca sim.sokak işler
  };
  G.PARA = { bozuk: 1, banknot: 5, zarf: 5, cuzdan: 20, kulce: 50, devkumbara: 100, devkese: 200 }; // yalnız oynayarak kazanılır, hiçbir yerde satılmaz
  G.SEZON = [{ ad: 'Taş Devri', ilk: 0, son: ILK - 1 }, { ad: 'Taşpolis', ilk: ILK, son: ILK + 15 }]; G.sezon = i => i >= ILK ? 1 : 0;
  const eski = G.zorluk; G.zorluk = i => i >= ILK ? Math.min(1, .2 + (i - ILK) * .058) : eski(i); // yeni sezon kolay başlar, sona doğru ilk sezonun sonunu yakalar

  G.STAGES.push(
    // 1. Sabah, vadi. Gökten eşya yağar
    { name: 'Gökten Düşenler', theme: 0, sd: 31, sof: 'bugday nar mantar elma|simit yumurta karpuz|baklava pide but|devkarpuz devdonut', make: b => b.b(0)
      .g(14).tip(3, 'gok').f(5, 1, 'bugday', 5).z(12, 'cali', 'nar+nar mantar')
      .g(12, 5).e('corap', 6).f(2, 1, 'mantar', 3).ic(10, 9, 'zcamasir').f(8, 1, 'nar', 3)
      .g(5, 7).f(1, 1, 'bugday', 3).gap(3).arc(-1, 2, 5)
      .g(15, 5).tip(1, 'zesya').z(3, 'dolap', 'nar simit+simit but').e('saat', 9).ic(7, 9, 'zkoli').f(5, 1, 'mantar', 3).p(8, 3, 4).f(8, 3, 'bugday', 4)
      .g(12, 4).cp(1).e('corap', 5).e('corap', 9).sp(3).box(5, 6, 4).f(5, 6, 'baklava', 4).ic(10, 9, 'zdolap')
      .gap(4).mv(0, 0, 2, 2, 0, 3.8).arc(-1, 2, 6)
      .g(10, 5).kapi(4, 'a').tip(2, 'kapi').e('supurge', 8).f(1, 1, 'nar', 3)
      .g(4, 7).g(14, 5).e('saat', 7).z(3, 'camasir', 'mantar+mantar simit but').ic(5, 9, 'zcamasir').ic(9, 9, 'zkoli').p(6, 3, 3).p(9, 5, 3).sun(10, 5).p(5, 7, 3).o(6, 7, 'torba')
      .gap(3).p(1, 2, 1).f(1, 2, 'nar')
      .g(13, 6).cp(1).e('supurge', 6).e('guvercin', 9, 3).f(3, 1, 'bugday', 4).br(11, 0, 1, 4, 'nar')
      .g(8, 4).z(3, 'kutuk', 'karpuz+karpuz but').ic(6, 9, 'zdolap').f(1, 1, 'mantar', 4)
      .gap(5).cr(0, 1, 2).cr(3, 2, 2).arc(0, 3, 5, 'nar')
      .g(9, 7).e('corap', 4).e('saat', 7).f(2, 1, 'simit', 3).hid(8, 2, 'bal')
      .gap(3).arc(-1, 1, 5)
      .g(16, 5).cp(1).sp(3).box(5, 6, 5).sun(7, 6).f(5, 6, 'nar', 2).e('supurge', 7).e('asirgan', 12).ic(9, 5, 'zkoli').f(10, 1, 'bugday', 4)
      .g(4, 7).g(11, 9).e('gazete', 5, 3).e('corap', 8).p(3, 3, 5).f(3, 3, 'mantar', 5).kart(5, 3).o(8, 3, 'kalp')
      .g(5, 6).g(12, 4).kapi(2, 'b').e('saat', 7).z(9, 'dolap', 'yumurta karpuz+karpuz but').ic(5, 9, 'zcamasir').f(4, 1, 'nar', 4)
      .gap(4).arc(-1, 2, 6)
      .g(10, 5).z(3, 'kaya', 'mantar baklava+baklava').e('corap', 6).f(6, 1, 'simit', 3)
      .g(18, 4).d(4, 'balonlar').end(11, 'esya')
      .oda(4, b => b.roof(3).g(9, 4).kapi(2, 'a').f(4, 1, 'mantar', 4).z(7, 'camasir', 'simit+simit but')
        .g(6, 6).e('corap', 3).f(1, 1, 'bal', 2).gap(4).mv(0, 0, 2, 2, 0, 3.6).arc(-1, 2, 6, 'nar')
        .g(11, 5).e('saat', 5).p(3, 2, 3).p(6, 4, 3).sun(7, 4).z(9, 'gizli', 'baklava+cay', 1).o(4, 1, 'can')
        .g(9, 4).e('supurge', 3).f(1, 1, 'simit', 3).kapi(6, 'b')) },
    // 2. Gün batımı, sonra mağara metro tüneline dönüşür
    { name: 'Eşyaların İzi', theme: 0, sd: 32, sof: 'nar elma kiraz mantar|simit kurabiye yumurta|kebap lahmacun donut|devdonut devburger', make: b => b.b(1)
      .g(12).f(4, 1, 'bugday', 4).e('corap', 9).z(2, 'bavul', 'nar mantar+mantar but')
      .g(8, 6).e('gazete', 4, 3).f(2, 1, 'nar', 4).gap(3).arc(-1, 1, 5)
      .g(13, 5).tip(1, 'bavul').e('bavul', 7).z(3, 'koli', 'simit cay+simit').p(8, 2, 3).p(10, 4, 3).f(10, 4, 'mantar', 3).kart(11, 4)
      .gap(5).cr(0, 0, 2).cr(3, 1, 2).arc(0, 2, 5)
      .g(9, 6).cp(1).e('saat', 6).kapi(4, 'a').f(1, 1, 'bugday', 3)
      .g(12, 4).e('bavul', 4).e('corap', 9).z(7, 'dolap', 'karpuz+karpuz but').sp(2).box(4, 6, 4).f(4, 6, 'baklava', 3).sun(7, 6)
      .g(4, 6).gap(3).p(1, 1, 1).f(1, 1, 'nar')
      // mağara
      .b(4).roof(3).g(12, 5).tip(1, 'iz').e('gazete', 5, 3).e('corap', 9).f(2, 1, 'mantar', 3).z(6, 'camasir', 'nar simit+simit')
      .g(8, 4).e('orumcek', 4, 6.4).f(1, 1, 'bugday', 5)
      .gap(4).mv(0, 0, 2, 2, 0, 3.6).f(1, 2, 'nar', 2)
      .g(10, 6).cp(1).e('bavul', 5).p(3, 2, 3).f(3, 2, 'mantar', 3).tip(1, 'bumer').o(2, 1, 'bumer').br(9, 0, 1, 3, 'nar')
      // fayanslar başlar
      .b(8).g(14, 4).tip(1, 'fayans').d(4, 'durakpolis').e('fare', 7).e('fare', 10).z(12, 'cop', 'nar+nar simit').f(5, 1, 'bugday', 5)
      .gap(3).e('gazete', 1, 4).arc(-1, 1, 5)
      .g(12, 5).d(2, 'vagon').f(3, 3, 'nar', 7).e('fare', 9).sun(8, 5).p(7, 5, 3)
      .g(9, 4).cp(4).kapi(1, 'b').ic(7).f(3, 1, 'mantar', 5)
      .gap(5).mv(0, 0, 2, 3, 0, 4).arc(0, 2, 5, 'nar')
      .g(14, 5).e('gazete', 4, 4).e('fare', 7).e('bavul', 11).z(3, 'otomat', 'simit cay+simit but').bant(5, 6, 130).f(5, 1, 'bugday', 6)
      .g(4, 6).g(10, 4).gy(3, 0).gy(6, .4).f(1, 1, 'nar', 8).ic(8)
      .gap(3).p(1, 2, 1).f(1, 2, 'simit').g(10, 5).e('fare', 3).e('fare', 6).z(8, 'bavul', 'baklava+baklava but').o(5, 4, 'kalp')
      .g(16, 4).d(3, 'durakcikis').e('gazete', 5, 3).z(1, 'cop', 'nar mantar simit').f(4, 1, 'bugday', 3).d(13, 'durakmetro').end(9, 'metro')
      .oda(4, b => b.roof(3).g(8, 5).kapi(2, 'a').f(4, 1, 'nar', 3).g(6, 7).e('corap', 3).z(1, 'camasir', 'simit+simit but')
        .gap(3).p(1, 1, 1).f(1, 1, 'nar').g(8, 6).e('bavul', 5).f(1, 1, 'mantar', 4).gap(4).mv(0, 0, 2, 2, 0, 3.4).arc(-1, 2, 6)
        .g(10, 5).e('saat', 4).p(3, 3, 3).sun(4, 3).p(6, 5, 2).o(6.5, 5, 'torba').f(1, 1, 'simit', 2).kapi(7, 'b')) },
    // 3. Canavar: metro treni
    { name: 'Sekiz Buçuk Metrosu', theme: 0, sd: 33, sof: 'nar simit|simit|donut|devdonut', make: b => b.b(8).arena('tren', b => b.p(3, 3, 4).p(10, 5, 4).p(17, 3, 4).f(10, 5, 'nar', 4)) },
    // 4. Şehir, öğlen
    { name: 'Taşpolis', theme: 0, sd: 34, sof: 'simit bozuk elma cay bozuk|bozuk banknot simit|banknot doner burger|devburger devkumbara', make: b => b.b(7)
      .g(19).d(2, 'durakcikis').d(12, 'muzik').tip(4, 'sehir').f(6, 1, 'bugday', 5).z(16, 'cop', 'nar+nar simit')
      .g(14, 4).d(2, 'taksi').tip(1, 'taksi').f(4, 2, 'nar', 3).e('guvercin', 9, 3).z(11, 'simit', 'simit+simit cay+cay but')
      .gap(3).arc(-1, 1, 5)
      .g(16, 5).e('kaykay', 8).e('guvercin', 5, 4).d(10, 'bank').f(10, 1, 'mantar', 2).f(2, 1, 'bugday', 4).p(13, 3, 3).f(13, 3, 'nar', 3)
      .g(18, 4).cp(1).d(4, 'taksi').d(9, 'otobus').f(5, 2, 'nar', 3).f(10, 4, 'bugday', 6).sun(13, 6).e('huysuz', 14)
      .gap(4).mv(0, 2, 2, 2, 0, 3.8).arc(-1, 2, 6)
      .g(14, 6).kapi(3, 'a').tip(1, 'metrokapi').e('kaykay', 9).z(12, 'posta', 'cay+cay simit').f(5, 1, 'bugday', 4)
      .g(12, 4).sp(2).tip(1, 'musluk').box(4, 6, 4).f(4, 6, 'baklava', 4).gkapi(6, 6, 'nar+simit', 'bulut', 'koli').e('guvercin', 9, 3).z(9, 'kulube', 'nar+nar simit but').p(9, 7, 2).o(9.5, 7, 'torba')
      .g(5, 6).f(1, 1, 'mantar', 3).gap(3).p(1, 1, 1).f(1, 1, 'nar')
      .g(20, 5).cp(1).o(2, 1, 'bumer').d(3, 'taksi').e('huysuz', 13).e('guvercin', 9, 4).ic(16, 9, 'saksi').f(4, 2, 'mantar', 3).f(12, 1, 'bugday', 5)
      .gap(6).mv(0, 0, 2, 2, 0, 3.6).mv(4, 1, 2, 0, 2, 3.6).f(1, 2, 'nar', 4)
      .g(12, 6).e('kaykay', 5).z(8, 'otomat', 'simit cay+cay but').ic(3, 8, 'saksi').ic(10, 8, 'saksi').f(2, 1, 'bugday', 5)
      .g(5, 8).f(1, 1, 'nar', 3).e('guvercin', 3, 3)
      .g(18, 4).kapi(2, 'b').d(5, 'otobus').f(6, 4, 'bugday', 6).p(13, 6, 3).f(13, 6, 'simit', 3).kart(14, 6).p(9, 7, 3).sun(10, 7).e('asirgan', 16)
      .gap(4).cr(0, 1, 2).cr(2, 2, 2).arc(0, 3, 4)
      .g(16, 5).cp(1).gy(4, 0).gy(7, .33).gy(10, .66).f(3, 1, 'mantar', 9).e('kaykay', 14).p(5, 4, 4).f(5, 4, 'nar', 4).o(8, 4, 'kalp')
      .g(20, 4).d(3, 'taksi').d(10, 'tezgah').e('huysuz', 16).f(11, 7, 'baklava', 3).hid(12, 9, 'bal').z(18, 'cop', 'nar+nar simit but')
      .gap(3).arc(-1, 2, 5)
      .g(20, 5).e('guvercin', 5, 3).z(4, 'otomat', 'simit+simit banknot cuzdan').f(6, 1, 'bugday', 4).d(9, 'heykel').end(14, 'kulube')
      .oda(8, b => b.roof(3).g(10, 4).kapi(2, 'a').f(4, 1, 'nar', 5).e('fare', 8).gap(3).p(1, 1, 1).f(1, 1, 'simit')
        .g(12, 5).d(1, 'vagon').p(9, 5, 3).gkapi(10, 5, 'nar+simit', 'kayip', 'koli').f(2, 3, 'bugday', 7).e('gazete', 6, 5).e('fare', 10).gap(5).mv(0, 0, 2, 3, 0, 4).arc(0, 2, 5)
        .g(9, 6).sun(4, 3).p(3, 3, 3).z(7, 'otomat', 'cay simit+simit but').o(1, 1, 'can').g(9, 4).bant(1, 5, -140).e('bavul', 4).f(1, 1, 'nar', 4).kapi(7, 'b')) },
    // 5. AVM: üç kat, alarm, para ilk kez öğrenilir
    { name: 'AVM', theme: 0, sd: 35, sof: 'bozuk|banknot bozuk|cuzdan banknot|devkumbara devpizza', make: b => b.b(9)
      .g(16).tip(3, 'para').f(6, 1, 'bugday', 6).z(13, 'otomat', 'nar+nar simit but')
      .g(14, 4).tip(1, 'alarm').e('kapi', 6).f(2, 1, 'nar', 3).e('araba', 11).sp(9)
      .g(5, 6).f(1, 1, 'mantar', 3)
      .g(20, 4).d(2, 'yuruyen').tip(1, 'merdiven').p(6, 3, 8).f(7, 3, 'bugday', 6).e('parfum', 12, 3).d(14, 'yuruyen').p(18, 6, 2).e('araba', 9).z(10, 'cop', 'nar+nar simit')
      .gap(4).p(-1, 6, 5).f(0, 6, 'nar', 4).mv(0, 0, 2, 2, 0, 3.6)
      .g(16, 5).cp(1).o(2.5, 1, 'bumer').d(4, 'raf').d(9, 'raf').f(5, 2, 'mantar', 2).f(10, 2, 'mantar', 2).e('kapi', 14).e('araba', 7).p(6, 5, 4).sun(8, 5)
      .gap(3).arc(-1, 1, 5)
      .g(13, 5).kapi(2, 'a').e('parfum', 7).z(10, 'camasir', 'simit banknot+banknot but').f(4, 1, 'bugday', 3).bant(8, 5, 150)
      .g(22, 4).cp(1).d(3, 'yuruyen').p(7, 3, 6).e('araba', 10, 3).f(7, 3, 'nar', 6).d(12, 'yuruyen', 3).p(16, 6, 5).f(16, 6, 'baklava', 4).o(20, 6, 'torba').e('kapi', 9).ic(17, 5, 'tavanl').f(2, 1, 'bugday', 3)
      .gap(5).arc(-1, 1, 6).cr(0, 0, 2).cr(3, 1, 2)
      .g(14, 6).e('parfum', 5).e('araba', 9).z(3, 'atm', 'bozuk+bozuk banknot+banknot cuzdan').f(6, 1, 'mantar', 4).e('gazete', 11, 3)
      .g(9, 4).sp(2).box(4, 6, 4).f(4, 6, 'simit', 3).sun(7, 6).ic(7, 5, 'tavanl')
      .g(4, 6).gap(3).p(1, 2, 1).f(1, 2, 'nar')
      .g(15, 5).cp(1).kapi(12, 'b').e('kapi', 6).e('asirgan', 9).d(2, 'raf').f(3, 2, 'mantar', 2).f(5, 1, 'bugday', 5)
      .gap(4).mv(0, 1, 2, 2, 0, 3.4).arc(-1, 3, 6, 'nar')
      .g(18, 4).e('araba', 5).e('parfum', 10).z(8, 'otomat', 'cay+cay simit but').bant(11, 6, -160).f(2, 1, 'bugday', 8).p(4, 3, 3).kart(5, 3).p(8, 5, 3).o(9, 5, 'kalp')
      .g(18, 5).z(3, 'kasa', 'bozuk+bozuk banknot cuzdan').d(6, 'agac').end(11, 'kulube')
      .oda(16, b => b.roof(3).g(9, 4).kapi(2, 'a').f(4, 1, 'nar', 4).z(7, 'koli', 'bozuk+bozuk banknot').g(9, 6).d(2, 'raf').e('araba', 6).f(3, 2, 'mantar', 2)
        .gap(4).mv(0, 0, 2, 2, 0, 3.4).arc(-1, 2, 6).g(10, 5).bant(2, 5, 140).e('kamera', 6, 5).p(3, 3, 3).sun(4, 3).z(9, 'gizli', 'kulce+cuzdan', 1)
        .g(9, 4).e('fare', 3).o(1, 1, 'can').f(3, 1, 'simit', 3).kapi(6, 'b')) },
    // 6. Maç: Karadeniz - Krallar
    { name: 'Maç Günü', theme: 0, sd: 36, sof: 'nar simit|simit|donut|devdonut', make: b => { b.b(14).g(2, 13).g(24, 4); const m = b.m; b.g(2, 13); b.m = m; b.h = 4; b.mac = 1; b.boss = { type: 'kaz', x: b.X(18), y: b.Y(0) }; return b; } },
    // 7. Pazar: tenteler zıplatır
    { name: 'Pazar Yeri', theme: 0, sd: 37, sof: 'elma domates patlican portakal nar|karpuz balik peynir bozuk|banknot kebap pide|devkarpuz devkumbara', make: b => b.b(15)
      .g(14).tip(3, 'tente').f(5, 1, 'bugday', 4).d(9, 'tezgah').f(10, 7, 'nar', 3)
      .g(14, 4).e('kedi', 6).d(8, 'tezgah').e('marti', 4, 4).f(9, 8, 'mantar', 3).z(2, 'kasa', 'nar+nar elma')
      .gap(4).arc(-1, 4, 6)
      .g(16, 5).e('karpuz', 8).e('karpuz', 12).tip(1, 'karpuz').f(2, 1, 'bugday', 4).z(5, 'kasa2', 'portakal+portakal karpuz but').d(10, 'heykel').d(12, 'bank')
      .g(20, 4).cp(1).d(3, 'tezgah').d(9, 'tezgah').p(14, 7, 4).f(4, 7, 'nar', 3).f(10, 8, 'nar', 3).f(14, 7, 'baklava', 4).kart(15, 7).sun(17, 9).e('kedi', 15).e('marti', 7, 7)
      .gap(3).p(1, 2, 1).f(1, 2, 'simit')
      .g(12, 6).kapi(3, 'a').e('kedi', 8).z(10, 'simit', 'simit+simit cay+cay but').f(5, 1, 'bugday', 3)
      .gap(6).e('balik', 1).e('balik', 4).mv(1, 0, 2, 2, 0, 3.8).arc(0, 2, 6)
      .g(18, 5).cp(1).tip(1, 'yay').o(2.5, 1, 'yay').e('karpuz', 7).d(9, 'tezgah').e('karpuz', 15).f(10, 7, 'mantar', 3).p(4, 3, 3).f(4, 3, 'nar', 3).hid(5, 5, 'bal')
      .g(5, 7).f(1, 1, 'bugday', 3).g(13, 4).z(3, 'dolap', 'balik+balik karpuz but').e('marti', 7, 4).e('kedi', 9).f(5, 1, 'nar', 5)
      .gap(5).cr(0, 0, 2).cr(3, 1, 2).arc(0, 2, 5)
      .g(22, 4).cp(1).d(3, 'tezgah').box(9, 7, 4).sun(10, 7).f(11, 7, 'baklava', 2).d(14, 'tezgah').f(15, 7, 'mantar', 3).e('karpuz', 11).e('karpuz', 19).o(16, 9, 'torba')
      .gap(3).arc(-1, 1, 5)
      .g(14, 6).kapi(11, 'b').e('kedi', 5).e('asirgan', 8).z(3, 'kasa', 'elma+elma portakal').f(4, 1, 'bugday', 5)
      .gap(4).mv(0, 0, 2, 2, 0, 3.4).f(1, 2, 'nar', 2).e('marti', 2, 5)
      .g(18, 5).e('karpuz', 8).d(3, 'tezgah').d(11, 'simitci').f(4, 7, 'nar', 3).f(12, 3, 'simit', 3).ic(9, 9, 'saksi').o(16, 1, 'kalp')
      .g(20, 4).z(3, 'kasa2', 'nar+nar karpuz but').e('marti', 6, 4).f(5, 1, 'bugday', 4).z(9, 'simit', 'simit cay but').end(14, 'kulube')
      .oda(15, b => b.g(9, 5).kapi(2, 'a').f(4, 1, 'nar', 4).gap(3).p(0, 1, 3).f(0, 1, 'nar', 3).g(9, 4).d(3, 'tezgah').p(9, 7, 4).f(9, 7, 'baklava', 4).e('kedi', 7)
        .gap(5).e('balik', 1).e('balik', 3.5).p(0, 5, 2).p(3, 3, 2).f(3, 3, 'simit', 2).g(12, 5).e('karpuz', 6).sun(4, 3).p(3, 3, 3).z(8, 'kasa', 'elma+elma simit but').o(10, 1, 'can').g(8, 4).e('marti', 3, 4).kapi(5, 'b').f(1, 1, 'nar', 3)) },
    // 8. Canavar: Tıraş Makinesi
    { name: 'İş Aranıyor', theme: 0, sd: 38, sof: 'nar simit|simit|donut|devdonut', make: b => b.b(17).arena('makine', b => b.p(3, 3, 4).p(17, 3, 4).p(10, 5, 4).f(10, 5, 'nar', 4)) },
    // 9. Gün doğumu, vapur, sonra ofis
    { name: 'İlk İş Günü', theme: 0, sd: 39, sof: 'bozuk cay simit|banknot simit|cuzdan burger|devkumbara devburger', make: b => b.b(20)
      .g(14).d(2, 'durakiskele').tip(4, 'vapur').f(5, 1, 'bugday', 5).z(12, 'simit', 'simit+simit cay')
      .g(8, 4).e('marti', 4, 4).f(2, 1, 'nar', 4)
      .gap(18, 3).d(2, 'vapur', -2).f(4, 0, 'nar', 4).f(5, 2, 'bugday', 8).f(7, 4, 'mantar', 5).e('marti', 1, 5).e('bavul', 9, 2).sun(10, 7).e('balik', 0).e('balik', 17)
      .g(12, 4).cp(1).e('bavul', 6).e('marti', 9, 4).z(4, 'bavul', 'bozuk+bozuk banknot').f(6, 1, 'bugday', 4)
      .gap(4).e('balik', 1.5).mv(0, 0, 2, 2, 0, 3.6).arc(-1, 2, 6)
      .g(12, 5).d(3, 'taksi').e('gazete', 9, 3).f(4, 2, 'nar', 3).z(10, 'posta', 'zarf+zarf banknot').kapi(1, 'a')
      .g(6, 7).f(1, 1, 'mantar', 4)
      // ofis
      .b(11).roof(2).g(18, 4).cp(1).tip(2, 'ofis').d(4, 'masa').d(5, 'ekran', 1).e('yazici', 10).z(8, 'sebil', 'cay+cay simit').d(12, 'masa').f(4, 1, 'bugday', 3).f(12, 1, 'bugday', 3).e('zimba', 15)
      .g(16, 5).e('sandalye', 6).e('sandalye', 12).f(2, 1, 'nar', 4).p(8, 3, 4).f(8, 3, 'mantar', 4).z(3, 'foto', 'zarf+zarf banknot but')
      .gap(4).p(0, 1, 1).p(3, 2, 1).f(0, 1, 'nar').f(3, 2, 'nar')
      .g(18, 4).e('zimba', 6).o(1.5, 1, 'bumer').d(3, 'masa').d(9, 'masa').p(5, 4, 4).e('yazici', 7, 4).f(5, 4, 'bugday', 3).p(11, 6, 4).f(11, 6, 'baklava', 3).sun(14, 6).e('sandalye', 14)
      .g(5, 6).f(1, 1, 'mantar', 3)
      .gap(5).cp(-3).mv(0, 0, 2, 3, 0, 4).arc(0, 2, 5)
      .g(16, 5).kapi(13, 'b').e('zimba', 5).e('zimba', 9).z(2, 'masa', 'cay simit+simit but').bant(4, 7, 150).f(4, 1, 'nar', 7).ic(7).ic(11)
      .g(18, 4).cp(1).sp(2).box(4, 5, 4).f(4, 5, 'simit', 4).e('yazici', 10).d(8, 'masa').d(9, 'ekran', 1).e('asirgan', 13).e('sandalye', 16).o(6, 7, 'kalp')
      .gap(3).arc(-1, 1, 5)
      .g(18, 5).z(3, 'foto', 'zarf banknot+banknot cuzdan').d(5, 'masa').d(6, 'ekran', 1).e('zimba', 8).f(4, 1, 'bugday', 4).end(13, 'kulube')
      .oda(11, b => b.roof(3).g(9, 4).kapi(2, 'a').f(4, 1, 'nar', 4).z(7, 'koli', 'zarf+zarf banknot').g(8, 6).e('yazici', 5).d(1, 'raf').f(1, 2, 'mantar', 3)
        .gap(4).cr(0, 0, 2).cr(2, 1, 2).arc(0, 2, 4).g(11, 5).e('sandalye', 6).p(2, 3, 3).kart(3, 3).p(6, 5, 3).sun(7, 5).z(9, 'gizli', 'kulce+cuzdan', 1).g(9, 4).bant(1, 5, -140).e('zimba', 4).o(2, 1, 'can').f(3, 1, 'simit', 3).kapi(7, 'b')) },
    // 10. Canavar: Sunum
    { name: 'Bitmeyen Toplantı', theme: 0, sd: 40, sof: 'cay simit|simit|donut|devdonut', make: b => b.b(18).arena('sunum', b => b.p(3, 2, 4).p(9, 4, 6).p(17, 2, 4).f(10, 4, 'nar', 4)) },
    // 11. Banka: maaşı kendi çekmeye kalkar
    { name: 'Maaş Günü', theme: 0, sd: 41, sof: 'bozuk|banknot bozuk|cuzdan kulce|devkese devkumbara', make: b => b.b(16).roof(2)
      .g(14).tip(3, 'maas').f(5, 1, 'bugday', 6).z(12, 'atm', 'bozuk+bozuk banknot+banknot')
      .g(15, 5).tip(1, 'kamera').e('kamera', 8, 6).f(3, 1, 'nar', 8).e('para', 12).e('para', 10)
      .gap(3).arc(-1, 1, 5)
      .g(16, 4).e('atm', 9).d(4, 'kasa').f(2, 1, 'bugday', 5).p(5, 3, 4).f(5, 3, 'nar', 4).kart(6, 3).e('para', 13).z(14, 'cuval', 'bozuk+bozuk+bozuk banknot')
      .g(4, 6).f(1, 1, 'mantar', 2)
      .g(16, 4).cp(1).bant(3, 9, 170).f(3, 1, 'bugday', 9).ic(5).ic(8).ic(11).p(4, 4, 7).f(4, 4, 'simit', 6).sun(10, 6).e('kamera', 13, 6)
      .gap(5).mv(0, 0, 2, 3, 0, 3.8).arc(0, 2, 5, 'nar')
      .g(12, 6).kapi(3, 'a').e('atm', 9).e('para', 6).f(5, 1, 'bugday', 3)
      .g(18, 4).sp(2).box(4, 6, 5).f(4, 6, 'baklava', 5).e('para', 7).e('para', 10).e('para', 13).z(15, 'cuval', 'banknot+banknot cuzdan').f(6, 1, 'nar', 7).e('kamera', 16, 6)
      .gap(4).cr(0, 1, 2).cr(2, 2, 2).arc(0, 3, 4)
      .g(16, 5).cp(1).o(2.5, 1, 'yay').e('atm', 6).d(9, 'kasa').e('kamera', 12, 6).f(3, 1, 'bugday', 9).br(14, 0, 1, 4, 'banknot')
      .g(12, 4).bant(1, 9, -190).ic(4).ic(7).f(1, 1, 'nar', 9).p(3, 3, 3).p(7, 5, 3).sun(8, 5).o(3, 3, 'torba')
      .g(5, 6).f(1, 1, 'mantar', 3).gap(3).p(1, 1, 1).f(1, 1, 'nar')
      .g(18, 5).cp(1).kapi(15, 'b').e('atm', 7).e('para', 10).e('asirgan', 12).z(3, 'atm', 'bozuk+bozuk banknot cuzdan').f(5, 1, 'bugday', 6).o(8, 3, 'kalp')
      .gap(5).mv(0, 0, 2, 0, 2, 3.4).mv(3, 2, 2, 0, -2, 3.4).f(1, 3, 'nar', 3)
      .g(16, 4).e('kamera', 5, 6).e('atm', 9).e('para', 12).f(2, 1, 'bugday', 6).z(14, 'cuval', 'kulce banknot+banknot')
      .g(18, 5).z(3, 'cuval', 'bozuk+bozuk+bozuk cuzdan+cuzdan').f(5, 1, 'nar', 4).end(13, 'kulube')
      .oda(16, b => b.roof(3).g(9, 4).kapi(2, 'a').f(4, 1, 'nar', 4).e('para', 7).g(9, 6).e('kamera', 5, 5).f(2, 1, 'banknot', 5).gap(4).mv(0, 0, 2, 2, 0, 3.2).arc(-1, 2, 6)
        .g(12, 5).z(3, 'cuval', 'kulce+kulce cuzdan').z(6, 'cuval', 'banknot+banknot+banknot').e('atm', 9).p(4, 3, 4).sun(6, 3).o(5, 3, 'can').g(8, 4).e('para', 3).f(1, 1, 'nar', 3).kapi(5, 'b')) },
    // 12. Gece, neon: aile gelir, sinemaya
    { name: 'Yeni Hayat', theme: 0, sd: 42, sof: 'bozuk misir bozuk|banknot dondurma sosisli|cuzdan pizza burger|devpizza devkumbara', make: b => b.b(10)
      .g(19).tip(3, 'aile').d(11, 'muzik').f(5, 1, 'bugday', 5).z(16, 'cop', 'nar+nar simit')
      .g(18, 4).d(2, 'taksi').d(8, 'otobus').f(3, 2, 'nar', 3).f(9, 4, 'bugday', 6).e('fatura', 7, 6).e('misir', 14)
      .gap(4).p(-1, 5, 4).f(-1, 5, 'mantar', 4).mv(0, 1, 2, 2, 0, 3.6)
      .g(14, 5).cp(1).e('gozluk', 6).e('gozluk', 11).z(3, 'otomat', 'misir+misir simit').f(5, 1, 'bugday', 5).p(8, 3, 4).f(8, 3, 'nar', 3)
      .g(20, 4).tip(1, 'fatura').d(5, 'sinema').f(6, 3, 'nar', 6).e('fatura', 4, 4).e('misir', 16).p(14, 6, 4).f(14, 6, 'baklava', 4).kart(15, 6).sun(17, 8)
      .gap(3).arc(-1, 2, 5)
      .g(14, 6).kapi(3, 'a').e('misir', 7).e('huysuz', 10).f(5, 1, 'bugday', 5)
      .g(16, 4).cp(1).sp(2).box(4, 6, 4).f(4, 6, 'simit', 4).d(9, 'taksi').f(10, 2, 'mantar', 3).z(7, 'kulube', 'bozuk+bozuk banknot cuzdan').e('fatura', 12, 4).o(5.5, 8, 'torba')
      .gap(6).mv(0, 0, 2, 2, 0, 3.4).mv(4, 2, 2, 0, 2, 3.4).f(1, 2, 'nar', 4)
      .g(16, 6).e('gozluk', 5).e('misir', 9).e('gozluk', 12).f(2, 1, 'bugday', 6).hid(8, 3, 'bal').ic(7, 8, 'saksi')
      .g(5, 8).f(1, 1, 'mantar', 3)
      .g(22, 4).cp(1).o(7, 1, 'yay').d(2, 'taksi').d(8, 'otobus').e('huysuz', 18).f(9, 4, 'nar', 6).p(14, 6, 3).p(10, 8, 4).sun(12, 8).f(3, 2, 'mantar', 3).e('fatura', 6, 7)
      .gap(4).cr(0, 0, 2).cr(2, 1, 2).arc(0, 2, 4)
      .g(16, 5).kapi(13, 'b').e('misir', 5).e('misir', 7).e('asirgan', 10).z(3, 'atm', 'bozuk+bozuk banknot cuzdan').f(4, 1, 'bugday', 6).gy(9, .3)
      .gap(3).p(1, 2, 1).f(1, 2, 'nar')
      .g(18, 4).d(3, 'dondurma').f(4, 3, 'simit', 3).e('gozluk', 9).e('fatura', 12, 4).f(9, 1, 'nar', 5).o(15, 1, 'kalp')
      .g(20, 4).z(2, 'simit', 'simit cay+cay but').d(5, 'balonlar').f(4, 1, 'bugday', 4).end(14, 'aile')
      .oda(10, b => b.g(10, 5).kapi(2, 'a').f(4, 1, 'nar', 4).e('gozluk', 7).gap(4).mv(0, 1, 2, 2, 0, 3.4).arc(-1, 3, 6).g(8, 7).e('fatura', 4, 3).f(1, 1, 'mantar', 5)
        .gap(4).p(1, 2, 2).f(1, 2, 'simit', 2).g(12, 6).p(3, 3, 3).p(6, 5, 3).sun(7, 5).e('misir', 6).z(9, 'gizli', 'kulce+cuzdan', 1).o(4, 3, 'can').g(8, 4).e('gozluk', 3).kapi(5, 'b').f(1, 1, 'nar', 3)) },
    // 13. Sahil
    { name: 'Tatil', theme: 0, sd: 43, sof: 'karpuz bozuk muz ananas|dondurma karpuz bozuk|banknot taco dondurma|devkarpuz devpasta', make: b => b.b(12)
      .g(19).d(2, 'durakplaj').d(12, 'muzik').tip(4, 'tatil').f(5, 1, 'bugday', 5).z(16, 'palmiye', 'nar karpuz+nar')
      .g(14, 4).e('yengec', 6).e('sezlong', 10).tip(7, 'sezlong').f(3, 1, 'nar', 5)
      .gap(4).e('balik', 1.5).arc(-1, 2, 6)
      .g(18, 5).d(4, 'sems').f(5, 7, 'mantar', 3).e('yengec', 9).e('yengec', 13).z(11, 'kum', 'simit+simit but').p(9, 7, 4).f(9, 7, 'baklava', 4).kart(10, 7)
      .g(12, 4).cp(1).e('sezlong', 5).e('marti', 7, 4).z(9, 'dolap', 'dondurma+dondurma karpuz').f(2, 1, 'bugday', 6)
      .gap(8).e('balik', 1).e('balik', 6).mv(0, 0, 2, 2, 0, 3.6).mv(5, 0, 2, 1.5, 0, 3.6).arc(1, 2, 6, 'nar').sun(4, 5)
      .g(12, 5).kapi(3, 'a').e('yengec', 8).f(5, 1, 'bugday', 4)
      .g(20, 4).d(2, 'sems').d(9, 'dondurma').p(14, 6, 4).f(3, 7, 'nar', 3).f(10, 3, 'simit', 3).f(14, 6, 'mantar', 4).e('sezlong', 7).e('yengec', 16).e('marti', 12, 7)
      .gap(3).p(1, 1, 1).f(1, 1, 'nar')
      .g(14, 6).cp(1).z(3, 'palmiye', 'muz+muz ananas').tip(9, 'sems').o(12, 1, 'sems').e('yengec', 7).e('asirgan', 10).f(5, 1, 'bugday', 5).ic(12, 8, 'zkoli')
      .gap(7).e('balik', 1).e('balik', 5).cr(0, 1, 2).cr(3, 2, 2).cr(5, 1, 2).arc(0, 3, 7, 'nar')
      .g(20, 5).d(3, 'sems').box(9, 7, 4).sun(10, 7).f(11, 7, 'baklava', 2).e('yengec', 7).e('sezlong', 13).z(16, 'kum', 'simit+simit karpuz but').o(18, 1, 'kalp').f(4, 7, 'mantar', 3)
      .g(5, 7).f(1, 1, 'nar', 3).g(14, 4).cp(1).e('yengec', 5).e('marti', 8, 4).e('sezlong', 10).f(3, 1, 'bugday', 8).hid(7, 3, 'bal')
      .gap(5).e('balik', 2).mv(0, 0, 2, 3, 0, 3.8).arc(0, 2, 5)
      .g(18, 5).kapi(14, 'b').d(3, 'karpuzcu').f(4, 3, 'simit', 3).e('yengec', 9).e('yengec', 11).p(8, 5, 4).f(8, 5, 'nar', 4).o(10, 5, 'torba')
      .g(20, 4).z(3, 'palmiye', 'karpuz+karpuz but').d(6, 'sezlong').f(5, 1, 'bugday', 5).end(14, 'aile')
      .oda(12, b => b.g(9, 5).kapi(2, 'a').f(4, 1, 'nar', 4).gap(5).e('balik', 2).p(0, 2, 2).p(3, 4, 2).f(3, 4, 'simit', 2).g(10, 4).d(3, 'sems').f(4, 7, 'baklava', 3).e('yengec', 8)
        .gap(6).e('balik', 1).e('balik', 4).mv(1, 0, 2, 2, 0, 3.6).arc(0, 2, 6).g(11, 5).e('sezlong', 5).sun(3, 3).p(2, 3, 3).z(8, 'kum', 'simit+simit cuzdan').o(6, 3, 'can').g(8, 4).e('yengec', 3).f(1, 1, 'nar', 3).kapi(5, 'b')) },
    // 13'ün canavarı kendi kumsalında
    { name: 'Susmayan Telefon', theme: 0, sd: 44, sof: 'nar simit|simit|donut|devdonut', make: b => b.b(12).arena('telefon', b => b.p(4, 2, 3).p(8, 4, 3).p(13, 4, 3).p(17, 2, 3).f(8, 4, 'nar', 3).f(13, 4, 'nar', 3)) },
    // 14. Yağmurlu sabah, her şey gri
    { name: 'Pazartesi', theme: 0, sd: 45, sof: 'bozuk cay|banknot cay simit|cuzdan kebap|devkese devburger', make: b => b.b(13)
      .g(14).tip(3, 'pazartesi').f(5, 1, 'bugday', 5).e('bulut', 10, 5).z(12, 'cop', 'nar+nar simit')
      .g(16, 4).e('saat', 5).e('saat', 11).d(7, 'bank').e('gazete', 9, 4).f(2, 1, 'nar', 4)
      .gap(3).arc(-1, 1, 5)
      .g(16, 5).cp(1).d(3, 'taksi').e('huysuz', 12).e('bulut', 7, 6).f(4, 2, 'mantar', 3).p(9, 4, 4).f(9, 4, 'nar', 4)
      .g(5, 7).e('guvercin', 3, 3).gap(5).cr(0, 0, 2).cr(3, 1, 2).arc(0, 2, 5)
      .g(18, 5).e('kaykay', 6).e('kaykay', 13).gy(4, 0).gy(9, .5).z(16, 'posta', 'zarf+zarf banknot').f(3, 1, 'bugday', 10)
      .g(20, 4).cp(1).o(7, 1, 'yay').d(2, 'taksi').d(8, 'otobus').e('fatura', 5, 5).e('bulut', 13, 7).f(9, 4, 'nar', 6).p(15, 6, 3).f(15, 6, 'baklava', 3).kart(16, 6).sun(12, 7).p(11, 7, 3).e('huysuz', 18)
      .gap(4).mv(0, 2, 2, 2, 0, 3.2).arc(-1, 3, 6)
      .g(12, 6).kapi(3, 'a').e('yazici', 8).f(5, 1, 'bugday', 3).ic(10, 8, 'saksi')
      .g(16, 4).sp(2).box(4, 6, 5).f(4, 6, 'simit', 5).e('zimba', 7).e('sandalye', 12).z(10, 'kulube', 'bozuk+bozuk cay cuzdan').ic(14, 9, 'saksi').f(9, 1, 'nar', 5)
      .gap(7).mv(0, 0, 2, 2, 0, 3.2).mv(5, 1, 2, 0, 2, 3.2).f(1, 2, 'nar', 5).e('gazete', 3, 6)
      .g(18, 5).cp(1).o(2.5, 1, 'bumer').e('saat', 5).e('huysuz', 11).e('bulut', 8, 6).z(16, 'otomat', 'cay+cay simit but').f(3, 1, 'bugday', 8).p(5, 3, 3).p(8, 5, 3).sun(9, 5)
      .g(5, 7).f(1, 1, 'mantar', 3).gap(3).p(1, 2, 1).f(1, 2, 'nar')
      .g(16, 5).e('kaykay', 4).e('para', 8).e('fatura', 10, 4).gy(7, .2).gy(12, .7).f(2, 1, 'bugday', 10).o(9, 4, 'kalp').p(8, 4, 3)
      .g(16, 4).cp(1).kapi(13, 'b').d(3, 'taksi').e('zimba', 10).e('asirgan', 11).f(4, 2, 'nar', 3).hid(5, 5, 'bal')
      .gap(5).cr(0, 1, 2).cr(3, 2, 2).arc(0, 3, 5)
      .g(18, 5).e('huysuz', 8).e('bulut', 5, 6).e('saat', 13).z(3, 'cop', 'nar+nar cay but').f(2, 1, 'bugday', 8).o(15, 1, 'torba')
      .g(18, 4).z(3, 'posta', 'zarf+zarf cuzdan').d(5, 'durakis').f(4, 1, 'nar', 4).end(12, 'kulube')
      .oda(8, b => b.roof(3).g(9, 4).kapi(2, 'a').f(4, 1, 'nar', 4).e('fare', 7).gap(4).mv(0, 0, 2, 2, 0, 3.2).arc(-1, 2, 6).g(12, 5).d(1, 'vagon').f(2, 3, 'mantar', 7).e('bavul', 6, 3).e('fare', 10).sun(6, 6)
        .p(5, 6, 3).gap(3).p(1, 1, 1).f(1, 1, 'simit').g(8, 6).e('gazete', 4, 4).z(6, 'gizli', 'kulce+cuzdan', 1).o(3, 1, 'can').g(9, 4).bant(1, 5, -170).e('fare', 4).f(1, 1, 'nar', 4).kapi(7, 'b')) },
    // 15. Canavar: Dev Müdür
    { name: 'Terfi', theme: 0, sd: 46, sof: 'nar simit|simit|donut|devdonut', make: b => b.b(19).arena('mudur', b => b.p(2, 3, 4).p(6, 5, 3).p(17, 5, 3).p(20, 3, 4).f(6, 5, 'nar', 3).f(17, 5, 'nar', 3)) },
  );
  // gizli yer: Taşpolis durağının altındaki kolinin arkasında. Rafı, kolisi, dolabı bol; bandı tersine akar. Sonundaki kulübede Zobu kendi kaydını bulur
  G.EKSTRA.kayip = { giz: 1, name: 'Kayıp Eşya Bürosu', theme: 0, sd: 58, zor: .6, sof: 'simit elma portakal kurabiye cay|burger pide donut kebap|doner lahmacun baklava kunefe|devburger devdonut', make: b => b.b(8).roof(3)
    .g(13, 4).tip(3, 'kayip').f(4, 1, 'bugday', 4).z(9, 'koli', 'nar+nar simit but').z(11, 'bavul', 'elma+elma')
    .g(12, 5).bant(2, 7, -150).f(2, 1, 'nar', 7).e('bavul', 8).p(4, 3, 4).f(4, 3, 'simit', 4)
    .gap(3).p(1, 1, 1).f(1, 1, 'nar')
    .g(14, 4).z(2, 'dolap', 'karpuz+karpuz but').e('corap', 6).z(8, 'koli', 'cay+cay simit').p(9, 3, 4).f(9, 3, 'mantar', 4).z(12, 'posta', 'nar+nar simit').sun(11, 5)
    .gap(4).mv(0, 0, 2, 2, 0, 3.6).arc(0, 2, 4)
    .g(14, 5).cp(1).bant(3, 8, 170).f(3, 1, 'bugday', 8).ic(6).ic(9).e('fare', 12).p(5, 4, 5).f(5, 4, 'baklava', 5).o(12, 1, 'torba')
    .g(5, 7).f(1, 1, 'nar', 3).z(3, 'koli', 'simit+simit but')
    .gap(5).cr(0, 0, 2).cr(3, 1, 2).arc(0, 2, 5, 'simit')
    .g(15, 5).z(1, 'bavul', 'nar+nar cay').z(3, 'koli', 'elma+elma').z(5, 'dolap', 'karpuz+baklava karpuz but').e('gazete', 9, 4).e('supurge', 11).f(7, 1, 'mantar', 5).p(8, 3, 3).f(8, 3, 'nar', 3)
    .gap(4).p(1, 2, 2).f(1, 2, 'simit', 2)
    .g(13, 4).cp(1).sp(3).box(5, 6, 4).f(5, 6, 'baklava', 4).sun(7, 7.6).e('corap', 8).e('saat', 10)
    .g(9, 6).bant(1, 6, -170).f(1, 1, 'bugday', 6).e('bavul', 5)
    .gap(6).mv(0, 0, 2, 0, 2, 3.4).mv(4, 1, 2, 0, 1.6, 3.6).f(1, 2, 'nar', 4)
    .g(15, 5).z(2, 'otomat', 'cay simit+simit but').e('fare', 6).e('fare', 9).z(8, 'dolap', 'nar+nar karpuz').p(10, 3, 4).f(10, 3, 'mantar', 4).o(13, 3, 'kalp').sun(4, 5.4).p(3, 4, 2)
    .gap(3).arc(-1, 1, 5)
    .g(18, 4).cp(1).z(4, 'koli', 'simit+simit').z(6, 'bavul', 'baklava+baklava but').e('corap', 8).f(5, 1, 'bugday', 6).z(16, 'koli', 'nar+nar').end(13, 'kulube') };
  G.STAGES.slice(ILK).forEach((s, i) => { s.sezon = 1; s.zor = G.zorluk(ILK + i); });
  [2, 5, 7, 9, 13, 15].forEach(k => { G.STAGES[ILK + k].canavar = 1; });
  G.ONIZLE = true; // sezon satışı açılana kadar Taşpolis'in bütün durakları açık; satışa çıkarken false olur, bölümler sırayla açılır
  // Taşpolis haritası: durakların yüksekliği; vadiden metroya, şehre, kıyıya ve gökdelene
  const YOL = [4, 5, 4, 5, 6, 5, 4, 5, 4, 6, 7, 5, 4, 4, 6, 8], BOL = { 0: 0, 2: 8, 3: 7, 5: 14, 6: 15, 8: 20, 9: 11, 10: 16, 11: 10, 12: 12, 14: 13, 15: 19 }, SUS = { 3: 'taksi', 4: 'agac', 6: 'tezgah', 8: 'bank', 11: 'taksi', 12: 'sems', 14: 'trafik' };
  G.SAHNE.harita2 = { name: '', theme: 0, sd: 47, make: b => { b.b(0).g(4, 4); b.duraklar = []; b.ilk = ILK; YOL.forEach((h, i) => { if (i && BOL[i] != null) b.b(BOL[i]); b.g(9, h); const x = b.X(4); b.duraklar.push(x); b.cps.push({ x: x + 70, y: b.Y(0) }); if (SUS[i]) b.d(6, SUS[i]); }); b.g(6, 4); return b; } };
  // kartpostallar: durak → Zobu'nun yazdığı. Onu saklı posta kutularından, altısı canavarlardan çıkar
  Object.assign(G.SIPARIS, { 12: ['yumurta', 12], 13: ['kurabiye', 9], 15: ['cay', 12], 16: ['cuzdan', 4], 18: ['portakal', 8], 20: ['zarf', 6], 22: ['cuzdan', 5], 23: ['dondurma', 10], 24: ['ananas', 8], 26: ['simit', 10] });
  Object.assign(G.KART, { 12: 'Gökten makine yağdı. Şapkanı tak, ben kafamla tuttum.', 13: 'Eşyaların izindeyim. Dönüş yolunu çorapla işaretledim.', 14: 'Trene bindim. Önce o beni ısırdı, sonra ben onu.', 15: 'Burada herkes taşın içinde oturuyor. Kapıyı bulamadım.', 16: 'Merdiven yürüyor, ben duruyorum. Burayı sevdim.', 17: 'Maçta gol attım, sonra topu yedim. Tadı lastik.', 18: 'Pazarda karpuz seçtim. Karpuz da beni seçti.', 19: 'Tıraş oldum. Akşama yine çıktı, parayı geri vermediler.', 20: 'İşe vapurla gidiyorum. Bir martı simidime ortak oldu.', 21: 'Toplantıdayım. Niye olduğunu kimse bilmiyor.', 22: 'Maaşımı aldım, sakladım. Nereye, bilmiyorum.', 23: 'Ailece sinemaya gittik. Perdeyi ısırmak yasakmış.', 24: 'Deniz tuzluymuş. Biraz havuç atsak çorba olur.', 25: 'Telefonu kapattım. Sopayla.', 26: 'Yine pazartesi. Geçen haftaki de pazartesiydi.', 27: 'Müdürün içi boşmuş. Kravatını hatıra aldım.' });
  // iki son. 1: vadide, mağaranın önündeki masadan çalışır. 2: gece sokağından metroya biner, vadide iner. ek: sahnede görünen canavarların çizimleri
  G.SAHNE.ac1 = { name: '', theme: 0, sd: 48, make: b => { b.b(0).g(17, 4).g(20, 4); b.ek = ['solen']; return b; } }; // iki sezonun açılış sahneleri
  G.SAHNE.ac2 = { name: '', theme: 0, sd: 48, make: b => { b.b(0).g(17, 4).g(20, 4); b.ek = ['sehir', 'solen']; return b; } };
  G.SAHNE.ac3 = { name: '', theme: 0, sd: 48, make: b => { b.b(7).g(17, 4).g(20, 4); b.ek = ['sehir']; return b; } }; // şehre ilk adım
  G.SAHNE.ac4 = { name: '', theme: 0, sd: 48, make: b => { b.b(10).g(17, 4).g(20, 4); b.ek = ['sehir', 'solen']; return b; } }; // aile gelir
  G.SAHNE.son1 = { name: '', theme: 0, sd: 48, make: b => { b.b(0).g(17, 4).d(12, 'pc').g(17, 4); b.ek = ['sehir', 'solen', 'mudur', 'sunum', 'telefon']; return b; } };
  G.SAHNE.son2 = { name: '', theme: 0, sd: 49, make: b => { b.b(10).g(15, 4).d(2, 'taksi').g(17, 4).b(0).g(32, 4); b.ek = ['sehir', 'solen', 'telefon']; return b; } };
})(globalThis.GB = globalThis.GB || {});
