// Kuruş farkı: kargo birim fiyatından kapatma (uydurma veri)
const L = require('../kaynak/app/logo-izle.js'), A = require('assert');
const sut = ['STOK KODU', 'STOK CİNSİ', 'MİKTAR', 'BİRİM FİYAT', 'BİRİM', 'TUTAR', 'İSK.%', 'İSK2.%', 'İSK3.%', 'KDV', 'KDV DURUMU', 'TOPLAM TUTAR'];
const s = { no: '99001', musteri: 'Ali Deneme', tutar: '505,00 TL', kargoUcret: '155,00', kalemler: [{ ad: 'ÖRNEK UÇ', adet: 1, stok: 'X1', tutar: '291,67 TL' }] };
const v = (u, k, kb = '129,16667', ub = '291,66667') => ({ sutun: sut, satir: [`X1;ÖRNEK UÇ;1;${ub};ADET;291,6700;0,00;0,00;0,00;20;HARIC;${u}`, `NA;KARGO GÖNDERİM BEDELİ;1;${kb};ADET;129,1700;0,00;0,00;0,00;20;HARIC;${k}`] });
const form = (top, no = '99001', gorundu = true) => ({ no, belge: '1-' + no, alan: { iskontolu: { ad: 'İskontolu Toplam', dg: top, gorundu } } });
let h = L.fisHesap(v('350,0000', '154,9900'), s);
A.equal(h.fark, -0.01); A.equal(h.tamam, false); A.equal(h.kurus.yon, 'artır'); A.equal(h.kurus.birim, 129.175); A.equal(h.oneriler.length, 1); A.match(h.oneriler[0].metin, /129,17500/);
h = L.fisHesap(v('350,0100', '155,0000'), s); A.equal(h.fark, 0.01); A.equal(h.kurus.yon, 'düşür'); A.equal(h.kurus.birim, 129.15834);
h = L.fisHesap(v('350,0100', '154,9900', '129,15834'), s); A.equal(h.tamam, true); A.equal(h.kurus, null); A.ok(h.satirlar[1].kurusOk); // kargodan düşülmüş: kırmızı yok
h = L.fisHesap(v('355,0000', '155,0000'), s); A.equal(h.fark, 5); A.equal(h.kurus, null); A.ok(h.oneriler.some(o => o.genel)); // gerçek fark gizlenmez
h = L.fisHesap(v('360,0100', '145,0000'), s); A.equal(h.fark, 0.01); A.equal(h.kurus, null); A.equal(h.satirlar[1].kurusOk, false); // iki satır birbirini götürüyor: kuruş sayılmaz
h = L.fisHesap({ sutun: sut, satir: [v('504,9900', '0').satir[0]] }, s); A.equal(h.kurus, null); // kargo satırı yok
// Logo'nun kendi toplamı esas: satırlar 504,99 ama fiş 505,00
h = L.fisHesap(v('350,0000', '154,9900'), s); L.fisKontrol(form('505.00'), v('350,0000', '154,9900'), h, s); A.equal(h.tamam, true); A.equal(h.logoToplam, 505); A.equal(h.kurus, null); A.ok(h.satirlar[1].kurusOk);
h = L.fisHesap(v('350,0000', '155,0000'), s); L.fisKontrol(form('505.01'), v('350,0000', '155,0000'), h, s); A.equal(h.fark, 0.01); A.equal(h.kurus.yon, 'düşür');
for (const f of [form('505.00', '99002'), form('505.00', '99001', false), form('605.00')]) { h = L.fisHesap(v('350,0000', '154,9900'), s); L.fisKontrol(f, v('350,0000', '154,9900'), h, s); A.equal(h.fark, -0.01); } // başka fiş / eski değer / alakasız toplam kullanılmaz
{ const f = form('504.99'); f.alan.bakiye = { ad: 'Bakiye', dg: '505,00', gorundu: true }; h = L.fisHesap(v('350,0000', '154,9900'), s); const g = Object.fromEntries(L.fisKontrol(f, v('350,0000', '154,9900'), h, s).satir.map(x => [x.k, x])); A.equal(g.iskontolu.ok, null); A.match(g.iskontolu.not, /kuruş farkı/); A.equal(g.bakiye.ok, null); }
{ h = L.fisHesap(v('355,0000', '155,0000'), s); A.equal(L.fisKontrol(form('510.00'), v('355,0000', '155,0000'), h, s).satir.find(x => x.k === 'iskontolu').ok, false); }
console.log('logo-kurus: hepsi geçti');
