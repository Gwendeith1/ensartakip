// app/trendyol.js: fiyat hesabı, sipariş durumu, eşleştirme, uyarılar (uydurma veri)
const T = require('../kaynak/app/trendyol.js'), { oku } = require('../kaynak/app/stok-oku.js'), as = require('assert');
// 1170 TL site, %16,5, 1 desi: (1170 + 106,75 + 13,19) / 0,835 = 1544,8
let h = T.hesap(1170, 16.5, 1); as.equal(h.fiyat, 1545); as.equal(h.kargo, 106.75); as.ok(h.kalan >= 1170 && h.kalan < 1171);
// her fiyat aralığında: önerilen fiyat yeter, 1 TL eksiği (aynı aralıkta) yetmez
for (const barem of [1, 2]) for (const d of [1, 3, 10, 12, 40]) for (let s = 5; s < 900; s += 7) for (const k of [0, 8, 16.5, 25]) { const x = T.hesap(s, k, d, { barem }); as.ok(x && x.kalan >= s - 0.011, [s, k, d, barem, JSON.stringify(x)].join()); for (let p = 1; p < x.fiyat; p++) { const y = T.kalan(p, k, d, { barem }); as.ok(y.kalan < s + 0.011, 'daha ucuzu yetiyor ' + [s, k, d, p, x.fiyat]); } }
as.equal(T.kargo(199, 1, { barem: 1 }), 58); as.equal(T.kargo(199, 11, { barem: 1 }), 207.71); as.equal(T.hesap(100, 10, 80), null); as.equal(T.hesap(NaN, 10, 1), null);
as.equal(T.sayi('1.199,00 ₺'), 1199); as.equal(T.sayi('1.199 ₺'), 1199); as.equal(T.sayi('699'), 699); as.equal(T.sayi('16.50'), 16.5);
// eşleştirme
as.deepEqual(T.anahtarlar({ barkod: 'TYB9X', stokKodu: 'merchantSku', model: 'sarj-edilebilir-acil-durum', ad: 'Vıp Tec Vt-891217 Fener' }), ['Vt891217']);
as.equal(T.ayniMi({ barkod: '8690000000017', ad: 'X VT891217' }, { gtin: '8690000000024', kod: 'VT891217' }), ''); // barkod çelişirse kod tutsa da hayır
as.equal(T.ayniMi({ barkod: 'TYB', stokKodu: '891217' }, { gtin: '869', kod: 'VT891217' }), 'kod'); as.equal(T.ayniMi({ barkod: '8690000000017' }, { gtin: '8690000000017', kod: '' }), 'barkod'); as.equal(T.ayniMi({ barkod: 'TYB', ad: 'Fener 1600' }, { gtin: '', kod: 'VT891600' }), '');
as.deepEqual(T.linkler('<a href="/urun/a"><a href="https://www.ensarshop.com/urun/a?x=1"><a href=\'/urun/b\'>'), ['https://www.ensarshop.com/urun/a', 'https://www.ensarshop.com/urun/b']);
const html = `<meta itemprop="gtin13" content="8690000000017"/><meta itemprop='productID' content='isbn:VT891218'/><h1>Örnek</h1><span class="product-price-old">1.300,00 TL</span><div class="product-price-new">\n 1.170,00 TL</div><input id="qty-input" data-stockamount='69'>`;
as.deepEqual(T.siteOku(html, oku), { ad: 'Örnek', fiyat: 1170, stok: 69, gtin: '8690000000017', kod: 'VT891218' }); as.equal(T.siteOku('<h1>Bakım</h1>', oku).fiyat, null);
// sipariş: durum geri gitmez, tamamı okunan sekmede görünmeyen paket düşer
const S = T.bos(), z = new Date(2026, 11, 28, 9, 30).getTime(), p = (n, e) => Object.assign({ paket: '44000000' + n, no: '#11000' + n, alici: 'Deneme Kişi', tarih: '26.12.2026 20:29', tutar: '₺1.199,00', kargo: 'Aras Kargo', kargoNo: '726000' + n, fatura: false, kalem: [{ ad: 'Fener', adet: 1, stok: 'X1', barkod: 'B1', fiyat: '₺1.199,00' }] }, e);
T.sipIsle(S, { sekme: 'isleme', tam: true, l: [p(1, { gec: 3 }), p(2, { kalanDk: 872 }), p(3, { kalanDk: 3000 })] }, z);
let o = T.ozet(S, z); as.deepEqual(o.say, { acik: 3, gecikti: 1, bugun: 1, fatura: 3, etiketsiz: 3, fiyat: 0, bitti: 0 }); as.equal(o.sip.find(s => s.paket === '440000001').sonGec, 3);
T.sipIsle(S, { sekme: 'tasima', tam: true, l: [p(1, { fatura: true, desi: 2 })] }, z + 1000); T.sipIsle(S, { sekme: 'isleme', tam: false, l: [p(1, { gec: 3 })] }, z + 2000); as.equal(S.sip['440000001'].durum, 'tasima'); as.equal(S.desi.B1, 2);
T.sipIsle(S, { sekme: 'isleme', tam: true, l: [p(3, { kalanDk: 2900 })] }, z + 3000); o = T.ozet(S, z); as.equal(o.say.acik, 1); as.ok(S.sip['440000002'].kayip);
T.sipIsle(S, { sekme: 'isleme', tam: true, l: [p(2, { kalanDk: 800 }), p(3, { kalanDk: 2900 })] }, z + 4000); as.ok(!S.sip['440000002'].kayip);
as.equal(T.hatirlat(S, z), null); const b = T.hatirlat(S, new Date(2026, 11, 28, 14, 5).getTime()); as.ok(/bugün gitmeli/.test(b.baslik) && /bugün 09:30/.test(b.metin)); as.equal(T.hatirlat(S, new Date(2026, 11, 28, 14, 6).getTime()), null);
// ürün uyarıları
T.urunIsle(S, [{ barkod: 'B1', ad: 'Fener VT891218', fiyat: '1.199 ₺', stok: '48', kom: '%16.50', buybox: '1.299,00 ₺' }, { barkod: '', fiyat: '5' }, { barkod: 'B9', fiyat: '0 ₺' }], z); const u = S.urun.B1; as.equal(Object.keys(S.urun).length, 1); as.equal(u.kom, 16.5); as.equal(u.desi, 2);
T.siteIsle(u, { fiyat: 1170, stok: 69 }, z); as.equal(T.bildirimler(S).length, 0); as.ok(!u.degisti);
T.siteIsle(u, { fiyat: 1250, stok: 0 }, z); as.equal(T.bildirimler(S).length, 2); as.equal(T.bildirimler(S).length, 0); T.siteIsle(u, { hata: 'siteye ulaşılamadı' }, z); as.ok(u.degisti && u.bitti && u.site.fiyat === 1250);
T.siteIsle(u, { fiyat: null, stok: null }, z); as.ok(u.site.fiyat === 1250 && u.bitti && u.site.hata);
T.komut(S, 'guncelledim', { barkod: 'B1' }, z); as.ok(!u.degisti); T.siteIsle(u, { fiyat: 1300, stok: 5 }, z); as.ok(u.degisti && !u.bitti); as.ok(T.ozet(S, z).urun[0].stokFazla);
T.urunIsle(S, [{ barkod: 'B1', ad: 'Fener', fiyat: '1.700 ₺', stok: '5', kom: '%16.50' }], z); as.ok(!u.degisti, 'Trendyol fiyatı değişince uyarı kalkar');
console.log('trendyol: hepsi geçti');
