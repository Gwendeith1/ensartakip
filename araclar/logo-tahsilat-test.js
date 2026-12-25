// Ziraat tahsilatı okuma / kontrol (uydurma veri, gerçek ekran yerleşimi)
const L = require('../kaynak/app/logo-izle.js'), A = require('assert');
const et = (ad, x, y, w = 60, h = 18) => [41, ad, '', x, y, w, h], ku = (dg, x, y, w = 150, h = 26, r = 42) => [[r, '', dg, x, y, w, h], [42, '', dg, x + 3, y + 4, w - 8, h - 8]];
const form = (tarih, kod = 'EST99001', ad = 'ALİ DENEME') => ({ ms: 5, ogeler: [et('Tarih', 1244, 240, 37), ...ku(tarih, 1322, 237, 138), et('Seri No', 1244, 265, 52), et('00049267', 1380, 270, 80), et('Satış Elemanı', 1208, 300, 100), ...ku('', 1315, 296, 145), et(kod, 440, 262, 78), et(ad, 440, 287, 108)] });
const kart = (tutar, banka, taksit, aciklama, kod = 'EST99001') => ({ ms: 5, ogeler: [et('Satış Elemanı', 659, 187, 100), ...ku('PERSONEL', 767, 181, 145), et('Özel Kod', 274, 206, 60), ...ku('', 349, 200, 145), et('Cari Kodu', 275, 245, 64), ...ku(kod, 350, 239, 562, 31), et('Kredi Kartı Tutarı', 455, 296, 182, 24), ...ku(tutar, 650, 288, 261, 43), et('Banka Adı', 275, 345, 107, 24), ...ku(banka, 437, 339, 474, 38), et('Taksit Sayısı', 465, 393, 134, 24), ...ku(taksit, 621, 386, 290, 38), et('Açıklama', 286, 445, 96, 24), ...ku(aciklama, 437, 437, 472, 30)] });
module.exports = { form, kart };
const B = 'ZİRAAT BANKASI POS HESABI-ENSARSHOP', s = { no: '99001', ref: 'ORDER-1', musteri: 'Ali Deneme', tarih: '24/12/2026 13:00:00', tutar: '675,00 TL', ilk: Date.now() };
const bak = (f, k, o = s) => { const a = L.tahsilatAlan({ form: f, kart: k }); return Object.fromEntries(L.tahsilatSatir(o, a.form, a.kart).map(x => [x.k, x.ok])); };
{ const a = L.tahsilatAlan({ form: form('25.12.2026'), kart: null }); A.deepEqual(a, { form: { tarih: '25.12.2026', kod: 'EST99001', ad: 'ALİ DENEME' }, kart: null }); }
A.deepEqual(bak(form('25.12.2026')), { tarih: false }); A.deepEqual(bak(form('')), { tarih: null }); A.deepEqual(bak(form('24.12.2026')), { tarih: true });
A.deepEqual(bak(form('24.12.2026'), kart('0,00', '', '', '')), { tarih: true, tutar: null, banka: null, taksit: null, aciklama: null });
for (const t of ['675', '675,00', '675.00']) A.deepEqual(bak(form('24.12.2026'), kart(t, B, 'TEK', 'ENSARSHOP')), { tarih: true, tutar: true, banka: true, taksit: true, aciklama: true }, t);
A.deepEqual(bak(form('24.12.2026'), kart('657', 'GARANTİ POS HESABI-ENSARSHOP', '3', 'ENSAR')), { tarih: true, tutar: false, banka: false, taksit: false, aciklama: false });
A.equal(bak(form('24.12.2026'), kart('1.505,50', B, 'TEK', 'ENSARSHOP'), { ...s, tutar: '1.505,50 TL' }).tutar, true); A.equal(bak(form('24.12.2026'), kart('1505,5', B, 'TEK', ''), { ...s, tutar: '1.505,50 TL' }).tutar, true);
A.equal(bak(form('24.12.2026'), kart('675', B, '3', ''), { ...s, odeme: 'Kredi Kartı 3 Taksit' }).taksit, true);
const S = { 99001: s, 99002: { ...s, no: '99002', musteri: 'Veli Örnek' } }, z = Date.now(), no = f => L.tahsilatNo(L.tahsilatAlan({ form: f }), S, z);
A.equal(no(form('', 'EST99002')), '99002'); A.equal(no(form('', 'ES30795', 'VELİ ÖRNEK')), '99002'); A.equal(no(form('', 'ES30795', 'BAŞKA KİŞİ')), '');
S[99003] = { ...s, no: '99003', musteri: 'Veli Örnek' }; A.equal(no(form('', 'ES30795', 'VELİ ÖRNEK')), ''); // iki aday: tahmin yok
A.equal(L.tahsilatKontrol({ ...s, ref: 'NT1' }), null);
if (require.main === module) console.log('logo-tahsilat: hepsi geçti');
