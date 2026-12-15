// node araclar/logo-izle-test.js
const L = require('../kaynak/app/logo-izle.js'); let hata = 0; const ok = (k, m) => { if (!k) { hata++; console.log('HATA:', m); } };
const ANA = f => (f ? f + ' - ' : '') + '|| Esbi || Logo Asistan    DB: TIGERDB      Şirket: 225';
const DY = 'İrsaliye / Fatura Tipi';
// başlık çözümleme
let g = L.cozumle([ANA('SIPARIS-ES30760 -TAMER KONYA')]); ok(g.fis && g.fis.cari === 'ES30760' && g.fis.ad === 'TAMER KONYA' && !g.diyalog, 'cozumle ' + JSON.stringify(g));
g = L.cozumle([ANA('SIPARIS-EST23182 -Serkan Çetin'), DY]); ok(g.diyalog && g.fis.cari === 'EST23182', 'diyalog');
g = L.cozumle([ANA('')]); ok(!g.fis, 'fiş yok');
// akış: diyalog → seçim → fiş değişir = faturalandı
const akis = adimlar => { const d = {}; let z = 0, son = null; for (const [ms, l] of adimlar) { z += ms; const r = L.adimEski(d, L.cozumle(l), z); if (r) son = r; } return son; };
let r = akis([[0, [ANA('SIPARIS-ES30760 -TAMER KONYA')]], [1000, [ANA('SIPARIS-ES30760 -TAMER KONYA'), DY]], [2000, [ANA('SIPARIS-ES30760 -TAMER KONYA')]], [1000, [ANA('SIPARIS-ES30759 -Özgür Enes Elibol')]]]);
ok(r && r.cari === 'ES30760', 'faturalandı ' + JSON.stringify(r));
r = akis([[0, [ANA('SIPARIS-ES30760 -TAMER KONYA'), DY]], [1000, [ANA('')]]]); ok(r && r.cari === 'ES30760', 'fiş kapandı');
// vazgeç: aynı fiş açık kalır, 25 sn sonra başka sekmeye geçse de sayılmaz
r = akis([[0, [ANA('SIPARIS-ES30760 -TAMER KONYA'), DY]], [1000, [ANA('SIPARIS-ES30760 -TAMER KONYA')]], [21000, [ANA('SIPARIS-ES30760 -TAMER KONYA')]], [5000, [ANA('')]]]);
ok(!r, 'vazgeç sayılmamalı ' + JSON.stringify(r));
// diyalogsuz sekme değişimi sayılmaz
r = akis([[0, [ANA('SIPARIS-ES30760 -TAMER KONYA')]], [1000, [ANA('SIPARIS-EST1 -X')]]]); ok(!r, 'diyalogsuz');
// sipariş bulma
const z = 1e12; const S = {
  '23182': { no: '23182', musteri: 'Serkan Çetin', ilk: z - 1e6 },
  '23183': { no: '23183', musteri: 'Tamer Konya', ilk: z - 1e6, logoKopya: z - 60000 },
  '23184': { no: '23184', musteri: 'Özgür Enes Elibol', faturaAd: 'Özgür Enes Elibol', alici: 'Ramazan Elibol', ilk: z - 1e6 },
  '23100': { no: '23100', musteri: 'Ali Veli', ilk: z - 1e6 }, '23101': { no: '23101', musteri: 'Ali Veli', ilk: z - 1e6 } };
ok(L.siparisBul({ cari: 'EST23182', ad: 'Serkan Çetin' }, S, z).no === '23182', 'EST');
ok(L.siparisBul({ cari: 'ES30760', ad: 'TAMER KONYA' }, S, z).no === '23183', 'kopya+ad');
ok(L.siparisBul({ cari: 'ES30759', ad: 'ÖZGÜR ENES ELIBOL' }, S, z).no === '23184', 'ad (büyük harf, I)');
ok(L.siparisBul({ cari: 'ES1', ad: 'Ali Veli' }, S, z).no === null, 'iki aynı ad');
ok(L.siparisBul({ cari: 'ES2', ad: '' }, Object.assign({}, S, { '23183': Object.assign({}, S['23183'], { logoKopya: z - 1000 }) }), z).no === '23183', 'tek yeni kopya');
ok(L.siparisBul({ cari: 'ES3', ad: 'Bambaşka' }, S, z).no === null, 'tutmayan ad kopyaya bağlanmaz');
// GERÇEK akış: ana başlıkta fiş yok; diyalog → "Fatura Kayıt" = faturalandı; diyalog → kapandı (kayıt yok) = vazgeç
const ANA2 = '|| Esbi || Logo Asistan    DB: TIGERDB      Şirket: 225      Dönem: 01     v.1.0.0.369';
const akis2 = adimlar => { const d = {}; let z = 0; const son = []; for (const [ms, l] of adimlar) { z += ms; const r = L.adim(d, L.cozumle(l), z); if (r) son.push(r); } return son; };
let r2 = akis2([[0, ['Ürün Seç', ANA2]], [1000, ['İrsaliye / Fatura Tipi', ANA2]], [1000, ['Fatura Kayıt', ANA2]], [3000, ['Fatura Kayıt', ANA2]], [5000, [ANA2]]]);
ok(r2.length === 1, 'gerçek akış tek fatura ' + JSON.stringify(r2));
r2 = akis2([[0, ['İrsaliye / Fatura Tipi', ANA2]], [1000, [ANA2]], [40000, ['Fatura Kayıt', ANA2]]]); ok(r2.length === 0, 'vazgeç sonra ilgisiz Fatura Kayıt ' + JSON.stringify(r2));
r2 = akis2([[0, ['İrsaliye / Fatura Tipi', ANA2]], [1000, [ANA2]], [3000, ['İrsaliye / Fatura Tipi', ANA2]], [1000, ['Fatura Kayıt', ANA2]]]); ok(r2.length === 1, 'vazgeç + tekrar → fatura');
r2 = akis2([[0, ['Fatura Kayıt', ANA2]]]); ok(r2.length === 0, 'diyalogsuz Fatura Kayıt (elle açılan) sayılmaz');
ok(JSON.stringify(L.sekmeCoz('SIPARIS-ES30760 -TAMER KONYA')) === '{"cari":"ES30760","ad":"TAMER KONYA"}', 'sekmeCoz');
console.log(hata ? hata + ' HATA' : 'logo-izle: hepsi geçti'); process.exit(hata ? 1 : 0);
