'use strict';
// Kargo eşleştirme: kargo firmasının gönderi listesini (alıcı adı + tarih + şehir) programdaki siparişlerle eşleştirir.
// Saf fonksiyonlar; main.js kullanır, testler doğrudan çağırır.

const TR = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
const norm = t => String(t || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, c => TR[c]).replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
const kelimeler = t => norm(t).split(' ').filter(k => k.length >= 2);
const pad = n => String(n).padStart(2, '0');
const isoGun = z => { const d = new Date(z); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const isoDate = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d, 12); };
// Pazar çalışılmıyor
function isGunuEkle(iso, n) { const d = isoDate(iso); let k = Math.abs(n); const y = n < 0 ? -1 : 1; while (k > 0) { d.setDate(d.getDate() + y); if (d.getDay() !== 0) k--; } return isoGun(d); }
function isGunuFark(a, b) { // b - a, iş günü olarak
  if (a === b) return 0;
  const y = a < b ? 1 : -1; let n = 0, g = a;
  while (g !== b && Math.abs(n) < 60) { g = isGunuEkle(g, y); n += y; }
  return n;
}
// "04/12/2026", "4.12.2026", "7/12/2026" → 2026-12-04 (gün/ay/yıl)
function tarihIso(t) { const m = /(\d{1,2})[./-](\d{1,2})[./-](\d{4})/.exec(String(t || '')); return m ? m[3] + '-' + pad(+m[2]) + '-' + pad(+m[1]) : ''; }

// iki ad arasındaki benzerlik: 3 = aynı kişi, 2 = büyük olasılık, 1 = yalnızca soyad, 0 = farklı
function adPuan(a, b) {
  const A = kelimeler(a), B = kelimeler(b);
  if (!A.length || !B.length) return 0;
  const ortak = A.filter(k => B.includes(k)).length;
  if (!ortak) return 0;
  const kisa = A.length <= B.length ? A : B, uzun = kisa === A ? B : A;
  const soyad = A[A.length - 1] === B[B.length - 1];
  if (kisa.length >= 2 && kisa.every(k => uzun.includes(k))) return 3; // "Can Akkaya" ⊂ "Abdullah Can Akkaya"
  if (soyad && ortak >= 2) return 3;
  if (ortak >= 2) return 2;
  if (soyad) return 1;
  return 0;
}

// siparişin kargoya verilmesi beklenen gün: kargo çıktısının alındığı gün; 15:00'ten sonra hazırlandıysa sonraki iş günü
function gonderiGunu(s) {
  const c = (s.cikti || []);
  const k = c.find(x => /kargo/i.test(x.b || '')) || c[0];
  const z = k ? k.z : (s.fatura && s.fatura.z) || 0;
  if (!z) return null;
  const d = new Date(z);
  let gun = isoGun(z);
  if (d.getDay() === 0 || d.getHours() >= 15) gun = isGunuEkle(gun, 1);
  return { gun, cikti: isoGun(z) };
}

const KAPALI = /iptal|iade/i;
// eşleştirmeye girecek siparişler: çıktısı alınmış ya da faturası kesilmiş, iptal değil, son 20 gün
function adaylar(S, simdi) {
  const sinir = simdi - 20 * 86400000;
  return Object.values(S).filter(s => s && s.no && !s.iptal && !KAPALI.test(s.durum || '') && ((s.cikti || []).length || s.fatura) && (s.son || s.ilk || 0) > sinir);
}

function puanla(s, g) {
  const gg = gonderiGunu(s); if (!gg || !g.tarih) return null;
  const ad = Math.max(adPuan(s.alici, g.alici), adPuan(s.musteri, g.alici));
  if (ad < 2) return null;
  if (g.tarih < gg.cikti) return null; // çıktıdan önce gönderilmiş olamaz
  const fark = isGunuFark(gg.gun, g.tarih);
  if (fark < -1 || fark > 3) return null;
  let p = ad * 2 + (fark === 0 ? 2 : Math.abs(fark) === 1 ? 1 : 0);
  if (s.il && g.sehir) p += norm(s.il) === norm(g.sehir) ? 1 : -4;
  return { p, ad, fark };
}

// S: siparişler, G: gönderiler {takip: {...}}; mevcut onaylı eşleşmelere dokunulmaz
function esle(S, G, simdi) {
  const ad = adaylar(S, simdi), gonderiler = Object.values(G);
  const kullanilan = new Set(ad.filter(s => s.kargo && s.kargo.onay).map(s => s.kargo.takip));
  const ciftler = [];
  for (const s of ad) {
    if (s.kargo && s.kargo.onay) continue;
    const red = new Set((s.kargoRed || []));
    for (const g of gonderiler) {
      if (kullanilan.has(g.takip) || red.has(g.takip)) continue;
      const r = puanla(s, g); if (r) ciftler.push({ s, g, ...r });
    }
  }
  ciftler.sort((a, b) => b.p - a.p);
  const sonuc = {}, alinan = new Set(), atanan = new Set();
  for (const c of ciftler) {
    if (alinan.has(c.g.takip) || atanan.has(c.s.no)) continue;
    // aynı sipariş için eşit puanlı başka gönderi ya da aynı gönderi için eşit puanlı başka sipariş varsa emin değiliz
    const rakip = ciftler.some(d => d !== c && d.p === c.p && ((d.s === c.s && !alinan.has(d.g.takip)) || (d.g === c.g && !atanan.has(d.s.no))));
    const emin = c.ad >= 3 && c.fark >= 0 && c.fark <= 1 && !rakip && c.p >= 7;
    sonuc[c.s.no] = { takip: c.g.takip, emin, puan: c.p };
    alinan.add(c.g.takip); atanan.add(c.s.no);
  }
  return sonuc;
}

// Eşleşme yoksa: kargo kaydı gecikmiş mi? Firma gönderiyi ertesi gün (bazen ertesi öğlene kadar) giriyor,
// bu yüzden beklenen günden sonraki iş günü 15:00'e kadar bekle. Okunan tarih aralığı o günü kapsamalı.
function eksikMi(s, okuma, simdi) {
  const gg = gonderiGunu(s); if (!gg || !okuma) return false;
  if (gg.gun < okuma.bas || gg.gun > okuma.bit) return false;
  const sinir = isoDate(isGunuEkle(gg.gun, 1)); sinir.setHours(15, 0, 0, 0);
  return simdi >= +sinir && okuma.z >= +sinir; // liste bu sınırdan sonra okunmuş olmalı
}

module.exports = { norm, adPuan, gonderiGunu, isGunuEkle, isGunuFark, tarihIso, esle, eksikMi, isoGun, adaylar };
