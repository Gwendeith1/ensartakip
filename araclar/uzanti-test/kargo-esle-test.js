const KE = require('../../kaynak/kargo-esle.js');
const z = (g, s) => new Date(g + 'T' + s + ':00').getTime();
const simdi = z('2026-12-07', '10:20');
const S = {
  1: { no: '1', musteri: 'Selçuk Kumlu', il: 'Denizli', cikti: [{ z: z('2026-12-05', '10:00'), b: 'Kargo Bilgisini (Ürün Özellikli) Yazdır' }], son: simdi },
  2: { no: '2', musteri: 'Hasan Omay', cikti: [{ z: z('2026-12-04', '11:00'), b: 'Kargo' }], durum: 'Kargoya Verildi', son: simdi },
  3: { no: '3', musteri: 'Mehmet Yılmaz', cikti: [{ z: z('2026-12-04', '09:00'), b: 'Kargo' }], durum: 'Hazırlanıyor', son: simdi },
  4: { no: '4', musteri: 'Can Akkaya', alici: 'Abdullah Can Akkaya', il: 'İstanbul', cikti: [{ z: z('2026-12-04', '16:10'), b: 'Kargo' }], son: simdi },
  5: { no: '5', musteri: 'Ali Ulaşan', il: 'Ankara', cikti: [{ z: z('2026-12-05', '09:00'), b: 'Kargo' }], son: simdi }, // şehir tutmuyor
  6: { no: '6', musteri: 'Yılmaz Badur', cikti: [{ z: z('2026-12-06', '12:00'), b: 'Kargo' }], son: simdi }, // pazar hazırlanmış -> pzt beklenir, aras 05/12 -> çıktıdan önce: ret
};
const G = {};
[['6093350041250', 'SELÇUK KUMLU', 'DENİZLİ', '05/12/2026'], ['6093233522893', 'HASAN OMAY', 'İSTANBUL', '04/12/2026', '05/12/2026'], ['6093000000001', 'ABDULLAH CAN AKKAYA', 'İSTANBUL', '05/12/2026'], ['6093354050731', 'ALİ ULAŞAN', 'MUĞLA', '05/12/2026'], ['6093355448353', 'YILMAZ BADUR', 'İSTANBUL', '05/12/2026']]
  .forEach(([takip, alici, sehir, t, tt]) => G[takip] = { takip, alici, sehir, tarih: KE.tarihIso(t), teslimTarih: tt ? KE.tarihIso(tt) : '' });
