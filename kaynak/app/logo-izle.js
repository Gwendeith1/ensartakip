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


// ---- Logo yanı paneli ----
// sekme adı "SIPARIS-ES30789 -Gizem Alka" / "FATURA-ES30789-GİZEM ALKA" → {tur, cari, ad}
function fisCoz(ad) {
  const m = /^\s*(S[İI]PAR[İI][SŞ]|FATURA|[İI]RSAL[İI]YE)\s*-\s*([A-Za-z0-9]+)\s*-\s*(.*)$/i.exec(String(ad || ''));
  if (!m) return null;
  const t = norm(m[1]);
  return { tur: /^S/.test(t) ? 'siparis' : /^F/.test(t) ? 'fatura' : 'irsaliye', cari: m[2].toUpperCase(), ad: m[3].trim() };
}
// iki ad aynı kişi mi: harf/İ/boşluk farkı yok sayılır, sözcük sırası önemsiz; 2+ sözcüklü kısa ad uzunun içinde geçiyorsa da tutar
function adAyni(a, b) {
  const x = norm(a).split(' ').filter(Boolean), y = norm(b).split(' ').filter(Boolean);
  if (!x.length || !y.length) return false;
  if (x.slice().sort().join(' ') === y.slice().sort().join(' ')) return true;
  const [k, u] = x.length <= y.length ? [x, y] : [y, x];
  return k.length >= 2 && k.every(w => u.includes(w));
}
const siparisAdlari = s => [s.faturaAd, s.musteri, s.alici, s.hesap].filter(Boolean);
// hangi siparişi göstereyim: fis = Logo'da açık fiş (ya da null), son = IdeaSoft'ta en son açılan sipariş no, sonZ = ne zaman
// döner {no, durum: 'tutuyor'|'farkli'|'okunamadi'|'coklu'|'yok', oneri?: no (farklıysa Logo ünvanına uyan sipariş), adaylar?}
function panelSiparis(S, fis, son, sonZ, z) {
  const sonS = son && S[son] && z - (sonZ || 0) < 2 * 3600000 ? S[son] : null;
  const e = fis && /^EST(\d{3,12})$/.exec(fis.cari || '');
  if (e && S[e[1]]) return { no: e[1], durum: 'tutuyor', neden: 'cari kodu' };
  if (!fis || !fis.ad) return sonS ? { no: sonS.no, durum: 'okunamadi' } : { no: null, durum: 'yok' };
  const tut = s => siparisAdlari(s).some(a => adAyni(a, fis.ad));
  if (sonS && tut(sonS)) return { no: sonS.no, durum: 'tutuyor' };
  const aday = Object.values(S).filter(s => s && s.no && !s.iptal && (s.ilk || 0) > z - 10 * 86400000 && tut(s))
    .sort((a, b) => (!!a.fatura - !!b.fatura) || ((b.logoKopya || b.son || 0) - (a.logoKopya || a.son || 0)));
  if (sonS) return { no: sonS.no, durum: 'farkli', oneri: aday.length ? aday[0].no : null };
  if (!aday.length) return { no: null, durum: 'yok' };
  const fsiz = aday.filter(s => !s.fatura);
  return { no: aday[0].no, durum: fsiz.length > 1 ? 'coklu' : 'tutuyor', adaylar: fsiz.length > 1 ? fsiz.map(s => s.no) : undefined };
}
// Logo açıklaması: "SHOP - DHL - 23261" (icerik.js logoSatir ile aynı kural); firma belli değilse ''
function logoFirma(s) {
  const k = s.kargo, g = String(s.firmaGirili || ''), gf = /dhl|mng/i.test(g) ? 'dhl' : /aras/i.test(g) ? 'aras' : '';
  if (k && (k.firma === 'dhl' || k.firma === 'aras') && (k.emin || k.onay)) return k.firma;
  if (gf && (s.takipGirili || /kargo|teslim|tamamlan|gönderil|gonderil|sevk/i.test(s.durum || ''))) return gf;
  if (s.firmaSecili === 'dhl' || s.firmaSecili === 'aras') return s.firmaSecili;
  return '';
}
const logoAciklama = (s, f) => 'SHOP - ' + (f === 'dhl' ? 'DHL' : 'ARAS') + ' - ' + s.no;
// "155,00 TL" → 155 ; KDV hariç (%20)
function tlSayi(t) { const m = /([\d.]+(?:,\d+)?)/.exec(String(t || '')); if (!m) return null; const v = Number(m[1].replace(/\./g, '').replace(',', '.')); return isFinite(v) ? v : null; }

