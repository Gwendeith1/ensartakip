'use strict';
// Kargo eşleştirme: kargo firmasının gönderi listesini (alıcı adı + tarih + şehir) programdaki siparişlerle eşleştirir.
// Saf fonksiyonlar; main.js kullanır, testler doğrudan çağırır.

const TR = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
const norm = t => String(t || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, c => TR[c]).replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
// şirket adlarındaki genel kelimeler eşleşme kanıtı sayılmaz
const GENEL = new Set('ve san sanayi tic ticaret ltd sti sirketi sirket as anonim limited ins insaat muh muhendislik teknoloji elektrik elektronik hirdavat makina makine otomotiv gida pazarlama paz dis ithalat ihracat tekstil enerji yapi malzeme malzemeleri ticaretlimited sanayii ltdsti co ve mahallesi mahalle mah sokak sokagi sk cadde caddesi cad bulvari bulvar blok kat daire no sitesi site apt apartmani turkiye merkez koy'.split(' '));
const kelimeler = t => norm(t).split(' ').filter(k => k.length >= 2 && !GENEL.has(k));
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

// IdeaSoft sipariş tarihi: "07 Ara 04:30" (liste) ya da "07/12/2026 04:30:02" (detay) → {gun, saat}
const AY = { oca: 1, sub: 2, mar: 3, nis: 4, may: 5, haz: 6, tem: 7, agu: 8, eyl: 9, eki: 10, kas: 11, ara: 12 };
function siparisTarihi(t, simdi) {
  t = String(t || '');
  let m = /(\d{1,2})[./](\d{1,2})[./](\d{4})\D+(\d{1,2}):(\d{2})/.exec(t);
  if (m) return { gun: m[3] + '-' + pad(+m[2]) + '-' + pad(+m[1]), saat: +m[4] };
  m = /(\d{1,2})\s+([a-zçğıöşü]{3})\D*(\d{1,2})?:?(\d{2})?/i.exec(t.toLocaleLowerCase('tr'));
  if (m) { const ay = AY[norm(m[2])]; if (!ay) return null; const b = new Date(simdi || Date.now()); let y = b.getFullYear(); if (ay > b.getMonth() + 2) y--; return { gun: y + '-' + pad(ay) + '-' + pad(+m[1]), saat: m[3] ? +m[3] : 0 }; }
  return null;
}

// kargo kesim saati: hafta içi 15:00, cumartesi 12:00 (kurye öğlen gelir), pazar kapalı → sonrası ertesi iş günü
const kesimSonrasi = (gunIso, saat) => { const g = isoDate(gunIso).getDay(); return g === 0 || (g === 6 && saat >= 12) || saat >= 15; };

// siparişin kargoya verilmesi beklenen gün: kargo çıktısının alındığı gün; 15:00'ten sonra hazırlandıysa sonraki iş günü
function gonderiGunu(s) {
  const c = (s.cikti || []);
  const k = c.find(x => /kargo/i.test(x.b || '')) || c[0];
  const z = k ? k.z : (s.fatura && s.fatura.z) || 0;
  if (!z) {
    // çıktısı bizde yok (uzantıdan önce hazırlanmış ya da listede zaten kapalı görülmüş): sipariş tarihinden say
    const st = siparisTarihi(s.tarih); if (!st) return null;
    let gun = st.gun; if (kesimSonrasi(gun, st.saat)) gun = isGunuEkle(gun, 1);
    return { gun, cikti: st.gun, tahmini: true };
  }
  const d = new Date(z);
  let gun = isoGun(z);
  if (kesimSonrasi(gun, d.getHours())) gun = isGunuEkle(gun, 1);
  return { gun, cikti: isoGun(z) };
}

const KAPALI = /[iİ]ptal|[iİ]ade/i;
// eşleştirmeye girecek siparişler: çıktısı alınmış ya da faturası kesilmiş, iptal değil, son 20 gün
function adaylar(S, simdi) {
  const sinir = simdi - 20 * 86400000;
  // çıktısı bizde olmayanlar da (takip öncesi yazdırılmış) sipariş tarihiyle girer; ödeme bekleyenler girmez
  return Object.values(S).filter(s => s && s.no && !s.iptal && s.etiket !== 'iptal' && !KAPALI.test(s.durum || '') && !/onay bekliyor/i.test(s.durum || '') && ((s.cikti || []).length || s.fatura || s.tarih) && (s.son || s.ilk || 0) > sinir);
}

