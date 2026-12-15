// Logo Asistan'da sipariş fişinin faturaya çevrilmesini pencere başlıklarından anlar (saf fonksiyonlar, test: araclar/logo-izle-test.js).
// GERÇEK MAKİNEDE (15.12 log): ana pencere başlığı yalnızca "|| Esbi || Logo Asistan ..." (açık fiş başlıkta YOK);
// faturaya çevirirken ayrı pencere "İrsaliye / Fatura Tipi", Toptan/Perakende seçilince ~1 sn sonra "Fatura Kayıt" penceresi açılıyor
// (Vazgeç'te açılmaz). Hangi fiş: diyalog açılınca betik Logo'daki SEÇİLİ sekmenin adını UI Automation ile okur ("SIPARIS-<cari> -<ünvan>").
// Eski varsayım (15.12.2026 sabah): sipariş fişi sekmesi açıkken ana pencere başlığı "SIPARIS-<cari> -<ünvan> ... || Logo Asistan",
// faturaya çevirirken "İrsaliye / Fatura Tipi" penceresi açılır ("Oluşturulacak fatura tipini seçiniz": Toptan / Perakende / Vazgeç).
// Vazgeç'te aynı fiş açık kalır; seçim yapılınca fiş kapanır, sıradakine geçilir. Kural: diyalog kapandıktan sonra
// SURE ms içinde aktif fiş değişirse (ya da kapanırsa) o fiş faturalanmış sayılır. Aynı fiş SURE boyunca açık kalırsa vazgeçilmiştir.
'use strict';
const SURE = 20000;
const norm = t => String(t || '').toLocaleUpperCase('tr-TR').replace(/[İI]/g, 'I').replace(/Ş/g, 'S').replace(/Ğ/g, 'G').replace(/Ü/g, 'U').replace(/Ö/g, 'O').replace(/Ç/g, 'C').replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

// başlık listesinden: ana pencere (Logo Asistan), aktif sipariş fişi {cari, ad}, fatura tipi diyaloğu açık mı
function cozumle(basliklar) {
  const l = (basliklar || []).map(String);
  const ana = l.find(t => /logo asistan/i.test(t)) || '';
  const m = /\bS[İI]PAR[İI][SŞ]\s*-\s*([A-Za-z0-9]+)\s*-\s*(.*?)\s*(?:-\s*)?\|\|/i.exec(ana);
  const fis = m ? { cari: m[1].toUpperCase(), ad: m[2].replace(/\s+-\s*$/, '').trim() } : null;
  const diyalog = l.some(t => /fatura\s*tipi/i.test(t) && !/logo asistan/i.test(t));
  const kayit = l.some(t => /^\s*fatura\s*kay[ıi]t/i.test(t));
  return { ana: !!ana, fis, diyalog, kayit };
}
const ayniFis = (a, b) => !!(a && b && a.cari === b.cari);

// durum makinesi: d = önceki durum (nesne, yerinde değişir), g = cozumle() çıktısı, z = şimdi (ms). Faturalanan fişi döndürür ya da null.
// sekme adı "SIPARIS-ES30760 -TAMER KONYA" → {cari, ad}
function sekmeCoz(ad) { const m = /S[İI]PAR[İI][SŞ]\s*-\s*([A-Za-z0-9]+)\s*-\s*(.*)$/i.exec(String(ad || '')); return m ? { cari: m[1].toUpperCase(), ad: m[2].trim() } : null; }
function adim(d, g, z) {
  // asıl kural: fatura tipi diyaloğundan sonra (60 sn içinde) "Fatura Kayıt" penceresi açıldı → faturaya çevrildi
  if (g.diyalog) { if (!d.aday || d.kapandi) d.aday = { cari: g.fis ? g.fis.cari : '', ad: g.fis ? g.fis.ad : '', gordu: z }; d.kapandi = 0; d.kayitGordu = false; return null; }
  if (d.aday && d.kapandi && z - d.kapandi > 30000) { d.aday = null; d.kapandi = 0; } // diyalog kapandı, Fatura Kayıt gelmedi: vazgeçti
  if (d.aday && g.kayit && !d.kayitGordu && z - d.aday.gordu < 60000) { d.kayitGordu = true; const f = d.aday; d.aday = null; d.kapandi = 0; return f; }
  if (d.aday && !d.kapandi) d.kapandi = z;
  if (!g.kayit) d.kayitGordu = false;
  return null;
}
function adimEski(d, g, z) {
  if (g.diyalog && g.fis) { d.aday = { cari: g.fis.cari, ad: g.fis.ad, gordu: z }; d.kapandi = 0; return null; }
  if (g.diyalog) return null; // diyalog açık ama fiş başlığı okunamadı: öncekini koru
  if (d.aday && !d.kapandi) d.kapandi = z;
  if (!d.aday) return null;
  if (ayniFis(g.fis, d.aday)) { if (z - d.kapandi > SURE) { d.aday = null; d.kapandi = 0; } return null; } // vazgeçti
  if (z - d.kapandi > SURE) { d.aday = null; d.kapandi = 0; return null; }
  const f = d.aday; d.aday = null; d.kapandi = 0;
  return f; // diyalogdan sonra fiş değişti/kapandı → faturalandı
}

// fişi siparişe bağla. S: siparişler {no: kayıt}. Döner: {no, neden} ya da {no: null, neden}
function siparisBul(fis, S, z) {
  const e = /^EST(\d{3,12})$/.exec(fis.cari || '');
  if (e && S[e[1]]) return { no: e[1], neden: 'cari kodu' };
  if (e) return { no: e[1], neden: 'cari kodu (kayıt yok)' };
  const ad = norm(fis.ad);
  const adTutar = s => ad && [s.musteri, s.faturaAd, s.alici, s.hesap].some(x => x && norm(x) === ad);
  const aday = Object.values(S).filter(s => s && s.no && !s.iptal && !s.fatura);
  const kopya = aday.filter(s => s.logoKopya && z - s.logoKopya < 15 * 60000).sort((a, b) => b.logoKopya - a.logoKopya);
  const k1 = kopya.filter(adTutar);
  if (k1.length) return { no: k1[0].no, neden: 'kopyalanan açıklama + ad' };
  const yakin = aday.filter(s => (s.ilk || 0) > z - 10 * 86400000 && adTutar(s));
  if (yakin.length === 1) return { no: yakin[0].no, neden: 'ad' };
  // fiş ünvanı okunamadıysa: yalnızca az önce tek bir açıklama kopyalandıysa ona bağla
  if (!ad && kopya.length === 1 && z - kopya[0].logoKopya < 5 * 60000) return { no: kopya[0].no, neden: 'az önce kopyalanan açıklama' };
  return { no: null, neden: yakin.length > 1 ? 'aynı adlı birden çok sipariş' : 'eşleşen sipariş yok' };
}

module.exports = { cozumle, adim, adimEski, sekmeCoz, siparisBul, norm, SURE };
