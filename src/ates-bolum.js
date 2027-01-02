// GÜMBÜR — ikinci sezonun (Ateş Sönünce) bölüm verisi. uzay-bolum.js'ten sonra yüklenir; bölümler listenin sonuna eklenir ki eski kayıtların sırası bozulmasın. Haritada ikinci sıradadır (G.SIRA). DOM çağırmaz.
// Yeni parçalar levels.js içindeki Builder'da: .gel gelgitle yükselen kütük, .sar sarmaşık
(function (G) {
  const ILK = G.STAGES.length, SON = ILK + 13;
  Object.assign(G.DEKOR, {
    mantarz0: { w: 4, b: [[0, 3, 4]], yay: [3, 118] }, mantarz1: { w: 5, b: [[0, 4, 5]], yay: [4, 150] }, mantarz2: { w: 3, b: [[0, 2, 3]], yay: [2, 92] }, mhalk0: { w: 1, laf: 1 }, mhalk1: { w: 1, laf: 1 }, mhalk2: { w: 1, laf: 1 }, resim0: { w: 2, laf: 1 }, resim1: { w: 2, laf: 1 }, resim2: { w: 2, laf: 1 },
    yuva: { w: 2, laf: 1 }, yanki: { w: 1, laf: 1 }, pelikan: { w: 2, laf: 1 }, yasli: { w: 2, laf: 1 }, denizati: { w: 1 }, bacas: { w: 2, b: [[0, 2, 2]] }, kayik: { w: 5, b: [[0, 1, 5]] },
  });
  G.SEZON.push({ ad: 'Ateş Sönünce', ilk: ILK, son: SON }); G.SIRA = [0, 3, 1, 2]; // SIRA: sezonların ekrandaki sırası, içindeki sayı G.SEZON yeri
  const sez0 = G.sezon; G.sezon = i => i >= ILK && i <= SON ? 3 : sez0(i); const eski = G.zorluk; G.zorluk = i => i >= ILK && i <= SON ? Math.min(1, .12 + (i - ILK) * .062) : eski(i);
  const ORMAN = 'nar mantar elma kiraz cilek|simit yumurta peynir kurabiye|but baklava pide lahmacun|devkarpuz devbut', KIYI = 'karpuz ananas muz portakal|balik simit dondurma karpuz|sushi donut kebap|devkarpuz devdonut', DENIZ = 'cilek kiraz uzum portakal|balik karpuz simit ananas|sushi ramen donut pasta|devdonut devpizza devkarpuz';

  G.STAGES.push(
    // 1. Islak Vadi: tanıdık vadi sular içinde
    { name: 'Islak Vadi', theme: 0, sd: 101, sof: ORMAN, make: b => b.b(34)
      .g(15).tip(3, 'goncayol').f(6, 1, 'bugday', 5).z(13, 'cali', 'nar+nar mantar')
      .g(11, 5).tip(1, 'ciftz').f(2, 1, 'nar', 3).p(5, 3, 4).f(5, 3, 'nar', 4).z(9, 'kutuk', 'nar mantar+mantar but')
      .gap(6).mv(0, 0, 2, 4, 0, 4.4).arc(0, 3, 6)
      .g(14, 4).tip(1, 'damla').e('damla', 6, 6).f(3, 1, 'bugday', 7).e('kurbaga', 11)
      .g(6, 6).f(1, 1, 'mantar', 4)
      .g(14, 5).cp(1).d(4, 'resim0').f(8, 1, 'nar', 4).z(12, 'agac', 'karpuz nar+nar karpuz').p(7, 4, 4).f(7, 4, 'simit', 4)
      .gap(7).mv(0, 0, 2, 5, 0, 4.8).f(1, 4, 'nar', 5)
      .g(12, 6).kapi(4, 'a').e('damla', 8, 6).f(1, 1, 'mantar', 3).br(10, 0, 1, 3, 'nar')
      .g(5, 8).f(1, 1, 'bugday', 3).gap(4).p(1, -1, 2).f(1, 1, 'nar', 2)
      .g(16, 5).cp(1).e('kurbaga', 7).e('damla', 11, 7).p(4, 3, 3).p(8, 5, 4).f(8, 5, 'baklava', 4).sun(9, 7).f(3, 1, 'bugday', 5).z(14, 'kup', 'nar+nar simit+simit')
      .gap(5).cr(0, 1, 2).cr(3, 2, 2).arc(0, 3, 5)
      .g(12, 7).f(3, 1, 'mantar', 5).e('pit', 7).z(10, 'kaya', 'mantar baklava+baklava')
      .g(10, 4).p(3, 3, 3).p(6, 5, 3).f(6, 5, 'nar', 3).sun(7, 7).e('damla', 4, 7)
      .gap(6).mv(0, 0, 2, 4, 0, 3.8).mv(2, 3, 2, 0, 1.6, 3.6).f(1, 4, 'nar', 4)
      .g(14, 5).cp(1).kapi(4, 'b').e('kurbaga', 9).f(6, 1, 'bugday', 5).o(10, 4, 'kalp')
      .g(20, 4).f(2, 1, 'nar', 5).z(9, 'agac', 'karpuz nar karpuz').end(14, 'mantarkapi')
      .oda(37, b => b.roof(3).g(9, 4).kapi(2, 'a').f(4, 1, 'mantar', 4).z(7, 'yuva', 'yumurta+yumurta').g(6, 6).f(1, 1, 'nar', 4).gap(4).mv(0, 0, 2, 2, 0, 3.6).arc(-1, 2, 6, 'nar')
        .g(11, 5).e('kostebek', 6).p(3, 2, 3).p(6, 4, 3).sun(7, 4).z(9, 'gizli', 'baklava+but', 1).o(4, 1, 'torba').g(9, 4).f(1, 1, 'simit', 3).kapi(6, 'b')) },
    // 2. Mantar Ormanı: şapkalar zıplatır
    { name: 'Mantar Ormanı', theme: 0, sd: 102, sof: 'mantar cilek uzum kiraz|simit kurabiye krep yumurta|pasta pizza baklava donut|devpasta devpizza', make: b => b.b(35)
      .g(14).tip(3, 'mantarz').f(5, 1, 'bugday', 5).d(11, 'mhalk0')
      .g(12, 5).d(3, 'mantarz0').f(3, 7, 'nar', 4).f(8, 1, 'mantar', 3)
      .g(6, 9).f(1, 1, 'simit', 4).gap(5).d(1, 'mantarz2', -4).f(1, 4, 'nar', 3)
      .g(14, 5).cp(1).tip(3, 'salyangoz').e('salyangoz', 7).f(3, 1, 'bugday', 6).z(12, 'mantarm', 'nar+nar mantar').p(7, 4, 4).f(7, 4, 'nar', 4)
      .gap(9).d(0, 'mantarz0', -5).d(5, 'mantarz0', -4).f(0, 5, 'mantar', 4).f(5, 6, 'simit', 4)
      .g(14, 6).kapi(3, 'a').d(7, 'mhalk1').e('kurbaga', 10).f(5, 1, 'nar', 4)
      .g(16, 4).cp(1).d(4, 'mantarz1').f(4, 9, 'baklava', 5).sun(6, 10).e('salyangoz2', 12).f(10, 1, 'mantar', 4)
      .gap(4).arc(-1, 2, 6)
      .g(5, 6).f(1, 1, 'nar', 3).g(12, 4).e('salyangoz', 4).e('kurbaga', 8).f(2, 1, 'bugday', 8).p(4, 4, 4).f(4, 4, 'nar', 4)
      .gap(13).d(0, 'mantarz0', -4).d(5, 'mantarz0', -4).d(9, 'mantarz0', -4).f(0, 5, 'nar', 4).f(5, 6, 'simit', 4).f(9, 5, 'nar', 4)
      .g(16, 5).cp(1).d(4, 'mhalk2').z(7, 'mantarm', 'nar simit+simit').e('salyangoz2', 11).p(8, 4, 3).p(11, 7, 3).sun(12, 8.4).f(8, 4, 'nar', 3).o(13, 1, 'pazi')
      .gap(5).cr(0, 0, 2).cr(3, 1, 2).arc(0, 3, 5)
      .g(14, 6).kapi(4, 'b').br(11, 0, 1, 4, 'nar').e('kurbaga', 8).f(6, 1, 'mantar', 4).hid(8, 5, 'bal')
      .g(18, 4).d(3, 'mantarz1').f(3, 9, 'donut', 5).e('salyangoz', 11).z(14, 'kovan', 'nar+nar simit+simit').f(9, 1, 'nar', 5).o(15, 4, 'kalp')
      .gap(4).p(1, 2, 2).f(1, 2, 'simit', 2)
      .g(18, 5).d(2, 'mhalk0').d(4, 'mhalk2').f(6, 1, 'bugday', 5).end(13, 'agackapi')
      .oda(35, b => b.roof(2).g(9, 4).kapi(2, 'a').f(4, 1, 'mantar', 4).gap(5).d(1, 'mantarz2', -3).f(1, 5, 'nar', 3).g(12, 5).d(3, 'mantarz0').f(3, 7, 'simit', 4).sun(5, 7).e('salyangoz', 9)
        .g(9, 4).z(2, 'gizli', 'baklava+but', 1).o(4, 1, 'torba').kapi(6, 'b')) },
    // 3. Ağaç Tepeleri: daldan dala, sarmaşıkla
    { name: 'Ağaç Tepeleri', theme: 0, sd: 103, sof: 'elma kiraz portakal uzum|yumurta ananas simit karpuz|kebap pide baklava but|devkarpuz devbaklava', make: b => b.b(36)
      .g(14, 5).tip(3, 'dal').f(5, 1, 'bugday', 5).z(12, 'yuva', 'yumurta+yumurta')
      .gap(5).p(1, 1, 3).f(1, 1, 'nar', 3)
      .g(11, 6).tip(1, 'sincap').e('sincap', 7).f(2, 1, 'mantar', 4).p(3, 4, 4).f(3, 4, 'nar', 4)
      .gap(8).tip(-3, 'sarmasik').sar(3.5, 2.2, 5).arc(1, 1, 6).p(3, -2, 2)
      .g(10, 6).cp(1).kapi(5, 'a').f(7, 1, 'bugday', 3)
      .gap(6).p(0, 2, 2).p(3, 4, 3).f(0, 2, 'nar', 2).f(3, 4, 'simit', 3)
      .g(12, 8).e('baykus', 6, 4).f(2, 1, 'mantar', 7).z(10, 'kutuk', 'nar+nar mantar')
      .gap(10).sar(2, 1.6, 5).sar(7, 2.2, 5).f(3, 2, 'nar', 4).p(1, -1, 2).p(4, -3, 3).f(4, -3, 'but', 1)
      .g(14, 6).cp(1).p(3, 5, 3).d(3.5, 'yuva', 5).e('sincap', 10).f(6, 1, 'nar', 4).p(7, 4, 3).p(10, 6, 3).sun(11, 7.4).f(7, 4, 'simit', 3)
      .gap(5).cr(0, 0, 2).cr(3, 1, 2).arc(0, 3, 5)
      .g(10, 7).e('baykus', 4, 4).br(8, 0, 1, 3, 'nar').f(2, 1, 'bugday', 5)
      .gap(9).p(0, 1, 2).sar(5, 3, 4).f(0, 1, 'nar', 2).f(4, 2, 'simit', 3).p(5, -2, 2)
      .g(14, 5).cp(1).kapi(4, 'b').e('sincap', 9).f(6, 1, 'mantar', 5).p(5, 4, 4).f(5, 4, 'baklava', 4).o(11, 1, 'biber')
      .gap(7).p(0, 2, 2).p(3, 4, 2).p(5, 6, 2).f(0, 2, 'nar', 2).f(3, 4, 'nar', 2).f(5, 6, 'simit', 2).sun(5.5, 8)
      .g(12, 8).e('sincap', 5).e('baykus', 9, 4).f(2, 1, 'bugday', 8).z(10, 'agac', 'karpuz nar+nar karpuz')
      .gap(11).sar(2, 1.4, 5).p(4, 0, 2).p(8, -2, 2).sar(8.5, 1.8, 5).f(1, 3, 'nar', 3).f(7, 3, 'nar', 3).f(4, 0, 'simit', 2)
      .g(14, 5).cp(1).e('sincap', 8).hid(5, 5, 'bal').f(3, 1, 'mantar', 7).o(11, 4, 'kalp')
      .gap(4).arc(-1, 2, 6).p(1, 0, 2)
      .g(18, 6).f(2, 1, 'nar', 6).z(9, 'kovan', 'nar+nar simit+simit').end(13, 'goletkapi')
      .oda(37, b => b.roof(2).g(9, 4).kapi(2, 'a').f(4, 1, 'nar', 4).gap(6).arc(0, 2, 6, 'nar').p(2, 1, 2).g(10, 6).e('yarasa', 5, 4).p(2, 3, 3).sun(3, 3).f(5, 1, 'simit', 4).z(8, 'gizli', 'baklava+but', 1).g(8, 4).o(2, 1, 'can').f(1, 1, 'mantar', 3).kapi(5, 'b')) },
    // 4. Canavar: Islak
    { name: 'Islak', theme: 0, sd: 104, canavar: 1, sof: ORMAN, make: b => b.b(34).arena('islak', b => b.p(4, 4, 4).p(13, 5, 4).p(20, 4, 3).f(4, 4, 'nar', 4).f(20, 4, 'nar', 3)) },
    // 5. Ateş Böceği Mağarası: karanlık, böcekler tavaya konar
    { name: 'Ateş Böceği Mağarası', theme: 0, sd: 105, sof: 'mantar uzum nar elma|peynir yumurta kurabiye simit|kofte but pide kebap|devbut devdoner', make: b => b.b(37).roof(2)
      .g(14).tip(3, 'karanlik').o(7, 1, 'bocek').f(9, 1, 'bugday', 4)
      .g(12, 5).tip(1, 'kostebek').e('kostebek', 7).f(1, 1, 'nar', 4).p(4, 3, 4).f(4, 3, 'nar', 4)
      .gap(4).arc(0, 1, 4)
      .g(6, 7).f(1, 1, 'mantar', 4).g(14, 4).cp(1).e('yarasa', 6, 6).ic(9).ic(12).f(3, 1, 'bugday', 8).z(11, 'mantarm', 'nar+nar mantar')
      .gap(6).mv(0, 0, 2, 3, 0, 3.8).arc(0, 2, 6)
      .g(12, 6).kapi(4, 'a').o(7, 1, 'bocek').f(1, 1, 'nar', 3).e('kostebek', 10)
      .roof(4).g(12, 4).ic(3).ic(6).ic(9).f(1, 1, 'mantar', 10).roof(2)
      .g(16, 5).cp(1).d(4, 'resim1').f(8, 1, 'nar', 4).e('yarasa', 11, 6).p(8, 4, 4).f(8, 4, 'simit', 4).sun(10, 5.4).z(14, 'kup', 'nar simit+simit')
      .gap(5).cr(0, 0, 2).cr(3, 1, 2).arc(0, 3, 5)
      .g(14, 6).o(2, 1, 'bocek').e('kostebek', 6).e('kostebek', 11).f(4, 1, 'bugday', 7).p(5, 4, 3).p(8, 6, 3).f(8, 6, 'baklava', 3).sun(9, 7)
      .g(5, 8).f(1, 1, 'nar', 3).gap(7).mv(0, -1, 2, 0, 3, 3.8).mv(4, 1, 2, 0, -3, 3.8).f(1, 2, 'nar', 5)
      .g(14, 5).cp(1).gy(5, 0).gy(9, .5).f(3, 1, 'mantar', 8).e('yarasa', 7, 7).o(12, 1, 'bocek')
      .g(12, 7).br(3, 0, 1, 5, 'nar').f(5, 1, 'simit', 4).e('kostebek', 8).hid(6, 4, 'bal')
      .gap(4).p(1, 0, 2).f(1, 0, 'nar', 2)
      .g(14, 5).cp(1).kapi(4, 'b').e('yarasa', 9, 6).f(6, 1, 'nar', 5).o(11, 4, 'kalp')
      .g(20, 4).o(3, 1, 'bocek').e('kostebek', 7).f(5, 1, 'bugday', 6).z(11, 'totem', 'nar+nar simit+simit').end(15, 'magarason')
      .oda(37, b => b.roof(2).g(9, 4).kapi(2, 'a').o(4, 1, 'bocek').f(6, 1, 'nar', 3).gap(5).mv(0, 0, 2, 2, 0, 3.4).arc(0, 2, 5).g(10, 6).e('yarasa', 5, 5).p(2, 3, 3).p(6, 5, 3).sun(7, 5).f(2, 3, 'simit', 3).z(8, 'gizli', 'baklava+but', 1).g(8, 4).o(2, 1, 'can').kapi(5, 'b')) },
    // 6. Sis Bataklığı: kütük sandığın timsah, Zobu sandığın kuş
    { name: 'Sis Bataklığı', theme: 0, sd: 106, sof: 'misir patlican elma mantar|corba pilav patates yumurta|manti dolma kebap but|devbut devdoner', make: b => b.b(38)
      .g(14).tip(3, 'sis').f(5, 1, 'bugday', 5).z(12, 'kup', 'nar+nar mantar')
      .gap(9).tip(-2, 'timsah').cr(1, 0, 2).cr(4, 0, 2).cr(7, 0, 2).f(1, 2, 'nar', 2).f(4, 2, 'nar', 2).f(7, 2, 'nar', 2)
      .g(12, 5).e('sivri', 6, 3).f(2, 1, 'mantar', 6).p(5, 4, 4).f(5, 4, 'simit', 4)
      .g(5, 7).f(1, 1, 'nar', 3).g(10, 4).cp(1).d(6, 'yanki', 5).p(4, 5, 5).f(2, 1, 'bugday', 6)
      .gap(8).mv(0, 0, 2, 2, 0, 4).cr(5, 0, 2).arc(0, 2, 8)
      .g(13, 6).kapi(4, 'a').e('kurbaga', 9).f(6, 1, 'nar', 5)
      .gap(12).cr(0, -1, 2).p(3, 1, 2).cr(6, 0, 2).p(9, 2, 2).f(0, 1, 'nar', 2).f(3, 1, 'simit', 2).f(6, 2, 'nar', 2).f(9, 2, 'simit', 2).e('sivri', 5, 5)
      .g(16, 5).cp(1).e('kurbaga', 7).e('sivri', 11, 4).f(3, 1, 'mantar', 9).p(6, 4, 3).p(9, 6, 4).sun(10, 7.4).f(9, 6, 'baklava', 4).z(14, 'fici', 'nar simit+simit')
      .gap(6).cr(0, 0, 2).cr(4, 1, 2).arc(0, 3, 6)
      .g(12, 7).d(7, 'yanki', 4).p(6, 4, 4).e('kurbaga', 5).f(2, 1, 'nar', 7).br(10, 0, 1, 4, 'nar')
      .g(12, 4).e('sivri', 5, 4).e('kurbaga', 8).f(2, 1, 'bugday', 7).hid(6, 4, 'bal').o(10, 1, 'pazi')
      .gap(14).cr(0, 0, 2).cr(3, 1, 2).p(6, 2, 2).cr(9, 1, 2).cr(12, 0, 2).f(0, 2, 'nar', 2).f(3, 3, 'nar', 2).f(6, 3, 'simit', 2).f(9, 3, 'nar', 2).sun(6.5, 6)
      .g(14, 5).cp(1).kapi(4, 'b').e('kurbaga', 9).f(6, 1, 'mantar', 5).o(11, 4, 'kalp')
      .gap(7).mv(0, 0, 2, 3, 0, 3.8).f(1, 3, 'nar', 5)
      .g(18, 4).e('sivri', 5, 4).f(2, 1, 'nar', 6).z(9, 'kup', 'nar+nar simit+simit').end(13, 'kumkapi')
      .oda(37, b => b.roof(2).g(9, 4).kapi(2, 'a').f(4, 1, 'mantar', 4).gap(6).cr(0, 0, 2).cr(3, 1, 2).arc(0, 3, 6, 'nar').g(11, 5).e('kostebek', 7).p(3, 3, 3).sun(4, 3).z(9, 'gizli', 'baklava+but', 1).o(5, 1, 'torba').g(9, 4).f(1, 1, 'simit', 3).kapi(6, 'b')) },
    // 7. Gelgit Kumsalı: su yükselir, kütükler birlikte çıkar; sonda ilk dalış
    { name: 'Gelgit Kumsalı', theme: 0, sd: 107, sof: KIYI, make: b => b.b(39)
      .g(15).tip(3, 'kumsal').f(6, 1, 'bugday', 5).z(13, 'sandik', 'nar+nar mantar')
      .gap(7).tip(-3, 'gelgit').gel(1).gel(4).f(1, 2, 'nar', 2).f(4, 2, 'nar', 2)
      .g(13, 5).tip(1, 'yengecs').e('yengecs', 7).f(2, 1, 'mantar', 6).p(5, 4, 4).f(5, 4, 'simit', 4)
      .g(12, 4).cp(1).d(4, 'yasli').f(7, 1, 'nar', 4).e('martis', 9, 5)
      .gap(10).gel(0).p(3, 1, 2).gel(6).f(0, 2, 'nar', 2).f(3, 1, 'simit', 2).f(6, 2, 'nar', 2).e('balik', 5)
      .g(13, 6).kapi(4, 'a').e('yengecs', 9).f(6, 1, 'bugday', 5)
      .g(5, 8).f(1, 1, 'nar', 3)
      .g(16, 5).cp(1).e('midye', 9).tip(5, 'midye').f(3, 1, 'mantar', 5).p(5, 3, 3).p(8, 5, 4).f(8, 5, 'baklava', 4).sun(9, 7).z(14, 'fici', 'nar simit+simit')
      .gap(8).gel(0, 3).gel(5, 3).arc(0, 3, 8)
      .g(12, 6).e('martis', 5, 4).e('yengecs', 8).br(10, 0, 1, 3, 'nar').f(2, 1, 'nar', 7)
      .g(12, 4).d(4, 'kayik').f(4, 2, 'simit', 5).e('yengecs', 10).hid(6, 5, 'bal')
      .gap(12).gel(0).gel(3).p(6, 2, 2).gel(9).f(0, 2, 'nar', 2).f(3, 2, 'nar', 2).f(6, 2, 'simit', 2).f(9, 2, 'nar', 2).sun(6.5, 5).e('balik', 8)
      .g(14, 5).cp(1).kapi(4, 'b').e('midye', 9).f(6, 1, 'mantar', 5).o(11, 4, 'kalp').e('martis', 10, 5)
      .g(10, 4).e('yengecs', 5).f(1, 1, 'nar', 7)
      .b(40).g(14, 4).tip(1, 'yuzme').f(2, 3, 'nar', 5).f(7, 6, 'simit', 4).d(11, 'denizati')
      .gap(8).arc(0, 3, 8, 'nar').box(3, -1, 2)
      .g(20, 4).e('balonb', 5, 5).f(2, 2, 'bugday', 6).z(9, 'midyea', 'nar+nar simit+simit').end(14, 'mercankapi')
      .oda(39, b => b.g(9, 4).kapi(2, 'a').f(4, 1, 'nar', 4).gap(7).gel(0).gel(4).f(0, 2, 'simit', 2).f(4, 2, 'simit', 2).g(11, 5).e('yengecs', 6).p(2, 3, 3).p(6, 5, 3).sun(7, 5).z(9, 'gizli', 'baklava+but', 1).g(9, 4).o(2, 1, 'can').f(3, 1, 'mantar', 3).kapi(6, 'b')) },
    // 8. Mercan Bahçesi: yüzme
    { name: 'Mercan Bahçesi', theme: 0, sd: 108, sof: DENIZ, make: b => b.b(40)
      .g(14).tip(3, 'yuzme').f(4, 2, 'bugday', 5).f(7, 5, 'nar', 5).d(12, 'denizati', 2)
      .g(8, 7).f(1, 1, 'mantar', 5).tip(1, 'kabarcik').e('balonb', 5, 4)
      .gap(6).arc(0, 2, 6).box(2, -1, 2)
      .g(14, 4).cp(1).tip(3, 'anasi').sp(6, 1).f(5, 8, 'nar', 3).e('yengecs', 10).f(2, 1, 'bugday', 3).z(12, 'midyea', 'nar+nar mantar')
      .g(5, 9).f(1, 1, 'simit', 3).gap(8).box(1, 2, 3).box(5, 5, 3).f(1, 2, 'nar', 3).f(5, 5, 'simit', 3).e('balonb2', 3, 8)
      .g(13, 5).kapi(4, 'a').d(8, 'denizati', 3).e('midye', 10).f(6, 2, 'nar', 4)
      .roof(3).g(14, 4).cp(1).box(3, 4, 3).box(8, 6, 3, 2).f(3, 4, 'nar', 3).f(7, 2, 'bugday', 5).e('balonb', 8, 4).sun(9, 7.4).roof(0)
      .gap(7).ak(1, 2, -3, 6, 0, -330).f(1, 3, 'nar', 2).f(1, 6, 'nar', 2).tip(-2, 'akinti').p(5, 2, 2).f(5, 2, 'simit', 2)
      .g(12, 8).e('yengecs', 5).f(2, 1, 'mantar', 7).z(10, 'sandik', 'nar simit+simit')
      .g(14, 4).sp(4, 1).f(4, 9, 'baklava', 2).e('balonb2', 9, 5).f(6, 2, 'nar', 6).br(12, 0, 1, 5, 'nar')
      .gap(9).box(0, 1, 2).box(4, 3, 2).box(7, 0, 2).f(0, 1, 'nar', 2).f(4, 3, 'simit', 2).f(7, 0, 'nar', 2).e('balonb', 5, 6)
      .g(15, 5).cp(1).d(4, 'bacas').ak(4, 2, 2, 8, 0, -300).f(4, 7, 'nar', 2).e('midye', 9).f(8, 3, 'simit', 4).sun(12, 8).hid(11, 3, 'bal')
      .roof(4).g(12, 5).f(1, 2, 'mantar', 9).e('balonb2', 6, 3).roof(0)
      .g(5, 8).f(1, 1, 'nar', 3).gap(6).arc(0, 1, 6, 'nar').ak(2, 2, -4, 3, 0, -330)
      .g(14, 5).cp(1).kapi(4, 'b').e('yengecs', 9).f(6, 2, 'nar', 5).o(11, 5, 'kalp')
      .g(20, 4).e('balonb', 6, 5).f(2, 3, 'bugday', 8).z(11, 'midyea', 'simit+simit but').d(3, 'denizati', 4).end(15, 'murekkapi')
      .oda(40, b => b.roof(2).g(9, 4).kapi(2, 'a').f(4, 2, 'nar', 4).g(5, 8).f(1, 1, 'simit', 3).gap(6).box(2, 1, 2).arc(0, 3, 6, 'nar').g(10, 5).e('balonb', 5, 4).sun(7, 6).z(8, 'gizli', 'baklava+but', 1).g(8, 4).o(2, 3, 'can').f(1, 1, 'mantar', 3).kapi(5, 'b')) },
    // 9. Canavar: Mürekkep Nine
    { name: 'Mürekkep Nine', theme: 0, sd: 109, canavar: 1, sof: DENIZ, make: b => b.b(46).arena('nine', b => b.p(4, 5, 3).p(20, 5, 3).f(4, 5, 'nar', 3).f(20, 5, 'nar', 3)) },
    // 10. Balinanın Karnı: her yer zıplatır, mide suyu kaynar
    { name: 'Balinanın Karnı', theme: 0, sd: 110, sof: 'karpuz uzum domates elma|balik corba pilav simit|sushi ramen kofte burger|devburger devpizza', make: b => b.b(41).roof(2)
      .g(14).tip(3, 'karin').f(5, 1, 'bugday', 5).z(12, 'fici', 'nar+nar mantar')
      .g(12, 5).tip(1, 'sumuk').sp(4).f(4, 7, 'nar', 1).e('sumuk', 9).f(6, 1, 'mantar', 5)
      .gap(6).mv(0, 0, 2, 3, 0, 3.8).arc(0, 2, 6)
      .g(12, 4).cp(1).d(4, 'pelikan').f(7, 1, 'nar', 4)
      .g(14, 6).d(4, 'kayik').f(4, 2, 'simit', 5).e('sumuk', 11).p(9, 4, 3).f(9, 4, 'nar', 3)
      .gap(8).cr(0, 0, 2).p(3, 1, 2).cr(6, 0, 2).f(0, 2, 'nar', 2).f(3, 1, 'simit', 2).f(6, 2, 'nar', 2)
      .g(13, 5).kapi(4, 'a').sp(8).f(8, 7, 'baklava', 1).e('sumuk', 11).f(5, 1, 'bugday', 3)
      .g(5, 8).f(1, 1, 'nar', 3).g(16, 4).p(0, 2, 2).cp(2).e('sumuk', 6).e('sumuk', 11).sp(8).p(10, 7, 3).sun(11, 8.4).f(2, 1, 'mantar', 6).z(14, 'sandik', 'nar simit+simit')
      .gap(7).mv(0, 1, 2, 0, 2.4, 3.4).mv(4, 3, 2, 0, -2.4, 3.4).f(1, 4, 'nar', 5)
      .g(12, 7).gy(4, 0).gy(8, .5).f(2, 1, 'nar', 8).e('sumuk', 10)
      .g(14, 4).d(3, 'kayik').f(3, 2, 'simit', 5).e('sumuk', 10).br(12, 0, 1, 5, 'nar').hid(8, 4, 'bal')
      .gap(10).p(0, 1, 2).cr(3, 2, 2).p(6, 3, 2).cr(8, 1, 2).f(0, 1, 'nar', 2).f(3, 4, 'nar', 2).f(6, 3, 'simit', 2).sun(6.5, 7)
      .g(14, 5).cp(1).kapi(4, 'b').e('sumuk', 9).f(6, 1, 'bugday', 5).o(11, 4, 'kalp')
      .g(14, 7).sp(3).f(3, 5, 'nar', 1).e('sumuk', 7).f(5, 1, 'mantar', 7).p(7, 4, 4).f(7, 4, 'donut', 4)
      .gap(5).cr(0, 0, 2).cr(3, 1, 2).arc(0, 3, 5)
      .g(20, 4).e('sumuk', 6).f(2, 1, 'nar', 6).z(10, 'fici', 'nar+nar simit+simit').end(15, 'hapsukapi')
      .oda(41, b => b.roof(2).g(9, 4).kapi(2, 'a').f(4, 1, 'mantar', 4).gap(6).mv(0, 0, 2, 2, 0, 3.4).arc(0, 2, 6, 'nar').g(11, 5).sp(3).p(5, 5, 3).sun(6, 5).e('sumuk', 8).z(9, 'gizli', 'baklava+but', 1).g(8, 4).o(2, 1, 'can').f(1, 1, 'simit', 3).kapi(5, 'b')) },
    // 11. Derin Çukur: karanlık, fener balıkları, sıcak bacalar
    { name: 'Derin Çukur', theme: 0, sd: 111, sof: DENIZ, make: b => b.b(42)
      .g(14).tip(3, 'cukur').o(8, 2, 'bocek').f(4, 2, 'bugday', 4).f(10, 4, 'nar', 3)
      .g(12, 6).tip(1, 'fener').e('fener', 8, 4).f(2, 1, 'nar', 5).z(10, 'midyea', 'nar+nar mantar')
      .gap(8).box(1, 0, 2).box(5, 2, 2).f(1, 0, 'nar', 2).f(5, 2, 'simit', 2)
      .g(14, 4).cp(1).d(5, 'bacas').ak(5, 2, 2, 9, 0, -320).f(5, 6, 'nar', 2).f(5, 9, 'nar', 2).e('midye', 11).f(8, 2, 'mantar', 3)
      .g(5, 9).f(1, 1, 'simit', 3).roof(3).g(14, 4).e('balonb2', 6, 5).box(4, 4, 3).box(9, 5, 3).f(4, 4, 'nar', 3).f(9, 5, 'baklava', 3).o(12, 2, 'bocek').roof(0)
      .gap(7).ak(2, 2, -4, 6, 0, -340).f(2, 2, 'nar', 2).f(2, 5, 'nar', 2).e('fener', 5, 5)
      .g(13, 6).cp(1).kapi(4, 'a').e('midye', 9).f(6, 2, 'bugday', 5)
      .g(16, 4).d(4, 'resim2').f(8, 2, 'nar', 4).e('fener', 12, 6).p(7, 3, 2).p(9, 6, 4).sun(10, 7.4).z(14, 'sandik', 'nar simit+simit')
      .roof(5).g(12, 4).f(1, 2, 'mantar', 9).e('balonb', 6, 3).roof(0)
      .gap(10).box(0, 0, 2).box(4, 3, 2).box(8, 1, 2).f(0, 0, 'nar', 2).f(4, 3, 'simit', 2).f(8, 1, 'nar', 2).e('fener', 4, 7)
      .g(14, 5).cp(1).d(3, 'bacas').d(9, 'bacas').ak(3, 2, 2, 8, 0, -320).ak(9, 2, 2, 9, 0, -320).f(3, 7, 'nar', 2).f(9, 8, 'baklava', 2).sun(6.5, 9).e('midye', 12).o(7, 1, 'bocek')
      .g(5, 8).f(1, 1, 'nar', 3).gap(6).arc(0, 1, 6, 'nar').e('balonb2', 3, 4)
      .g(14, 6).e('fener', 7, 5).f(2, 2, 'bugday', 8).br(12, 0, 1, 5, 'nar').hid(5, 4, 'bal')
      .g(14, 4).cp(1).kapi(4, 'b').e('midye', 9).f(6, 3, 'nar', 5).o(11, 5, 'kalp')
      .g(20, 5).e('fener', 7, 5).f(2, 3, 'mantar', 8).z(11, 'midyea', 'simit+simit but').end(15, 'korkapi')
      .oda(42, b => b.roof(2).g(9, 4).kapi(2, 'a').o(4, 2, 'bocek').f(5, 1, 'nar', 3).gap(7).box(2, 1, 2).arc(0, 3, 7, 'nar').g(11, 5).e('fener', 6, 4).sun(8, 4.4).z(9, 'gizli', 'baklava+but', 1).g(8, 4).o(2, 3, 'can').f(1, 1, 'simit', 3).kapi(5, 'b')) },
    // 12. Canavar: Kor Bekçisi
    { name: 'Kor Bekçisi', theme: 0, sd: 112, canavar: 1, sof: DENIZ, make: b => b.b(43).arena('bekci', b => b.p(4, 5, 4).p(12, 6, 4).p(20, 5, 3).f(12, 6, 'nar', 4)) },
    // 13. Kaplumbağa Sırtında: fırtınada eve
    { name: 'Kaplumbağa Sırtında', theme: 0, sd: 113, sof: 'balik karpuz muz ananas|balik simit dondurma|sushi donut pasta|devdonut', make: b => b.b(44)
      .g(8, 9).yo(8, 9).tip(2, 'kaplumbaga').yo(18, 6).f(2, 1, 'nar', 12)
      .yo(16, 8).f(3, 1, 'mantar', 8).gap(4).arc(-1, 2, 6).yo(14, 5).z(9, 'fici', 'nar+nar simit')
      .yo(20, 8).f(2, 1, 'bugday', 12).e('martis', 16, 2).gap(5).arc(-1, 2, 7).yo(16, 4).sun(8, 3)
      .yo(18, 8).cp(4).f(6, 1, 'nar', 9).gap(6, 6).arc(-1, 2, 8, 'nar').yo(22, 4).e('balonb2', 9, 1).f(12, 1, 'mantar', 8)
      .yo(14, 7).sp(8).f(9, 5, 'baklava', 5).gap(5).yo(18, 5).br(9, 0, 1, 2, 'nar').f(11, 1, 'nar', 5)
      .yo(12, 9).gap(7, 6).arc(-1, 2, 9, 'simit').yo(20, 4).e('martis', 8, 2).e('balonb2', 15, 1).f(2, 1, 'bugday', 5).o(12, 3, 'kalp')
      .yo(20, 8).cp(5).f(8, 1, 'mantar', 10).gap(4).arc(-1, 2, 6).yo(12, 5).z(6, 'fici', 'simit+simit but').gap(5).arc(-1, 2, 7, 'nar').yo(18, 4).sun(12, 3)
      .yo(12, 7).e('balonb2', 6, 1).sp(10).f(11, 6, 'nar', 1).yo(16, 9).f(2, 4, 'simit', 6).gap(7, 6).arc(-1, 2, 9).yo(22, 4).f(4, 1, 'nar', 14).e('martis', 18, 2)
      .yo(16, 7).cp(4).br(11, 0, 1, 2, 'nar').gap(5).arc(-1, 2, 7).yo(18, 9).f(3, 1, 'bugday', 12).gap(6, 7).arc(-1, 3, 8, 'baklava').yo(20, 4).z(10, 'fici', 'nar+nar but')
      .yo(14, 7).sp(7).f(8, 5, 'nar', 5).yo(12, 9).gap(7, 6).arc(-1, 2, 9, 'nar').yo(20, 4).e('balonb2', 9, 1).e('martis', 16, 2).sun(5, 3).f(10, 1, 'mantar', 5)
      .yo(18, 8).f(3, 1, 'nar', 13).gap(5).arc(-1, 2, 7).yo(20, 5).f(2, 1, 'simit', 8).b(39).yo(30, 4).end(20, 'kiyi') },
    // 14. Canavar: Üfürük
    { name: 'Üfürük', theme: 0, sd: 114, canavar: 1, sof: ORMAN, make: b => b.b(45).arena('ufuruk', b => b.p(4, 4, 4).p(12, 5, 4).p(20, 4, 4).f(12, 5, 'nar', 4)) },
  );
  // ara sahneler: 10 ateşin söndüğü sabah, 11 ateşin yandığı gece; harita
  G.SAHNE.ac8 = { name: '', theme: 0, sd: 48, make: b => { b.b(34).g(17, 4).g(20, 4); b.ek = ['ates', 'gonca', 'solen']; return b; } };
  G.SAHNE.son4 = { name: '', theme: 0, sd: 48, make: b => { b.b(45).g(17, 4).g(20, 4); b.ek = ['ates', 'gonca', 'solen', 'ufuruk']; return b; } };
  const YOL = [4, 5, 7, 5, 4, 5, 4, 5, 4, 6, 4, 5, 6, 5], BOL = [34, 35, 36, 34, 37, 38, 39, 40, 46, 41, 42, 43, 39, 45], SUS = { 1: 'mantarz2', 7: 'denizati', 11: 'bacas', 13: 'resim2' };
  G.SAHNE.harita4 = { name: '', theme: 0, sd: 85, make: b => { b.b(34).g(4, 4); b.duraklar = []; b.ilk = ILK; YOL.forEach((h, i) => { if (i) b.b(BOL[i]); b.g(9, h); const x = b.X(4); b.duraklar.push(x); b.cps.push({ x: x + 70, y: b.Y(0) }); if (SUS[i]) b.d(6, SUS[i]); }); b.g(6, 4); return b; } };
})(globalThis.GB = globalThis.GB || {});