// panelde gösterilecek sipariş özeti (programın kendisi değil bu dosya belirler: arayüz paketiyle güncellenir)
function panelOzet(s) {
  if (!s) return null;
  const f = logoFirma(s), ku = tlSayi(s.kargoUcret), top = tlSayi(s.tutar);
  return { no: s.no, ad: s.faturaAd || s.musteri || s.alici || s.hesap || '', musteri: s.musteri || '', faturaAd: s.faturaAd || '', alici: s.alici || '', ref: s.ref || '', tarih: s.tarih || '', durum: s.durum || '', iptal: !!s.iptal,
    firma: f, aciklama: f ? logoAciklama(s, f) : '', aciklamaDhl: logoAciklama(s, 'dhl'), aciklamaAras: logoAciklama(s, 'aras'),
    kargo: ku, kargoHaric: ku == null ? null : Math.round(ku / 1.2 * 100000) / 100000, toplam: top, ziraat: /^ORDER-/i.test(s.ref || ''),
    havale: !!(s.havale && s.havale.durum === 'bekliyor'), faturaFark: /adres/.test(s.faturaFark || '') ? 'adres' : '', faturali: !!s.fatura, logoKopya: s.logoKopya || 0,
    fatura: (s.ek && s.ek.fatura) || null, sevk: (s.ek && s.ek.sevk) || null, faturaAdres: s.faturaAdres || '', teslimAdres: s.teslimAdres || '',
    vergiNo: s.vergiNo || '', vergiTc: s.vergiTc || '',
    tarihGun: tarihGun(s.tarih), belgeNo: '1-' + s.no, kdvTutar: tlSayi(s.kdvTutar), odeme: s.odeme || '', telefon: s.telefon || '', il: s.il || '',
    kalemler: (s.kalemler || []).map(k => ({ ad: k.ad, adet: k.adet, stok: k.stok, tutar: tlSayi(k.tutar) })) };
}
// "17/12/2026 14:35:27" → "17.12.2026"
function tarihGun(t) { const m = /(\d{1,2})[./](\d{1,2})[./](\d{4})/.exec(String(t || '')); return m ? m[1].padStart(2, '0') + '.' + m[2].padStart(2, '0') + '.' + m[3] : ''; }

