// Hediye çeki / indirim ve ücretsiz kargo (uydurma sipariş, gerçek sayfa düzeni)
const L = require('../kaynak/app/logo-izle.js'), A = require('assert');
const sut = ['STOK KODU', 'STOK CİNSİ', 'MİKTAR', 'BİRİM FİYAT', 'İSK1.%', 'İSK2.%', 'KDV', 'TOPLAM TUTAR'];
const s = { no: '99001', ref: 'ORDER-1', tutar: '2.877,25 TL', kdvTutar: '479,54', kalemler: [{ ad: 'ÖRNEK BIÇAK', adet: 1, stok: 'X1', tutar: '2.820,83' }] };
const oku = { ...s, ek: { hesap: { ara: '2.820,83', kargo: false, indirim: [{ ad: 'Hediye Çeki İndirimi', tutar: '423,12' }] } } };
const v = (b, i, t) => ({ sutun: sut, satir: [`X1;ÖRNEK BIÇAK;1;${b};${i};0;20;${t}`] });
for (const x of [s, oku]) { const r = L.siteHesap(x); A.equal(r.kargo, 0); A.equal(r.indirim.yuzde, 15); A.equal(r.indirim.tutar, 423.12); }
A.equal(L.panelOzet(oku).indirim.ad, 'Hediye Çeki İndirimi'); A.equal(L.panelOzet(oku).indirim.birim[0].birim, 2397.71);
let h = L.fisHesap(v('2820,83333', '0,00', '3385,00'), oku); A.equal(h.indirimEksik, true); A.equal(h.satirlar[0].oneri[0].deger, '15'); A.match(h.satirlar[0].oneri[1].metin, /2\.397,7/);
h = L.fisHesap(v('2820,83333', '15,00', '2877,25'), oku); A.equal(h.tamam, true); A.equal(h.indirimEksik, false);
h = L.fisHesap(v('2397,70833', '0,00', '2877,25'), oku); A.equal(h.tamam, true);
h = L.fisHesap(v('2820,83333', '10,00', '3046,50'), oku); A.equal(h.tamam, false); A.equal(h.indirimEksik, false); // yanlış yüzde: kırmızı kalır
// Genel İskonto ile
h = L.fisHesap(v('2820,83333', '0,00', '3385,00'), oku); L.fisKontrol({ no: '99001', alan: { iskontolu: { ad: 'İskontolu Toplam', dg: '2.877.25', gorundu: true }, genelIskonto: { ad: 'Genel İskonto', dg: '507.75', gorundu: true } } }, v('2820,83333', '0,00', '3385,00'), h, oku); A.equal(h.tamam, true);
// sabit tutarlı çek: yüzde uydurma
{ const x = { no: '99002', tutar: '41.956,43 TL', kdvTutar: '6.992,74', kalemler: [{ ad: 'A', adet: 5, stok: 'A1', tutar: '35.052,50' }], ek: { hesap: { ara: '35.052,50', kargo: false, indirim: [{ ad: 'Hediye Çeki İndirimi', tutar: '88,81' }] } } }, r = L.siteHesap(x); A.equal(r.indirim.tutar, 88.81); A.equal(r.indirim.yuzde, null); A.equal(L.panelOzet(x).indirim.birim[0].birim, 6992.738); }
// indirim + ücretli kargo, iki satır
{ const x = { no: '99003', tutar: '1.235,00 TL', kdvTutar: '180,00', kargoUcret: '155,00', kalemler: [{ ad: 'A', adet: 2, stok: 'A1', tutar: '600,00' }, { ad: 'B', adet: 1, stok: 'B1', tutar: '400,00' }], ek: { hesap: { ara: '1.000,00', kargo: true, indirim: [{ ad: 'Hediye Çeki İndirimi', tutar: '100,00' }] } } }, r = L.siteHesap(x); A.equal(r.kargo, 155); A.equal(r.indirim.yuzde, 10); }
// indirimsiz: hiçbir şey değişmez; kargosuz okunmuş sipariş ücretsiz sayılır; kargosu bilinmeyen eski kayıt bilinmez kalır
{ const x = { no: '9', tutar: '675,00 TL', kdvTutar: '86,67', kargoUcret: '155,00', kalemler: [{ ad: 'A', adet: 2, tutar: '433,33' }] }; A.equal(L.siteHesap(x).indirim, null); A.equal(L.siteHesap({ ...x, kargoUcret: undefined }).kargo, null); }
A.equal(L.siteHesap({ no: '9', tutar: '9.199,00 TL', kdvTutar: '1.533,17', kalemler: [{ tutar: '7.470,01' }], ek: { hesap: { ara: '7.665,83', kargo: false, indirim: [] } } }).indirim, null);
A.deepEqual(L.siteHesap({ no: '9', tutar: '100 TL' }), { kargo: null, indirim: null });
console.log('logo-indirim: hepsi geçti');