console.log(KE.esle(S, G, simdi));
const ok = { z: simdi, bas: '2026-12-04', bit: '2026-12-07' };
console.log('eksik', Object.values(S).filter(s => KE.eksikMi(s, ok, simdi)).map(s => s.no));
console.log(KE.adPuan('Can Akkaya', 'ABDULLAH CAN AKKAYA'), KE.adPuan('İbrahim Işık', 'IBRAHIM ISIK'), KE.adPuan('Ahmet Kaya', 'MEHMET KAYA'));
console.log(KE.isGunuEkle('2026-12-05', 1), KE.isGunuFark('2026-12-05', '2026-12-07'));
// soyadı genel kelimeyle çakışan kişi adı (san = sanayi) tam eşleşmeli; şirket adındaki genel kelime ise kanıt sayılmamalı
const assert = require('assert');
assert.strictEqual(KE.adPuan('Fahreddin Şan', 'FAHREDDİN ŞAN'), 3);
assert.ok(KE.adPuan('Ali San', 'VELİ SAN') < 2);
assert.ok(KE.adPuan('Kaya San Tic Ltd', 'DEMİR SAN TİC LTD') < 2);
console.log('ad testleri tamam');
// müşterinin seçtiği kargo firması (s.firmaSecili): tutan gönderi seçilir, öteki firmanın aynı adlı gönderisi rakip sayılmaz; tutmayan asla 'emin' değil
{
  const z2 = (g, s) => new Date(g + 'T' + s + ':00').getTime(), sm = z2('2026-12-10', '17:00');
  const S2 = { 1: { no: '1', musteri: 'Mehmet Yılmaz', cikti: [{ z: z2('2026-12-10', '10:00'), b: 'Kargo' }], son: sm, firmaSecili: 'dhl' },
    2: { no: '2', musteri: 'Ayşe Demir', cikti: [{ z: z2('2026-12-10', '10:00'), b: 'Kargo' }], son: sm, firmaSecili: 'aras' } };
  const G2 = { A1: { takip: 'A1', alici: 'MEHMET YILMAZ', tarih: '2026-12-10', firma: 'aras' }, D1: { takip: 'D1', alici: 'MEHMET YILMAZ', tarih: '2026-12-10', firma: 'dhl' }, D2: { takip: 'D2', alici: 'AYŞE DEMİR', tarih: '2026-12-10', firma: 'dhl' } };
  const r2 = KE.esle(S2, G2, sm);
  assert.strictEqual(r2[1].takip, 'D1'); assert.strictEqual(r2[1].emin, true);
  assert.strictEqual(r2[2].takip, 'D2'); assert.strictEqual(r2[2].emin, false);
  console.log('firma testleri tamam');
}
// 1.38.10: kargo fatura ünvanıyla çıkmış (teslimat adı farklı) → fatura adıyla eşleşir
{
  const sm = z('2026-12-16', '17:00');
  const S3 = { 23209: { no: '23209', hesap: 'Ali İzci', alici: 'Ali İzci', faturaAd: 'AGT KAFETERYA VE GIDA İŞLETMECİLİĞİ TİCARET LİMİTED ŞİRKETİ', il: 'İstanbul', fatura: { z: z('2026-12-16', '10:00'), d: 'logo' }, cikti: [{ z: z('2026-12-16', '10:00'), b: 'Logo' }], durum: 'Hazırlanıyor', son: sm } };
  const G3 = { '6096000000001': { takip: '6096000000001', alici: 'AGT KAFETERYA VE GIDA İŞLETMECİLİĞİ TİC LTD ŞTİ', sehir: 'İSTANBUL', tarih: KE.tarihIso('16/12/2026') } };
  const r3 = KE.esle(S3, G3, sm), e3 = (r3.eslesen || r3.eslesme || r3)['23209'] || (Array.isArray(r3) ? r3.find(x => x.no === '23209') : null);
  const sonuc = JSON.stringify(r3);
  if (!/6096000000001/.test(sonuc)) { console.log('HATA fatura adı eşleşmedi', sonuc); process.exit(1); }
  const S4 = JSON.parse(JSON.stringify(S3)); delete S4['23209'].faturaAd;
  if (/6096000000001/.test(JSON.stringify(KE.esle(S4, G3, sm)))) { console.log('HATA fatura adı olmadan da eşleşti (test geçersiz)'); process.exit(1); }
  console.log('fatura adı testi tamam');
}
// şirket ünvanı kısaltılmış/farklı iş adıyla (1.38.13): ilk ayırt edici kelime + önek
{
  const t = [
    ['AGT KAFETERYA VE GIDA İŞLETMECİLİĞİ TİCARET LİMİTED ŞİRKETİ', 'AGT KAFE RESTAURANT', 3],
    ['ARF GAYRİMENKUL YATIRIM A.Ş.', 'ARF GAYRİMENKUL', 3],
    ['ÖZ YAPI LTD ŞTİ', 'ÖZDEMİR AHMET', 0],
    ['Ali İzci', 'AGT KAFE RESTAURANT', 0],
    ['tahsin özden', 'TAHSİN ÖZCAN', 0],
  ];
  for (const [a, b, p] of t) if (KE.adPuan(a, b) !== p) { console.log('HATA şirket adı', a, b, KE.adPuan(a, b), '≠', p); process.exit(1); }
  console.log('şirket ünvanı testi tamam');
}
// 1.40.1: bitişik yazılan ad, kısa soyadda tek harf hatası
{
  const t = [['Mete Han Yıldırım', 'METEHAN YILDIRIM', 3], ['Ünal Dik', 'ÜNAL DİL', 2], ['Deniz Öztürk', 'DENİZ COŞKUN', 0], ['Ahmet Can', 'MEHMET CAN', 1]];
  for (const [a, b, p] of t) if (KE.adPuan(a, b) !== p) { console.log('HATA ad', a, b, KE.adPuan(a, b), '≠', p); process.exit(1); }
  console.log('bitişik ad / harf hatası testi tamam');
}