function puanla(s, g) {
  const gg = gonderiGunu(s); if (!gg || !g.tarih) return null;
  // kargo etiketinde teslimat adı yazar: biliniyorsa yalnızca ona bak (üye adı başka bir teslimat adresine giden siparişle karışmasın)
  const ad = s.alici ? adPuan(s.alici, g.alici) : adPuan(s.musteri, g.alici);
  if (ad < 2) return null;
  if (g.tarih < gg.cikti) return null; // çıktıdan önce gönderilmiş olamaz
  const fark = isGunuFark(gg.gun, g.tarih);
  if (fark < -1 || fark > (gg.tahmini ? 5 : 3)) return null;
  // çıktı saati biliniyorsa gün tutması güçlü kanıt; yalnızca sipariş tarihi biliniyorsa zayıf
  let p = ad * 2 + (gg.tahmini ? (fark >= 0 && fark <= 2 ? 1 : 0) : fark === 0 ? 2 : Math.abs(fark) === 1 ? 1 : 0);
  if (gg.tahmini) p += 1; // ölçek aynı kalsın (tam ad + gün tutarsa 7)
  if (s.il && g.sehir) p += norm(s.il) === norm(g.sehir) ? 1 : -4;
  return { p, ad, fark };
}

// S: siparişler, G: gönderiler {takip: {...}}; mevcut onaylı eşleşmelere dokunulmaz
function esle(S, G, simdi) {
  const ad = adaylar(S, simdi), gonderiler = Object.values(G);
  const kesin = s => s.takipGirili && G[s.takipGirili];
  const kullanilan = new Set(ad.filter(s => s.kargo && s.kargo.onay).map(s => s.kargo.takip).concat(ad.filter(kesin).map(s => s.takipGirili)));
  const ciftler = [];
  for (const s of ad) {
    if ((s.kargo && s.kargo.onay) || kesin(s)) continue;
    if (s.takipGirili && /dhl/i.test(s.firmaGirili || '')) continue; // DHL ile gitmiş: Aras gönderisi önerme
    const red = new Set((s.kargoRed || []));
    for (const g of gonderiler) {
      if (kullanilan.has(g.takip) || red.has(g.takip)) continue;
      const r = puanla(s, g); if (r) ciftler.push({ s, g, ...r, tahmini: !!(gonderiGunu(s) || {}).tahmini });
    }
  }
  ciftler.sort((a, b) => b.p - a.p);
  const sonuc = {}, alinan = new Set(), atanan = new Set();
  for (const c of ciftler) {
    if (alinan.has(c.g.takip) || atanan.has(c.s.no)) continue;
    // aynı sipariş için eşit puanlı başka gönderi ya da aynı gönderi için eşit puanlı başka sipariş varsa emin değiliz
    const rakip = ciftler.some(d => d !== c && d.p === c.p && ((d.s === c.s && !alinan.has(d.g.takip)) || (d.g === c.g && !atanan.has(d.s.no))));
    const emin = c.ad >= 3 && c.fark >= 0 && c.fark <= (c.tahmini ? 2 : 1) && !rakip && c.p >= 7;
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

// kargo panelinde sorun: DHL "Son Durum" ya da Aras "İade" sütunu
function kargoSorun(g) {
  if (!g || g.teslimTarih) return '';
  const d = norm(g.durum || '');
  if (/teslim edilemedi/.test(d)) return 'Teslim edilemedi';
  if (/geri geliyor|iade/.test(d)) return 'Geri geliyor';
  if (/destek gerekiyor/.test(d)) return 'Destek gerekiyor';
  if (/gonderi iptal|iptal/.test(d)) return 'Gönderi iptal';
  if (/^evet$/.test(norm(g.iade || ''))) return 'İade (geri dönüyor)';
  return '';
}

module.exports = { norm, adPuan, gonderiGunu, isGunuEkle, isGunuFark, tarihIso, esle, eksikMi, isoGun, adaylar, siparisTarihi, kelimeler, kargoSorun };