// ---- Logo fişi ↔ site toplamı hesabı ----
// Logo'daki sayılar karışık biçimde: "1.505.00", "818,1800", "1.505,00", "204,54545"
function sayi(t) {
  t = String(t == null ? '' : t).trim().replace(/\s|TL/gi, ''); if (!t) return null;
  if (/[^\d.,-]/.test(t)) return null;
  const isr = t.match(/[.,]/g); if (!isr) return Number(t);
  const son = Math.max(t.lastIndexOf('.'), t.lastIndexOf(',')), ond = t.length - son - 1, ch = t[son];
  let kesir;
  if (isr.length === 1) kesir = ch === ',' ? true : ond !== 3;
  else if (new Set(isr).size === 1) kesir = ond !== 3; // "1.505.00" → son nokta kesir
  else kesir = true; // karışık: sondaki kesir
  const v = kesir ? Number(t.slice(0, son).replace(/[.,]/g, '') + '.' + t.slice(son + 1)) : Number(t.replace(/[.,]/g, ''));
  return isFinite(v) ? v : null;
}
const yuv = (v, n = 2) => Math.round(v * Math.pow(10, n)) / Math.pow(10, n);
const kodN = t => norm(t).replace(/ /g, '');
// Logo tablosundan satırlar: {stok, ad, barkod, miktar, birim, kdv, haric, toplam, kargo}
function fisSatirlari(v) {
  if (!v || !Array.isArray(v.sutun) || !Array.isArray(v.satir)) return null;
  const S = v.sutun.map(norm), bul = (...l) => { for (const x of l) { const i = S.findIndex(c => typeof x === 'string' ? c === x : x.test(c)); if (i >= 0) return i; } return -1; };
  const iK = bul('STOK KODU'), iC = bul('STOK CINSI', /^ACIKLAMA/), iB = bul('BARKOD'), iM = bul(/^MIKT/), iF = bul('BIRIM FIYAT', 'NET FIYAT', /FIYAT/),
    iT = bul('TUTAR'), iKdv = bul('KDV', 'KDV %', /^KDV ?%?$/), iD = bul('KDV DURUMU'), iTop = bul('TOPLAM TUTAR'), iI = bul(/^ISK ?1? ?%|^ISK %|^ISK1/);
  const out = [];
  for (const ham of v.satir) {
    const h = String(ham).split(';'), al = i => i >= 0 ? (h[i] || '').trim() : '';
    const stok = al(iK), ad = al(iC), miktar = sayi(al(iM)) || 0, birim = sayi(al(iF)), kdv = sayi(al(iKdv)) || 0, isk = sayi(al(iI)) || 0, dahil = /DAHIL/i.test(norm(al(iD)));
    let toplam = sayi(al(iTop)), haric = sayi(al(iT));
    if (!stok && !ad && !miktar) continue;
    if (haric == null && birim != null) haric = dahil ? birim * miktar * (1 - isk / 100) / (1 + kdv / 100) : birim * miktar * (1 - isk / 100);
    if (toplam == null && haric != null) toplam = haric * (1 + kdv / 100);
    if (haric == null && toplam != null) haric = toplam / (1 + kdv / 100);
    if (!miktar && !toplam) continue;
    out.push({ stok, ad, barkod: al(iB), miktar, birim, kdv, haric: haric || 0, toplam: toplam || 0, kargo: /KARGO/.test(norm(ad)) || (/^NA$/i.test(stok) && /GONDERI/.test(norm(ad))) });
  }
  return out;
}
// fis: logo-fis.ps1 çıktısı, s: sipariş kaydı → karşılaştırma ve öneriler
function fisHesap(v, s) {
  const L = fisSatirlari(v); if (!L || !s) return null;
  const hedef = tlSayi(s.tutar), siteKargo = tlSayi(s.kargoUcret), siteKdv = tlSayi(s.kdvTutar);
  const K = (s.kalemler || []).map((k, i) => ({ i, ad: k.ad, adet: +k.adet || 1, stok: k.stok, barkod: k.barkod, haric: tlSayi(k.tutar), kul: false }));
  const logoToplam = yuv(L.reduce((a, x) => a + x.toplam, 0)), logoHaric = yuv(L.reduce((a, x) => a + x.haric, 0));
  const satirlar = [], oneriler = [];
  const sec = x => {
    const ac = K.filter(k => !k.kul), e = (k, f) => { const r = ac.find(f); if (r) r.kul = true; return r; };
    return e(0, k => k.stok && x.stok && kodN(k.stok) === kodN(x.stok)) || e(0, k => k.barkod && x.barkod && k.barkod === x.barkod)
      || e(0, k => k.stok && x.stok && kodN(x.stok).length >= 4 && (kodN(k.stok).startsWith(kodN(x.stok).replace(/\.+$/, '')) || kodN(x.stok).startsWith(kodN(k.stok))))
      || e(0, k => k.ad && x.ad && norm(k.ad).slice(0, 14) === norm(x.ad).slice(0, 14)) || null;
  };
  const urunler = L.filter(x => !x.kargo);
  urunler.forEach(x => { x.site = sec(x); });
  // eşleşmeyenleri sırayla eşle (sayılar tutuyorsa)
  const kalanL = urunler.filter(x => !x.site), kalanK = K.filter(k => !k.kul);
  if (kalanL.length && kalanL.length === kalanK.length) kalanL.forEach((x, i) => { x.site = kalanK[i]; kalanK[i].kul = true; x.siraIle = true; });
  for (const x of L) {
    const r = { stok: x.stok, ad: x.ad, miktar: x.miktar, birim: x.birim, kdv: x.kdv, haric: yuv(x.haric, 4), toplam: yuv(x.toplam), kargo: x.kargo, oneri: [] };
    if (x.kargo) {
      if (siteKargo != null) {
        const hh = siteKargo / 1.2, bh = yuv(hh / (x.miktar || 1), 5);
        r.site = { haric: yuv(hh, 4), toplam: siteKargo }; r.fark = yuv(x.toplam - siteKargo);
        if (x.kdv !== 20) r.oneri.push({ metin: 'KDV %20 olmalı', deger: '20' });
        if (Math.abs(r.fark) > 0.009) r.oneri.push({ metin: 'Birim fiyat ' + tl(bh, 5) + ' olmalı', deger: tl(bh, 5) });
      }
    } else if (x.site) {
      const sh = x.site.haric, adet = x.site.adet;
      const hd = sh == null ? null : yuv(sh * (1 + x.kdv / 100)); // sitedeki satırın KDV dahil karşılığı (kuruşa yuvarlı)
      r.site = { ad: x.site.ad, adet, haric: sh, toplam: hd, siraIle: !!x.siraIle };
      if (sh != null) {
        r.fark = yuv(x.toplam - hd);
        if (adet && x.miktar !== adet) r.oneri.push({ metin: 'Miktar ' + adet + ' olmalı (sitede ' + adet + ' adet)', deger: String(adet) });
        const m = adet || x.miktar || 1, bh = yuv(hd / (1 + x.kdv / 100) / m, 5);
        if (Math.abs(r.fark) > 0.009) r.oneri.push({ metin: 'Birim fiyat ' + tl(bh, 5) + ' olmalı (KDV hariç)', deger: tl(bh, 5) });
      }
    }
    satirlar.push(r);
  }
  if (siteKargo && !L.some(x => x.kargo)) oneriler.push({ metin: 'Kargo satırı yok: KARGO GÖNDERİM BEDELİ, 1 adet, birim ' + tl(yuv(siteKargo / 1.2, 5), 5) + ', KDV %20', deger: tl(yuv(siteKargo / 1.2, 5), 5) });
  K.filter(k => !k.kul).forEach(k => oneriler.push({ metin: "Logo'da yok: " + k.ad + ' (' + k.adet + ' adet, KDV hariç ' + tl(k.haric) + ')', deger: '' }));
  const logoKdv = yuv(logoToplam - logoHaric);
  const fark = hedef == null ? null : yuv(logoToplam - hedef);
  const tamam = fark != null && Math.abs(fark) < 0.005;
  if (fark != null && !tamam) {
    if (siteKdv != null && Math.abs(logoKdv - siteKdv) > 0.05 && satirlar.every(r => r.kargo || r.fark == null || Math.abs(r.fark) < 0.01))
      oneriler.push({ metin: 'Tutarlar tutuyor ama KDV farklı (Logo ' + tl(logoKdv) + ', site ' + tl(siteKdv) + '): satırların KDV oranlarını kontrol et', deger: '' });
    // farkı tek satırda kapatma: o satırın birim fiyatı ne olmalı
    L.filter(x => x.miktar).sort((a, b) => b.toplam - a.toplam).slice(0, 3).forEach(x => {
      const yeni = (x.toplam - fark) / (1 + x.kdv / 100) / x.miktar;
      if (yeni > 0) oneriler.push({ genel: true, metin: 'Farkı "' + (x.ad || x.stok).slice(0, 34) + '" satırında kapat: birim fiyat ' + tl(yuv(yeni, 5), 5), deger: tl(yuv(yeni, 5), 5) });
    });
    if (fark > 0) oneriler.push({ genel: true, metin: "Ya da Genel İskonto'ya " + tl(fark) + ' yaz (Logo fazla)', deger: tl(fark) });
  }
  return { logoToplam, logoHaric, logoKdv, hedef, siteKdv, siteKargo, fark, tamam, satirlar, oneriler, siteHaric: K.length ? yuv(K.reduce((a, k) => a + (k.haric || 0), 0)) : null };
}
const tl = (v, n = 2) => v == null ? '' : Number(v).toLocaleString('tr-TR', { minimumFractionDigits: n, maximumFractionDigits: n });

module.exports = { panelOzet, fisHesap, fisSatirlari, sayi, tarihGun, cozumle, adim, adimEski, sekmeCoz, siparisBul, norm, SURE, fisCoz, adAyni, panelSiparis, logoFirma, logoAciklama, tlSayi };
