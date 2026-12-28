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
// şirket ünvanı kısaltmaları: "SAN VE TİC LTD ŞTİ" = "SANAYİ VE TİCARET LİMİTED ŞİRKETİ"
const KISA = { SAN: 'SANAYI', SN: 'SANAYI', TIC: 'TICARET', TC: 'TICARET', LTD: 'LIMITED', LMT: 'LIMITED', STI: 'SIRKETI', SIRK: 'SIRKETI', PAZ: 'PAZARLAMA', ITH: 'ITHALAT', IHR: 'IHRACAT', INS: 'INSAAT', MUH: 'MUHENDISLIK', MUM: 'MUMESSILLIK',
  END: 'ENDUSTRIYEL', ELK: 'ELEKTRIK', ELEKT: 'ELEKTRIK', OTO: 'OTOMOTIV', MAK: 'MAKINA', MAKINE: 'MAKINA', NAK: 'NAKLIYAT', TUR: 'TURIZM', TEKS: 'TEKSTIL', HIZ: 'HIZMETLERI', HIZMET: 'HIZMETLERI', DAG: 'DAGITIM', SNY: 'SANAYI', KOLL: 'KOLLEKTIF', KOM: 'KOMANDIT', KOOP: 'KOOPERATIFI' };
const SEKIL = new Set(['SANAYI', 'VE', 'TICARET', 'LIMITED', 'SIRKETI', 'ANONIM', 'AS', 'A', 'S', 'LTD', 'STI', 'TIC', 'SAN']);
function unvanSoz(t) {
  const w = norm(t).replace(/\bA S\b/g, 'ANONIM SIRKETI').split(' ').filter(Boolean).map(x => KISA[x] || x);
  return w;
}
function adAyni(a, b) {
  const ua = unvanSoz(a), ub = unvanSoz(b);
  if (ua.length && ub.length) {
    if (ua.join(' ') === ub.join(' ')) return true;
    const ca = ua.filter(x => !SEKIL.has(x)), cb = ub.filter(x => !SEKIL.has(x)); // şirket şekli sözcükleri atılınca kalan ayırt edici kısım
    if (ca.length && ca.join(' ') === cb.join(' ') && ca.join('').length >= 4) return true;
  }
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

// Sitedeki sepet hesabı: hediye çeki / indirim ve ücretsiz kargo. İndirim KDV hariç ürün tutarından düşülür, kargoya uygulanmaz.
// net = genel toplam − kargo − KDV; satırların toplamı bundan büyükse aradaki fark indirimdir (sayfadaki indirim satırıyla aynı).
function siteHesap(s) {
  const K = (s && s.kalemler) || [], H = (s && s.ek && s.ek.hesap) || null, top = tlSayi(s && s.tutar), kdv = tlSayi(s && s.kdvTutar), ara = K.length && K.every(k => tlSayi(k.tutar) != null) ? yuv(K.reduce((a, k) => a + tlSayi(k.tutar), 0)) : null;
  let kargo = s ? tlSayi(s.kargoUcret) : null;
  // kargo satırı yoksa ücretsiz: sayfa okunduysa kesin, eski kayıtta tutarlar kargosuz tutuyorsa
  if (kargo == null && top != null && kdv != null && ara != null) { if (H ? !H.kargo : Math.abs(ara + kdv - top) < 0.05 || Math.abs((top - kdv) * 0.2 - kdv) < 0.02) kargo = 0; }
  const r = { kargo, indirim: null }; if (kargo == null || top == null || kdv == null || !ara) return r;
  const net = yuv(top - kargo - kdv), t = yuv(ara - net); if (t < 0.06 || net <= 0) return r;
  const okunan = H ? (H.indirim || []) : null; if (okunan && !okunan.length) return r; // sayfada indirim satırı yok: fark başka bir şeydir, uydurma
  const y = [0, 1, 2].map(n => yuv(t / ara * 100, n)).find(p => Math.abs(ara * p / 100 - t) < 0.011);
  r.indirim = { ad: okunan ? okunan.map(x => x.ad).join(' + ') : 'İndirim', tutar: t, yuzde: y == null ? null : y, oran: net / ara, ara, net };
  return r;
}
// panelde gösterilecek sipariş özeti (programın kendisi değil bu dosya belirler: arayüz paketiyle güncellenir)
function panelOzet(s) {
  if (!s) return null;
  const f = logoFirma(s), sh = siteHesap(s), ku = sh.kargo, top = tlSayi(s.tutar);
  return { no: s.no, ad: s.faturaAd || s.musteri || s.alici || s.hesap || '', musteri: s.musteri || '', faturaAd: s.faturaAd || '', alici: s.alici || '', ref: s.ref || '', tarih: s.tarih || '', durum: s.durum || '', iptal: !!s.iptal,
    firma: f, aciklama: f ? logoAciklama(s, f) : '', aciklamaDhl: logoAciklama(s, 'dhl'), aciklamaAras: logoAciklama(s, 'aras'),
    kargo: ku, kargoHaric: ku == null ? null : Math.round(ku / 1.2 * 100000) / 100000, toplam: top, ziraat: /^ORDER-/i.test(s.ref || ''),
    havale: !!(s.havale && s.havale.durum === 'bekliyor'), faturaFark: /adres/.test(s.faturaFark || '') ? 'adres' : '', faturali: !!s.fatura, logoKopya: s.logoKopya || 0,
    fatura: (s.ek && s.ek.fatura) || null, sevk: (s.ek && s.ek.sevk) || null, faturaAdres: s.faturaAdres || '', teslimAdres: s.teslimAdres || '',
    vergiNo: s.vergiNo || '', vergiTc: s.vergiTcCozuldu ? '' : (s.vergiTc || ''), vergiCozuldu: !!s.vergiTcCozuldu,
    tarihGun: tarihGun(s.tarih) || (s.ilk ? tarihGun(new Date(s.ilk).toISOString().slice(0, 10)) : ''), tarihTahmin: !tarihGun(s.tarih), saat: (/(\d{1,2}):(\d{2})/.exec(String(s.tarih || '')) || []).slice(1, 3).map(x => x.padStart(2, '0')).join(':'), belgeNo: '1-' + s.no, indirim: sh.indirim && Object.assign({}, sh.indirim, { birim: (s.kalemler || []).slice(0, 6).map(k => ({ ad: k.ad, birim: yuv(tlSayi(k.tutar) * sh.indirim.oran / (+k.adet || 1), 5) })) }), not: s.not || '', notOk: s.notOk || 0, virman: s.virman || null, tahsilat: tahsilatKontrol(s), kdvTutar: tlSayi(s.kdvTutar), odeme: s.odeme || '', telefon: s.telefon || '', il: s.il || '',
    kalemler: (s.kalemler || []).map(k => ({ ad: k.ad, adet: k.adet, stok: k.stok, tutar: tlSayi(k.tutar) })) };
}
// sipariş tarihi → "17.12.2026". Biçimler: "17/12/2026 14:35:27" (sayfa), "2026-12-17T14:35" (API), "17 Ara 14:35" (liste, yılsız)
const AYLAR = { OCA: 1, SUB: 2, MAR: 3, NIS: 4, MAY: 5, HAZ: 6, TEM: 7, AGU: 8, EYL: 9, EKI: 10, KAS: 11, ARA: 12 };
function tarihGun(t, simdi) {
  const x = String(t || ''), iki = n => String(n).padStart(2, '0');
  let m = /(\d{1,2})[./](\d{1,2})[./](\d{4})/.exec(x); if (m) return iki(m[1]) + '.' + iki(m[2]) + '.' + m[3];
  m = /(\d{4})-(\d{2})-(\d{2})/.exec(x); if (m) return m[3] + '.' + m[2] + '.' + m[1];
  m = /(\d{1,2})\s+([A-Za-zÇĞİÖŞÜçğıöşü]{3})/.exec(x);
  if (m) { const ay = AYLAR[norm(m[2]).slice(0, 3)]; if (ay) { const d = new Date(simdi || Date.now()); let y = d.getFullYear(); if (ay > d.getMonth() + 1) y--; return iki(m[1]) + '.' + iki(ay) + '.' + y; } }
  return '';
}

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
    out.push({ stok, ad, barkod: al(iB), miktar, birim, isk, kdv, haric: haric || 0, toplam: toplam || 0, kargo: /KARGO/.test(norm(ad)) || (/^NA$/i.test(stok) && /GONDERI/.test(norm(ad))) });
  }
  return out;
}
// fis: logo-fis.ps1 çıktısı, s: sipariş kaydı → karşılaştırma ve öneriler
function fisHesap(v, s) {
  const L = fisSatirlari(v); if (!L || !s) return null;
  const hedef = tlSayi(s.tutar), siteKargo = tlSayi(s.kargoUcret), siteKdv = tlSayi(s.kdvTutar);
  const ind = siteHesap(s).indirim, oran = ind ? ind.oran : 1; let indEksik = 0;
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
      const sh = x.site.haric == null ? null : x.site.haric * oran, adet = x.site.adet;
      const hd = sh == null ? null : yuv(sh * (1 + x.kdv / 100)); // sitedeki satırın KDV dahil karşılığı (kuruşa yuvarlı)
      r.site = { ad: x.site.ad, adet, haric: sh == null ? null : yuv(sh, 4), toplam: hd, siraIle: !!x.siraIle };
      if (sh != null) {
        r.fark = yuv(x.toplam - hd);
        if (adet && x.miktar !== adet) r.oneri.push({ metin: 'Miktar ' + adet + ' olmalı (sitede ' + adet + ' adet)', deger: String(adet) });
        const m = adet || x.miktar || 1, bh = yuv(hd / (1 + x.kdv / 100) / m, 5);
        const eksik = ind && !x.isk && Math.abs(r.fark) > 0.009 && Math.abs(x.toplam - x.site.haric * (1 + x.kdv / 100)) < 0.03; // satır indirimsiz fiyatla duruyor
        if (eksik) { indEksik++; if (ind.yuzde != null) r.oneri.push({ metin: 'İSK1.% sütununa ' + yuzde(ind.yuzde) + ' yaz (' + ind.ad + ')', deger: yuzde(ind.yuzde) }); }
        if (Math.abs(r.fark) > 0.009) r.oneri.push({ metin: (eksik && ind.yuzde != null ? 'Ya da iskonto yerine birim fiyatı ' : 'Birim fiyat ') + tl(bh, 5) + (eksik && ind.yuzde != null ? ' yap' : ' olmalı') + ' (KDV hariç)', deger: tl(bh, 5) });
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
  return kurusHesap({ indirim: ind, indirimEksik: !tamam && indEksik > 0, logoToplam, logoHaric, logoKdv, hedef, siteKdv, siteKargo, fark, tamam, satirlar, oneriler, siteHaric: K.length ? yuv(K.reduce((a, k) => a + (k.haric || 0), 0) * oran) : null });
}
const yuzde = v => String(v).replace('.', ',');
// Kuruş farkı (kullanıcının yöntemi, 25.12): KDV'ye bölmeden kalan 1-2 kuruş kargo birim fiyatından düşülür / eklenir.
// Şu anki birim fiyat orantıyla kaydırılır (KDV dahil/hariç fark etmez). Satırlardan biri gerçekten yanlışsa öneri verilmez.
const KURUS = 0.05;
function kurusHesap(h) {
  const kucuk = v => v == null || Math.abs(v) <= KURUS + 1e-6, kr = h.satirlar.filter(r => r.kargo), k = kr.length === 1 ? kr[0] : null;
  h.kurus = null; h.oneriler = h.oneriler.filter(o => !o.kurus);
  h.satirlar.forEach(r => { r.kurusOk = false; });
  if (h.fark == null || !h.satirlar.every(r => kucuk(r.fark))) return h;
  if (h.tamam) { h.satirlar.forEach(r => { if (r.fark) r.kurusOk = true; }); return h; } // toplam tutuyor: satırdaki kuruş bilerek bırakılmıştır
  if (!kucuk(h.fark) || !k || !k.birim || !(k.toplam > 0)) return h;
  const birim = yuv(k.birim * (k.toplam - h.fark) / k.toplam, 5);
  h.kurus = { fark: h.fark, eski: k.birim, birim, yon: h.fark > 0 ? 'düşür' : 'artır' };
  h.satirlar.forEach(r => { r.oneri = []; });
  h.oneriler = h.oneriler.filter(o => !o.genel); h.oneriler.unshift({ kurus: true, metin: 'Kuruş farkı: kargo birim fiyatını ' + tl(birim, 5) + ' yap (şu an ' + tl(k.birim, 5) + ')', deger: tl(birim, 5) });
  return h;
}
// Fişin altındaki toplam Logo'nun kendi hesabıdır: satır toplamları kuruşa yuvarlandığı için onların toplamı 1-2 kuruş sapabilir
function fisToplami(h, top) {
  if (!h || h.hedef == null || top == null || Math.abs(top - h.logoToplam) > KURUS + 1e-6 || Math.abs(top - h.logoToplam) < 0.005) return h;
  h.logoToplam = yuv(top); h.logoKdv = yuv(h.logoToplam - h.logoHaric); h.fark = yuv(top - h.hedef); h.tamam = Math.abs(h.fark) < 0.005;
  return kurusHesap(h);
}
const tl = (v, n = 2) => v == null ? '' : Number(v).toLocaleString('tr-TR', { minimumFractionDigits: n, maximumFractionDigits: n });

// ---- Form okuma: etiket ↔ kutu eşleme (Cari Kart ve açık fişin üst / alt alanları) ----
// ogeler: [[rol, ad, deger, x, y, w, h]] (41 etiket, 42 kutu, 44/45 işaret kutusu "1"/"0", 46 açılır liste)
function formKutulari(ogeler) {
  const L = (ogeler || []).map(o => ({ rol: o[0], ad: String(o[1] || '').trim(), dg: String(o[2] == null ? '' : o[2]).trim(), x: +o[3] || 0, y: +o[4] || 0, w: +o[5] || 0, h: +o[6] || 0 }));
  const ET = L.filter(o => o.rol === 41 && norm(o.ad)), ic = (a, b) => a !== b && a.x >= b.x - 1 && a.y >= b.y - 1 && a.x + a.w <= b.x + b.w + 1 && a.y + a.h <= b.y + b.h + 1;
  // DevExpress kutusu iki kez gelir (dış çerçeve + içindeki yazı alanı): içteki atılır, dış boşsa değeri alınır
  const K0 = L.filter(o => o.rol === 42 || o.rol === 46), K = [];
  for (const o of K0) { const dis = K0.find(b => ic(o, b) && (b.w * b.h > o.w * o.h || K0.indexOf(b) < K0.indexOf(o))); if (dis) { if (!dis.dg) dis.dg = o.dg; } else K.push(o); }
  for (const k of K) {
    let en = null, eu = 1e9;
    for (const e of ET) { const m = e.y + e.h / 2; if (e.x + e.w > k.x + 6 || m < k.y - 3 || m > k.y + k.h + 3) continue; const u = k.x - (e.x + e.w); if (u < eu && u < 260 && !K.some(b => b !== k && b.x > e.x + e.w - 4 && b.x + b.w <= k.x + 4 && m >= b.y && m <= b.y + b.h)) { eu = u; en = e; } }
    if (en) { k.et = en.ad.replace(/[*:]+$/, '').trim(); k.etN = norm(k.et); }
  }
  const C = L.filter(o => (o.rol === 44 || o.rol === 45) && norm(o.ad)).map(o => Object.assign(o, { etN: norm(o.ad), et: o.ad, isaret: o.dg === '1' }));
  return { K, C, ET };
}
const FIS_ALAN = [
  ['tarih', /^TARIH$/, 'Tarih'], ['belge', /^BELGE NO$/, 'Belge No'], ['fisNo', /^FIS NO$/, 'Fiş No'], ['cari', /^CARI KODU$/, 'Cari Kodu'], ['unvan', /^UNVANI?$/, 'Ünvan'], ['fatTipi', /^FAT TIPI$|^FATURA TIPI$/, 'Fat. Tipi'], ['vade', /^VADE$/, 'Vade'],
  ['aciklama', /^ACIKLAMA$/, 'Açıklama'], ['sevkAdresi', /^SEVKIYAT ADRESI$|^SEVK ADRESI$/, 'Sevkiyat Adresi'], ['odemeTipi', /^ODEME TIPI$/, 'Ödeme Tipi'], ['fisTipi', /^FIS TIPI$/, 'Fiş Tipi'],
  ['bakiye', /^BAKIYE$/, 'Bakiye', 1], ['araToplam', /^ARA TOPLAM$/, 'Ara Toplam', 1], ['kdvToplam', /^KDV TOPLAMI?$/, 'Kdv Toplamı', 1], ['genelToplam', /^GENEL TOPLAM$/, 'Genel Toplam', 1], ['genelIskonto', /^GENEL ISKONTO$/, 'Genel İskonto', 1], ['iskontolu', /^ISKONTOLU TOPLAM$/, 'İskontolu Toplam', 1], ['indirim', /^INDIRIM$/, 'İndirim', 1], ['toplam', /^TOPLAM$/, 'Toplam', 1]];
const FIS_ISARET = [['kdvDahil', /^KDV DAHIL$/, 'KDV Dahil'], ['tevkifat', /^TEVKIFATLI$/, 'Tevkifatlı'], ['efatura', /^E ?FATURA$/, 'E-Fatura']];
// açık fişin alanları. Genel / Detaylar sekmelerinden yalnız görünen okunur; aynı fişte daha önce görülen değer 'once' ile korunur (gorundu: şu an ekranda mı)
function fisForm(v, once, z) {
  if (!v || v.yok || v.hata || !Array.isArray(v.ogeler)) return null;
  const { K, C, ET } = formKutulari(v.ogeler), f = { z: z || Date.now(), alan: {}, ms: v.ms || 0, olcek: v.olcek || '' };
  for (const [k, re, ad, para] of FIS_ALAN) { const a = K.filter(o => o.etN && re.test(o.etN)).sort((p, q) => p.x - q.x)[0]; if (a) f.alan[k] = { ad, dg: a.dg, x: a.x, y: a.y, w: a.w, h: a.h, gorundu: true, para: !!para }; }
  for (const [k, re, ad] of FIS_ISARET) { const a = C.find(o => re.test(o.etN)); if (a) f.alan[k] = { ad, isaret: a.isaret, dg: a.isaret ? 'işaretli' : 'işaretli değil', x: a.x, y: a.y, w: a.w, h: a.h, gorundu: true }; }
  if (!f.alan.belge && !f.alan.cari && !f.alan.genelToplam) return null; // fiş ekranı değil
  f.belge = f.alan.belge ? f.alan.belge.dg : ''; f.anahtar = f.belge + '|' + (f.alan.cari ? f.alan.cari.dg : '');
  if (once && once.anahtar === f.anahtar) for (const k in once.alan) if (!f.alan[k]) f.alan[k] = Object.assign({}, once.alan[k], { gorundu: false });
  f.no = (/^\s*1-(\d{4,9})\s*$/.exec(f.belge) || [])[1] || '';
  return f;
}
// KDV durumu satır satır: Logo tutara KDV eklemiş mi (hariç), eklememiş mi (dahil) — yazıya değil hesaba bakar
function satirKdv(v) {
  const L = fisSatirlari(v); if (!L) return []; const S = v.sutun.map(norm), iD = S.indexOf('KDV DURUMU'), iT = S.indexOf('TUTAR'), iTop = S.indexOf('TOPLAM TUTAR'), iAd = S.indexOf('STOK CINSI'), iK = S.findIndex(x => /^KDV ?%?$/.test(x));
  if (iT < 0 || iTop < 0) return [];
  return v.satir.map((h, i) => { h = String(h).split(';'); const t = sayi(h[iT]), top = sayi(h[iTop]), kdv = sayi(h[iK]) || 0, yazi = iD >= 0 ? norm(h[iD]) : ''; if (!t || !top || !kdv) return null;
    const eklendi = Math.abs(top - t * (1 + kdv / 100)) < 0.03, dahil = Math.abs(top - t) < 0.03; return { i, ad: (h[iAd] || '').trim(), yazi, hesap: eklendi ? 'HARIC' : dahil ? 'DAHIL' : '', tutar: t, toplam: top }; }).filter(Boolean);
}
// Fiş ↔ sipariş kontrol listesi: [{k, ad, logo, site, ok (true|false|null), not}]
function fisKontrol(f, v, h, s) {
  if (!f || !s) return null; const S = [], A = f.alan, ek = (k, site, ok, not) => { const a = A[k]; if (!a) return; S.push({ k, ad: a.ad, logo: a.dg, site: site == null ? '' : String(site), ok, not: not || '', eski: !a.gorundu }); };
  if (A.belge && f.no) ek('belge', '1-' + s.no, f.no === String(s.no), f.no === String(s.no) ? '' : 'bu fiş başka siparişin');
  if (A.unvan) { const ok = siparisAdlari(s).concat((s.ek && s.ek.fatura && s.ek.fatura.ad) || '').filter(Boolean).some(x => adAyni(A.unvan.dg, x)); ek('unvan', s.faturaAd || s.musteri || '', ok); }
  if (A.aciklama) {
    const fr = logoFirma(s), g = norm(A.aciklama.dg), m = /SHOP ?(DHL|ARAS) ?(\d{4,9})/.exec(g), bek = fr ? logoAciklama(s, fr) : '';
    ek('aciklama', bek || 'SHOP - ? - ' + s.no, !g ? false : !m ? false : m[2] !== String(s.no) ? false : fr ? m[1] === (fr === 'dhl' ? 'DHL' : 'ARAS') : null,
      !g ? 'boş: açıklamayı yapıştır' : !m ? 'SHOP - firma - sipariş no biçiminde değil' : m[2] !== String(s.no) ? 'sipariş no farklı' : fr && m[1] !== (fr === 'dhl' ? 'DHL' : 'ARAS') ? 'kargo firması farklı' : '');
  }
  if (A.sevkAdresi && /adres/.test(s.faturaFark || '')) ek('sevkAdresi', 'dolu olmalı', !!A.sevkAdresi.dg, A.sevkAdresi.dg ? '' : 'teslimat adresi farklı: sevk adresini seç');
  const kd = satirKdv(v || {}), hesapDahil = kd.length && kd.every(x => x.hesap === 'DAHIL');
  if (A.kdvDahil) ek('kdvDahil', 'işaretli değil', !A.kdvDahil.isaret, A.kdvDahil.isaret ? 'işaretliyken birim fiyat KDV dahil sayılır; paneldeki birim fiyatlar KDV hariçtir' : '');
  kd.filter(x => x.yazi && x.hesap && x.yazi !== x.hesap).forEach(x => S.push({ k: 'kdvDurumu', ad: 'KDV durumu', logo: x.yazi === 'DAHIL' ? 'DAHİL' : 'HARİÇ', site: '', ok: null, not: (x.i + 1) + '. satır (' + x.ad.slice(0, 26) + '): yazıda ' + (x.yazi === 'DAHIL' ? 'DAHİL' : 'HARİÇ') + ' ama Logo KDV’yi ' + (x.hesap === 'HARIC' ? 'üstüne eklemiş' : 'eklememiş') + ' (' + tl(x.tutar) + ' → ' + tl(x.toplam) + ')', satir: x.i }));
  const son = A.iskontolu && sayi(A.iskontolu.dg) ? 'iskontolu' : 'genelToplam', hedef = tlSayi(s.tutar);
  // indirim satırlara değil fişin altındaki Genel İskonto'ya yazıldıysa son toplam zaten tutar
  if (h && h.indirim && !h.tamam && A.iskontolu && A.iskontolu.gorundu && A.genelIskonto && sayi(A.genelIskonto.dg) && hedef != null && Math.abs(yuv(sayi(A.iskontolu.dg) - hedef)) < 0.01 && (!f.no || f.no === String(s.no))) {
    h.logoToplam = hedef; h.fark = 0; h.tamam = true; h.kurus = null; h.indirimEksik = false; h.oneriler = []; h.satirlar.forEach(r => { r.kurusOk = true; r.oneri = []; }); }
  if (A[son]) { const t = sayi(A[son].dg); if (h && A[son].gorundu && (!f.no || f.no === String(s.no))) fisToplami(h, t); if (t != null && hedef != null) { const d = yuv(t - hedef); const ku = h && h.kurus && Math.abs(d) <= KURUS + 1e-6; ek(son, tl(hedef), Math.abs(d) < 0.01 ? true : ku ? null : false, Math.abs(d) < 0.01 ? '' : ku ? 'kuruş farkı ' + tl(d) + ' TL, kargo birim fiyatından kapat' : 'Logo ' + tl(Math.abs(d)) + ' TL ' + (d > 0 ? 'fazla' : 'eksik')); } }
  if (A.kdvToplam) { const t = sayi(A.kdvToplam.dg), b = hedef != null && h && h.satirlar.every(r => r.kdv === 20) ? yuv(hedef - hedef / 1.2) : null; if (t != null) ek('kdvToplam', b == null ? '' : tl(b), b == null ? null : Math.abs(t - b) < 0.03); }
  // Bakiye (Genel sekmesi): havale / taksit gibi önceden tahsil edilen siparişte cari bakiye fiş toplamına eşittir. Ziraat tek çekimde tahsilat sonradan girildiği için 0 görünür: orada site tutarına bakılır
  // Fatura kesilince müşterinin parası faturayla eşleşir ve bakiye 0'a iner: kesilmiş faturada 0 DOĞRU sonuçtur (kullanıcı kuralı, 28.12). Kesildiği: program işaretledi ya da fişte e-fatura numarası var (ENS2026000000001)
  { const kesildi = !!s.fatura || /^[A-Z0-9]{3}20\d{11}$/.test(A.fisNo ? A.fisNo.dg.replace(/\s/g, '').toUpperCase() : ''), tek = /^ORDER-/i.test(s.ref || ''), ft = A[son] ? sayi(A[son].dg) : (h ? h.logoToplam : null);
    if (!A.bakiye) S.push({ k: 'bakiye', ad: 'Bakiye', logo: null, site: '', ok: null, not: 'henüz görülmedi: Logo’da Genel sekmesine bir kez tıkla' });
    else { const b = Math.abs(sayi(A.bakiye.dg.replace(/[^\d.,-]/g, '')) || 0), esit = ft != null && Math.abs(yuv(b - ft)) < 0.01, yakin = hedef != null && ft != null && Math.abs(ft - hedef) < 0.01;
      if (ft == null) ek('bakiye', '', null);
      else if (esit && b) ek('bakiye', tl(ft), true);
      else if (b && h && h.kurus && Math.abs(b - ft) <= KURUS + 1e-6) ek('bakiye', tl(ft), null, 'kuruş farkı, kargo düzelince tutar');
      else if (!b && tek) { ek('bakiye', 'tek çekimde 0', yakin ? true : null, yakin ? '' : 'tek çekim: bakiye 0 normal, fişi site tutarına (' + tl(hedef) + ') eşitle'); S[S.length - 1].iyi = 'Tek çekim: bakiye 0 normal, fiş site tutarıyla eşit'; }
      else if (!b && kesildi) { ek('bakiye', 'fatura kesilince 0', true); S[S.length - 1].iyi = 'Fatura kesildi, bakiye 0: doğru'; }
      else if (!b && /kap[ıi]da/i.test(s.odeme || '')) ek('bakiye', '', null, 'kapıda ödeme: bakiye 0');
      else ek('bakiye', tl(ft), false, !b ? 'bakiye 0: müşterinin ödemesi Logo’ya işlenmemiş olabilir' : kesildi ? 'fatura kesildi ama caride ' + tl(b) + ' TL kalmış' : 'bakiye ile fiş toplamı arasında ' + tl(Math.abs(b - ft)) + ' TL fark var'); } }
  if (A.genelIskonto && sayi(A.genelIskonto.dg)) ek('genelIskonto', '', null, 'genel iskonto girilmiş');
  if (A.tevkifat && A.tevkifat.isaret) ek('tevkifat', 'işaretli değil', false, 'web siparişinde tevkifat beklenmez');
  return { satir: S, hata: S.filter(x => x.ok === false).length, tamam: S.filter(x => x.ok).length, kdvDahil: !!(A.kdvDahil && A.kdvDahil.isaret), hesapDahil: !!hesapDahil,
    aciklama: A.aciklama ? (S.find(x => x.k === 'aciklama') || {}).ok : undefined, sevk: (S.find(x => x.k === 'sevkAdresi') || {}).ok };
}
// geliştirici modu: Logo üstünde her alan ayrı kutu; yeşil tutuyor, kırmızı tutmuyor, mavi okundu, kesik çizgi boş
function fisKutular(f, kontrol) {
  if (!f) return []; const D = {}; ((kontrol && kontrol.satir) || []).forEach(x => { D[x.k] = x; });
  return Object.keys(f.alan).filter(k => f.alan[k].gorundu).map(k => { const a = f.alan[k], d = D[k]; return { ad: a.isaret !== undefined && !(d && d.ok === false) ? '' : a.ad, deger: a.dg, x: a.x, y: a.y, w: a.w, h: a.h, tur: d && d.ok === false ? 'hata' : d && d.ok ? 'ok' : !a.dg ? 'bos' : '', yan: a.para ? 'sol' : a.isaret !== undefined ? 'dis' : 'sag' }; });
}
function hucreKutular(v, h) {
  if (!v || !Array.isArray(v.hucre)) return []; const S = v.sutun || [], N = S.map(norm), R = (h && h.satirlar) || [];
  const fiyat = N.map(x => /^BIRIM FIYAT$|^TOPLAM TUTAR$/.test(x));
  return v.hucre.filter(c => S[c[1]] && String((String(v.satir[c[0]] || '').split(';'))[c[1]] || '').trim()).map(c => { const r = R[c[0]], kotu = r && r.fark != null && Math.abs(r.fark) > 0.009 && !r.kurusOk; return { ad: '', deger: S[c[1]], x: c[2], y: c[3], w: c[4], h: c[5], tur: fiyat[c[1]] && r && r.fark != null ? (kotu ? 'hata' : 'ok') : 'hucre' }; });
}

// ---- Cari Kart: TC doğru alana yazıldı mı ----
// ogeler: [[rol, ad, deger, x, y, w, h]] (41 etiket, 42 alan). Etiketin sağındaki ilk alanın değeri.
function cariAlanlar(ogeler) {
  const { K, C, ET } = formKutulari(ogeler), bul = re => K.find(o => o.etN && re.test(o.etN)) || null, etVar = re => ET.some(e => re.test(norm(e.ad)));
  const rak = (o, re) => o ? o.dg.replace(/\D/g, '') : etVar(re) ? '' : null, metin = (o, re) => o ? o.dg : re && etVar(re) ? '' : null; // etiket var, kutu yok = boş; etiket de yok = okunamadı
  const TC = /^TC ?K(IMLIK)? ?NO$|^TCK NO$|^T C KIMLIK NO$/, VN = /^VERGI NO$|^VERGI NUMARASI$/;
  // cari kodu / ünvan etiketi okunamazsa kodun biçiminden (ES30861, EST23405), ünvan kodun hemen altındaki geniş kutudan
  const kA = bul(/^CARI KODU?$/) || K.find(o => /^(ES|EST|C|CH|M)\d{3,}$/i.test(o.dg)) || null;
  const uA = bul(/^UNVANI?$/) || (kA && K.filter(o => o !== kA && Math.abs(o.x - kA.x) <= 12 && o.y > kA.y + kA.h * 0.6 && o.y < kA.y + kA.h * 2.4 && o.w > kA.w * 2 && /\p{L}/u.test(o.dg)).sort((a, b) => a.y - b.y)[0]) || null;
  const AL = { tck: bul(TC), vergiNo: bul(VN), vergiDairesi: bul(/^VERGI DAIRESI$/), adi: bul(/^ADI$/), soyadi: bul(/^SOYADI$/), gsm: bul(/^GSM NO$/), tel: bul(/^TEL NO$/), eposta: bul(/^E ?POSTA ?1$/), adres: bul(/^ADRES ?1$/), adres2: bul(/^ADRES ?2$/), sehir: bul(/^SEHIR$/), ilce: bul(/^ILCE$/), mahalle: bul(/^MAHALLE$/), ozelKod: bul(/^OZEL KOD ?1$/), odeme: bul(/^ODEME PLANI ?\(?VADE\)?$|^ODEME PLANI/) };
  const AD = { tck: 'Tck No', vergiNo: 'Vergi No', vergiDairesi: 'Vergi Dairesi', adi: 'Adı', soyadi: 'Soyadı', gsm: 'Gsm No', tel: 'Tel No', eposta: 'E-Posta', adres: 'Adres-1', adres2: 'Adres-2', sehir: 'Şehir', ilce: 'İlçe', mahalle: 'Mahalle', ozelKod: 'Özel Kod-1', odeme: 'Ödeme Planı' };
  const isr = re => { const c = C.find(o => re.test(o.etN)); return c ? c.isaret : null; };
  const yer = (k, ad, a) => a ? { k, ad, deger: a.dg || '(boş)', x: a.x, y: a.y, w: a.w, h: a.h, tur: a.dg ? '' : 'bos', yan: 'sag' } : null;
  const r = { tck: rak(AL.tck, TC), vergiNo: rak(AL.vergiNo, VN), etiketTc: etVar(TC), etiketVergi: etVar(VN), unvan: metin(uA), kod: metin(kA), vergiDairesi: metin(AL.vergiDairesi, /^VERGI DAIRESI$/) };
  for (const k of ['adi', 'soyadi', 'gsm', 'tel', 'eposta', 'adres', 'adres2', 'sehir', 'ilce', 'mahalle', 'ozelKod']) r[k] = metin(AL[k]);
  r.sahis = isr(/^SAHIS SIRKETI$/); r.efatura = isr(/^E ?FATURA MUKELLEFI$/);
  r.yerler = [yer('kod', 'Cari kodu', kA), yer('unvan', 'Ünvan', uA)].concat(Object.keys(AL).map(k => yer(k, AD[k], AL[k])), C.filter(o => /^SAHIS SIRKETI$|^E ?FATURA MUKELLEFI$/.test(o.etN)).map(o => ({ k: 'isaret', ad: '', deger: o.isaret ? 'işaretli' : 'değil', x: o.x, y: o.y, w: o.w, h: o.h, tur: '' }))).filter(Boolean);
  return r;
}
// 11 haneli TC kimlik no algoritma kontrolü
function tcGecerli(t) {
  t = String(t || ''); if (!/^[1-9]\d{10}$/.test(t)) return false;
  const d = t.split('').map(Number), tek = d[0] + d[2] + d[4] + d[6] + d[8], cift = d[1] + d[3] + d[5] + d[7];
  return ((tek * 7 - cift) % 10 + 10) % 10 === d[9] && d.slice(0, 10).reduce((a, b) => a + b, 0) % 10 === d[10];
}
// Logo'da açık Cari Kart (cariAlanlar) ↔ siparişin fatura bilgileri. durum: ok | hata | baska (kart başka müşterinin) | bilinmez
function cariKontrol(a, s) {
  if (!a || !s) return null;
  const f = (s.ek && s.ek.fatura) || {}, rk = t => String(t || '').replace(/\D/g, '');
  const no = rk(f.vergiNo || s.vergiNo), tc = rk(f.tc), kisi = no.length === 11 ? no : tc.length === 11 ? tc : '', vkn = no.length === 10 ? no : '';
  const S = [], sat = (ad, logo, site, ok, not) => S.push({ ad, logo: logo == null ? null : logo, site, ok: logo == null ? null : ok, not: not || '' });
  const fAd = f.ad || s.faturaAd || '';
  let baska = false;
  if (a.unvan != null && fAd) { const ok = siparisAdlari(s).concat(fAd).some(x => adAyni(a.unvan, x)); sat('Ünvan', a.unvan, fAd, ok); baska = !ok; }
  if (vkn) sat('Vergi No', a.vergiNo, vkn, a.vergiNo === vkn, a.vergiNo && a.vergiNo !== vkn ? 'Vergi No farklı' : '');
  if (kisi) {
    sat('Tck No', a.tck, kisi, a.tck === kisi, tcGecerli(kisi) || kisi === '11111111111' ? '' : 'sitedeki 11 hane geçerli TC değil');
    if (a.vergiNo != null) sat('Vergi No', a.vergiNo, '(boş olmalı)', !a.vergiNo, a.vergiNo ? 'TC Vergi No alanına yazılmış: şirkete fatura kesilir' : '');
  }
  // iletişim ve adres: farkı gösterir, tek başına "düzelt" uyarısı vermez (hafif)
  const haf = (ad, logo, site, ok, not) => { if (logo == null || !site) return; S.push({ ad, logo, site, ok, not: ok ? '' : not || '', hafif: true }); };
  const son10 = t => String(t || '').replace(/\D/g, '').slice(-10), soz = t => norm(t).split(' ').filter(x => x.length > 2 && !/^(MAH|MAHALLE|MAHALLESI|CAD|CADDE|CADDESI|SOK|SOKAK|SOKAGI|APT|DAIRE|KAT|BLOK)$/.test(x));
  const tl10 = son10(f.tel || s.telefon);
  if (tl10.length === 10) haf('Telefon', a.gsm || a.tel, f.tel || s.telefon, [a.gsm, a.tel].some(t => son10(t) === tl10), 'Logo’da farklı ya da boş');
  haf('E-Posta', a.eposta, f.eposta, String(a.eposta || '').toLowerCase() === String(f.eposta || '').toLowerCase());
  haf('Şehir', a.sehir, f.il, norm(a.sehir) === norm(f.il)); haf('İlçe', a.ilce, f.ilce, norm(a.ilce) === norm(f.ilce));
  if (a.adres != null && f.adres) { const x = soz([a.adres, a.adres2, a.mahalle].filter(Boolean).join(' ')), y = soz(f.adres), n = y.filter(k => x.includes(k)).length; haf('Adres', a.adres, f.adres, y.length > 0 && n >= Math.ceil(y.length * 0.6), 'adres siteyle tutmuyor'); }
  if (vkn) haf('V. Dairesi', a.vergiDairesi, f.vergiDairesi, !!a.vergiDairesi && norm(a.vergiDairesi).split(' ')[0] === norm(f.vergiDairesi).split(' ')[0]);
  if (kisi && a.sahis === false) S.push({ ad: 'Şahıs Şirketi', logo: 'işaretli değil', site: 'TC ile fatura', ok: null, not: 'TC ile kesilen faturada genelde işaretli', hafif: true });
  if (!vkn && !kisi && a.tck === '11111111111') sat('Tck No', a.tck, '(sitede TC yok)', true); else if (!vkn && !kisi && (a.vergiNo || a.tck)) sat('Vergi/TC', a.vergiNo || a.tck, '(sitede yok)', null, 'sitede vergi/TC numarası girilmemiş');
  if (baska) for (let i = S.length - 1; i >= 0; i--) if (S[i].hafif) S.splice(i, 1);
  const durum = baska ? 'baska' : S.some(r => r.ok === false && !r.hafif) ? 'hata' : S.length && S.filter(r => r.ad !== 'Vergi/TC' && !r.hafif).every(r => r.ok) ? 'ok' : 'bilinmez';
  return { kod: a.kod || '', unvan: a.unvan || '', satir: S, durum };
}
// açık sekmelerden fiş seç: seçili fiş sekmesi; yoksa açık olan tek/son SIPARIS/FATURA/İRSALİYE sekmesi
function sekmeSec(v) {
  if (!v) return '';
  if (v.aktif) return v.aktif;
  const L = (v.sekmeler || []).filter(t => /^\s*(S[İI]PAR[İI][SŞ]|FATURA|[İI]RSAL[İI]YE)\s*-/i.test(String(t)));
  return L.length ? L[L.length - 1] : (v.sekme || '');
}
// ---- Ziraat tahsilatı (virman): faturadaki R → Tahsilat → Cari Tahsilat Formu → Kredi Kartı Tahsilatı ----
// Kural (kullanıcı, 25.12): Tarih = paranın geldiği gün (sipariş günü; Logo bugünü yazar), tutar = sipariş toplamı, banka Ziraat POS-ENSARSHOP, taksit TEK, açıklama ENSARSHOP.
const TH = { form: null, kart: null, no: '', iyi: null, z: 0, okuyor: 0, sonOku: 0, ms: 0, imza: '', dugme: '', baslik: '', log: 0 };
const TH_BANKA = 'ZİRAAT BANKASI POS HESABI-ENSARSHOP', TH_ACIK = 'ENSARSHOP';
function tahsilatAlan(v) {
  const kutu = (o, re) => { const k = o && o.K.find(x => x.etN && re.test(x.etN)); return k ? k.dg : null; };
  const f = v && v.form && v.form.ogeler ? formKutulari(v.form.ogeler) : null, c = v && v.kart && v.kart.ogeler ? formKutulari(v.kart.ogeler) : null;
  let form = null, kart = null;
  if (f) { const kod = f.ET.find(e => /^[A-Z]{1,5}\.?\d{3,}$/i.test(e.ad)), ad = kod && f.ET.filter(e => e !== kod && Math.abs(e.x - kod.x) < 12 && e.y > kod.y && e.y - kod.y < 60).sort((a, b) => a.y - b.y)[0]; form = { tarih: kutu(f, /^TARIH$/), kod: kod ? kod.ad.toUpperCase() : '', ad: ad ? ad.ad : '' }; }
  if (c) kart = { kod: String(kutu(c, /^CARI KODU$/) || '').toUpperCase(), tutar: kutu(c, /TUTARI$/), banka: kutu(c, /^BANKA ADI$/), taksit: kutu(c, /^TAKSIT SAYISI$/), aciklama: kutu(c, /^ACIKLAMA$/) };
  return { form, kart };
}
// açık form hangi siparişin: EST<no>, değilse virmanı girilmemiş Ziraat siparişleri içinde tek ad eşleşmesi
function tahsilatNo(a, S, z) {
  const kod = (a.form && a.form.kod) || (a.kart && a.kart.kod) || '', m = /^EST(\d{3,12})$/.exec(kod); if (m) return m[1];
  const ad = a.form && a.form.ad; if (!ad) return '';
  const L = Object.values(S).filter(s => s && s.no && !s.iptal && !s.virman && /^ORDER-/i.test(s.ref || '') && (s.ilk || 0) > z - 15 * 86400000 && siparisAdlari(s).some(x => adAyni(x, ad)));
  return L.length === 1 ? L[0].no : '';
}
function tahsilatSatir(s, form, kart) {
  const L = [], ek = (k, ad, logo, site, ok, kop) => L.push({ k, ad, logo: logo == null ? null : logo, site, ok, kop: kop || '' }), gun = tarihGun(s.tarih), top = tlSayi(s.tutar);
  if (form) { const g = form.tarih == null ? null : tarihGun(form.tarih); ek('tarih', 'Tarih', form.tarih, gun, g == null || !gun ? null : !form.tarih ? null : g === gun, gun); }
  if (kart) {
    const t = kart.tutar ? sayi(kart.tutar) : null, tk = +((/(\d+)\s*taksit/i.exec(s.odeme || '') || [])[1] || 1), n = norm(kart.banka || ''), tn = norm(kart.taksit || '');
    ek('tutar', 'Tutar', kart.tutar, top == null ? '' : tl(top), !t || top == null ? null : Math.abs(yuv(t - top)) < 0.01, top == null ? '' : Number.isInteger(top) ? String(top) : tl(top).replace(/\./g, ''));
    ek('banka', 'Banka', kart.banka, TH_BANKA, !n ? null : /ZIRAAT/.test(n) && /ENSARSHOP/.test(n));
    ek('taksit', 'Taksit', kart.taksit, tk > 1 ? String(tk) : 'TEK', !tn ? null : tk > 1 ? tn.includes(String(tk)) : /^TEK\b/.test(tn) || tn === '1');
    ek('aciklama', 'Açıklama', kart.aciklama, TH_ACIK, !norm(kart.aciklama || '') ? null : norm(kart.aciklama) === TH_ACIK, TH_ACIK);
  }
  return L;
}
function tahsilatKontrol(s) {
  if (!s || !/^ORDER-/i.test(s.ref || '')) return null;
  const z = Date.now(), taze = z - TH.z < 15000 && (TH.form || TH.kart), iyi = !!(TH.iyi && TH.iyi.no === String(s.no) && z - TH.iyi.z < 60 * 60000);
  if (taze && TH.no && TH.no !== String(s.no)) return { acik: '', baska: TH.no, satir: [], iyi };
  if (!taze || !TH.no) return { acik: '', satir: [], iyi };
  return { acik: TH.kart ? 'kart' : 'form', satir: tahsilatSatir(s, TH.form, TH.kart), iyi };
}
function kancaTahsilat(api, bas, z, cariAcik) {
  const fA = bas.some(t => /^Cari Tahsilat/i.test(t)), kA = bas.some(t => /^Kredi Kart[ıi] Tahsilat/i.test(t));
  const yay = () => { if (!cariAcik && api.cariBildir) api.cariBildir(null); }; // paneli tazeler
  if (fA || kA || TH.form) { const b = bas.filter(t => !/Logo Asistan/i.test(t)).join(' | '); if (b !== TH.baslik) { TH.baslik = b; if (TH.log++ < 200) api.log('tahsilat pencereleri: ' + (b || '(kapandı)')); } }
  if (!fA && !kA) { if (TH.form || TH.kart) { TH.form = TH.kart = null; TH.imza = ''; yay(); } return; }
  if (TH.okuyor && z - TH.okuyor < 5000) return;
  if (z - TH.sonOku < Math.max(650, TH.ms * 10)) return;
  TH.okuyor = TH.sonOku = z;
  if (!KC.s) { api.oku('oku', v => { TH.okuyor = 0; if (v && v.s) KC.s = v.s; }); return; } // eski okuyucu 'tahsilat' bilmez, yanıt sırası kayar: önce sürümünü öğren
  if (KC.s < 7) { TH.okuyor = 0; if (!TH.eski) { TH.eski = 1; api.log('tahsilat okunamıyor: okuyucu eski (' + KC.s + '), program yeniden açılınca'); } return; }
  api.oku('tahsilat', v => {
    TH.okuyor = 0; if (!v || v.hata) { if (TH.log++ < 200) api.log('tahsilat okuma: ' + ((v && v.hata) || 'yanıt yok')); return; }
    TH.ms = ((v.form && v.form.ms) || 0) + ((v.kart && v.kart.ms) || 0);
    const a = tahsilatAlan(v), S = api.siparisler(); TH.form = a.form; TH.kart = a.kart; TH.z = Date.now(); if (a.form || a.kart) TH.no = tahsilatNo(a, S, z);
    const s = S[TH.no];
    if (s && a.kart && a.kart.tutar != null) TH.iyi = a.form && tahsilatSatir(s, a.form, a.kart).every(x => x.ok) ? { no: String(s.no), z: Date.now() } : null;
    const im = JSON.stringify([a, TH.no]), dg = (v.dugme || []).map(x => x[0] + (x[1] ? '' : ' (kapalı)')).join(', ');
    // Kaydedildi mi (gerçek kayıt 25.12): F2'den sonra formda Kaydet kapanır, Yazdır açılır. Yalnız alanların hepsi doğru görüldüyse virman kendiliğinden işaretlenir
    { const D = v.dugme || [], kay = D.find(x => /Kaydet/i.test(x[0])), yaz = D.find(x => /Yazd[ıi]r/i.test(x[0]));
      if (a.form && kay && yaz) { if (kay[1] && !yaz[1]) TH.once = TH.no;
        else if (!kay[1] && yaz[1] && TH.once && TH.once === TH.no && s && !s.virman && /^ORDER-/i.test(s.ref || '') && TH.iyi && TH.iyi.no === String(s.no)) { TH.once = ''; api.isaretle(s.no, { virman: { z: Date.now(), oto: true } }); api.log('tahsilat kaydedildi: #' + s.no + ' virman girildi (otomatik)'); } } }
    if (dg !== TH.dugme) { TH.dugme = dg; if (TH.log++ < 200) api.log('tahsilat düğmeleri: ' + dg); }
    if (im !== TH.imza) { TH.imza = im; if (TH.log++ < 200) api.log('tahsilat okundu: #' + (TH.no || '?') + ' · ' + JSON.stringify({ tarih: a.form && a.form.tarih, tutar: a.kart && a.kart.tutar, banka: a.kart && a.kart.banka, taksit: a.kart && a.kart.taksit, aciklama: a.kart && a.kart.aciklama }) + ' · ' + TH.ms + ' ms'); yay(); }
  });
}
// Kanca: main her Logo başlık değişiminde ve 2 sn'de bir çağırır. api: {siparisler, isaretle, oku, log, bildir}. Logo'ya YAZMAZ.
const KC = { cariOnce: false, bilgiOnce: false, okuyor: 0, sonOku: 0, iyi: null, log: 0 };
function logParca(api, bas, metin) { const t = String(metin || ''); for (let i = 0; i < t.length && i < 24000; i += 1300) api.log(bas + (i ? ' (devam)' : '') + ': ' + t.slice(i, i + 1300)); }
function kanca(api, w, z) {
  const bas = (w || []).map(t => String(t).trim());
  kancaTahsilat(api, bas, z, bas.some(t => /^Cari Kart\b/i.test(t)));
  // fiş tablosu teşhisi: Logo açıkken 20 sn'de bir dene; bulunamazsa yapıyı günlüğe yaz (oturumda en çok 2 kez), bulununca sütunları yaz ve dur
  if (!KC.taniBitti && bas.some(t => /Logo Asistan/i.test(t)) && !KC.taniOkuyor && z - (KC.taniZ || 0) > 20000) {
    KC.taniZ = z; KC.taniOkuyor = true;
    api.oku('oku', v => {
      if (v && v.s) KC.s = v.s;
      if (!v || v.hata) { KC.taniOkuyor = false; return; }
      if (!v.yok) { KC.taniOkuyor = false; KC.taniBitti = true; api.log('fiş tablosu bulundu · sütunlar: ' + (v.sutun || []).join(' | ') + ' · ilk: ' + String((v.satir || [])[0] || '').slice(0, 200)); return; }
      if (!(v.s >= 2)) { KC.taniOkuyor = false; return; } // eski okuyucu 'tani' bilmez: program yeniden açılınca
      if ((KC.taniSay = (KC.taniSay || 0) + 1) > 2) { KC.taniOkuyor = false; KC.taniBitti = true; return; }
      api.oku('tani', t => { KC.taniOkuyor = false; logParca(api, 'fiş teşhis #' + KC.taniSay, JSON.stringify(t)); });
    });
  }
  const cariAcik = bas.some(t => /^Cari Kart\b/i.test(t));
  const bilgi = bas.some(t => /^B[İI]LG[İI]$/i.test(t));
  const S = api.siparisler();
  const bekleyen = Object.values(S).filter(s => s && s.vergiTc && s.vergiNo && !s.vergiTcCozuldu && !s.iptal && (s.ilk || 0) > z - 30 * 86400000);
  // kaydedildi: iyi durum görüldükten sonra (60 sn içinde) "BİLGİ" penceresi açıldı (Kaydet sonrası Logo'nun onayı)
  if (bilgi && !KC.bilgiOnce && KC.iyi && z - KC.iyi.z < 60000) {
    const s = S[KC.iyi.no];
    if (s && s.vergiTc && !s.vergiTcCozuldu) {
      api.isaretle(s.no, { vergiTcCozuldu: { z, tck: KC.iyi.tck } });
      api.log('vergi no=TC düzeltildi: #' + s.no + ' (Cari Kart Tck No alanında, Vergi No boş, kaydedildi)');
      api.bildir('#' + s.no + ' TC düzeltildi', (s.faturaAd || s.musteri || '') + "\nLogo Cari Kart'ta TC doğru alana yazıldı; uyarı kaldırıldı.");
    }
    KC.iyi = null;
  }
  KC.bilgiOnce = bilgi;
  if (!cariAcik) { if (KC.cariOnce && KC.iyi) KC.iyiKapandi = z; KC.cariOnce = false; if (KC.bildirildi && api.cariBildir) { api.cariBildir(null); KC.bildirildi = false; } return; }
  KC.acikOnce = KC.cariOnce; KC.cariOnce = true;
  if (!bekleyen.length && !api.cariBildir) return;
  if (KC.okuyor && z - KC.okuyor < 5000) return;
  if (KC.acikOnce && z - KC.sonOku < Math.max(650, (KC.ms || 0) * 10)) return; // ilk açılışta beklemez
  KC.okuyor = z; KC.sonOku = z;
  api.oku('cari', v => {
    KC.okuyor = 0; KC.ms = (v && v.ms) || 0;
    if (!v || v.hata || v.yok) { if (KC.log++ < 5) api.log('cari okuma: ' + (v && (v.hata || (v.yok ? 'pencere yok' : '')))); return; }
    const a = cariAlanlar(v.ogeler);
    if (api.gel && api.gel() && api.isaret) { const no = (/^EST(\d{4,9})$/i.exec(a.kod || '') || [])[1], s1 = no && S[no], ks = s1 ? cariKontrol(a, s1) : null, D = {}; ((ks && ks.satir) || []).forEach(x => { D[x.ad] = x.ok; });
      const E2 = { unvan: 'Ünvan', tck: 'Tck No', vergiNo: 'Vergi No', gsm: 'Telefon', eposta: 'E-Posta', adres: 'Adres', sehir: 'Şehir', ilce: 'İlçe', vergiDairesi: 'V. Dairesi' };
      api.isaret('cari', (a.yerler || []).map(y => { const ok = D[E2[y.k]]; return ok === true && y.tur !== 'bos' ? Object.assign({}, y, { tur: 'ok' }) : ok === false ? Object.assign({}, y, { tur: 'hata' }) : y; })); }
    if (api.cariBildir) { api.cariBildir(a); KC.bildirildi = true; }
    if (!bekleyen.length) return;
    if (KC.log++ < 5) api.log('cari okuma: Tck No=' + (a.tck == null ? '(etiket yok)' : a.tck || '(boş)') + ' Vergi No=' + (a.vergiNo == null ? '(etiket yok)' : a.vergiNo || '(boş)') + ' · ' + (v.ogeler || []).length + ' öğe ' + (v.ms || 0) + ' ms'
      + (KC.log <= 2 ? ' · ' + (v.ogeler || []).slice(0, 60).map(o => o[0] + ':' + String(o[1]).slice(0, 20) + '=' + String(o[2]).slice(0, 20)).join(' | ') : ''));
    const s = a.tck && a.tck.length === 11 ? bekleyen.find(x => x.vergiNo === a.tck) : null;
    // doğru: bu siparişin 11 haneli numarası Tck No'da, Vergi No boş (ya da başka bir şey değil aynı numara değil)
    if (a.vergiNo === null && !KC.vergiTani) { KC.vergiTani = 1; logParca(api, 'cari teşhis (Vergi No etiketi yok)', JSON.stringify((v.ogeler || []).filter(o => /vergi|tck|tc /i.test(String(o[1]) + ' ' + String(o[2])) || o[0] !== 41).slice(0, 120))); }
    // Vergi No etiketi okunamıyorsa (Logo'da görünmüyor) yalnız Tck No'ya bakılır; okunabiliyorsa boş olmalı
    KC.iyi = s && (a.vergiNo === null || (!a.vergiNo && a.vergiNo !== a.tck)) ? { no: s.no, tck: a.tck, z: Date.now() } : null;
  });
}

module.exports = { siteHesap, tahsilatAlan, tahsilatNo, tahsilatSatir, tahsilatKontrol, formKutulari, fisForm, fisKontrol, fisKutular, hucreKutular, satirKdv, cariKontrol, tcGecerli, sekmeSec, unvanSoz, kanca, cariAlanlar, panelOzet, fisHesap, fisSatirlari, sayi, tarihGun, cozumle, adim, adimEski, sekmeCoz, siparisBul, norm, SURE, fisCoz, adAyni, panelSiparis, logoFirma, logoAciklama, tlSayi };
