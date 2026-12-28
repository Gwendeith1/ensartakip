// Trendyol: sipariş takibi, fiyat hesabı, site ↔ Trendyol fiyat/stok farkı (saf; arayüz paketiyle güncellenir, main.js arayuzDosya ile yükler).
// Uzantı (uzanti/trendyol.js) partner.trendyol.com'da yalnızca OKUR; burası kaydı tutar, hesabı yapar. Trendyol'a hiçbir şey yazılmaz.
const GUN = 86400000;
// Trendyol anlaşmalı Aras tarifesi, TL, KDV HARİÇ, 10.08.2026 (resmi PDF; 1 desi panelin hesaplayıcısında 28.12.2026'da doğrulandı: 88,96)
const ARAS = [88.96, 88.96, 88.96, 100.84, 109.90, 117.85, 128.39, 136.17, 145.27, 153.60, 164.23, 173.09, 179.47, 187.61, 194.84, 202.03, 213.36, 224.62, 235.95, 247.24, 252.09, 264.80, 276.40, 287.97, 298.26, 308.50, 322.85, 335.94, 347.66, 361.09, 371.34, 383.12, 394.90, 406.68, 418.46, 430.24, 442.02, 453.80, 465.58, 477.36, 489.14, 500.92, 512.70, 524.48, 536.26, 548.04, 559.82, 571.60, 583.38, 595.17, 606.95];
const TARIFE_TARIH = '10.08.2026', KDV = 1.2;
// barem desteği (≤10 desi, sepet < 350 TL), KDV hariç. 1: termin 1 gün/etiketli ve zamanında veren, 2: diğerleri
const BAREM = { 1: [48.33, 79.16], 2: [80.83, 86.24] };
const AYAR = { barem: 2, hizmet: 13.19 }; // hizmet bedeli 10,99 + KDV
const yuv = n => Math.round(n * 100) / 100;
const sayi = t => { t = String(t == null ? '' : t).replace(/[^\d.,]/g, ''); if (!t) return NaN; if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ''); return parseFloat(t); };
const kodN = k => String(k || '').toLocaleUpperCase('tr').replace(/İ/g, 'I').replace(/[^A-Z0-9]/g, '');

/* ---------------- fiyat ---------------- */
function desiUcret(desi) { const d = Math.max(0, Math.ceil((+desi || 0) - 1e-9)); return d < ARAS.length ? ARAS[d] : null; }
// satış fiyatına göre KDV dahil kargo; tarifede yoksa null
function kargo(fiyat, desi, ay) {
  const a = Object.assign({}, AYAR, ay || {});
  if ((+desi || 0) <= 10 && fiyat < 350) return yuv(BAREM[a.barem === 1 ? 1 : 2][fiyat < 200 ? 0 : 1] * KDV);
  const u = desiUcret(desi); return u == null ? null : yuv(u * KDV);
}
// bu fiyata satınca komisyon, kargo ve hizmet bedelinden sonra kalan
function kalan(fiyat, kom, desi, ay) {
  const a = Object.assign({}, AYAR, ay || {}), k = kargo(fiyat, desi, a);
  if (!(fiyat > 0) || !(kom >= 0 && kom < 90) || k == null) return null;
  const komTl = yuv(fiyat * kom / 100); return { fiyat, komTl, kargo: k, hizmet: a.hizmet, kalan: yuv(fiyat - komTl - k - a.hizmet) };
}
// elde en az `site` kalacak en düşük tam liralık fiyat. Kargo fiyat aralığına bağlı olduğu için aralıklar tek tek denenir.
function hesap(site, kom, desi, ay) {
  if (!(site > 0) || !(kom >= 0 && kom < 90)) return null;
  const a = Object.assign({}, AYAR, ay || {});
  for (const [alt, ust] of (+desi || 0) <= 10 ? [[1, 199], [200, 349], [350, Infinity]] : [[1, Infinity]]) {
    const k = kargo(alt, desi, a); if (k == null) return null;
    const p = Math.max(alt, Math.ceil((site + k + a.hizmet) / (1 - kom / 100) - 1e-6));
    if (p <= ust) return kalan(p, kom, desi, a);
  }
  return null;
}

/* ---------------- EnsarShop sayfaları ---------------- */
const meta = (h, ad) => { const m = (h.match(/<meta\b[^>]*>/gi) || []).find(x => new RegExp('itemprop=["\']' + ad + '["\']', 'i').test(x)); return m ? ((/content=["']([^"']*)/i.exec(m) || [])[1] || '').trim() : ''; };
function siteOku(html, stokOku) {
  const h = String(html || ''), s = stokOku(h), f = /class=["'][^"']*product-price-new[^"']*["'][^>]*>\s*([\d.,]+)\s*TL/i.exec(h) || /class=["']product-price["'][^>]*>\s*([\d.,]+)\s*TL/i.exec(h);
  const fiyat = f ? sayi(f[1]) : NaN;
  return { ad: s.ad || '', fiyat: fiyat > 0 ? fiyat : null, stok: s.durum === 'bilinmez' ? null : s.stok, gtin: meta(h, 'gtin13'), kod: meta(h, 'productID').replace(/^isbn:/i, '') };
}
const linkler = html => [...new Set([...String(html || '').matchAll(/href=["']([^"']*\/urun\/[^"'?#]+)/gi)].map(m => 'https://www.ensarshop.com' + m[1].replace(/^https?:\/\/[^/]+/i, '')))];
// ürünü sitede aramak için kullanılacak anahtarlar: gerçek barkod, stok kodu, model kodu, addaki kod
function anahtarlar(u) {
  const L = [], ek = k => { k = String(k || '').trim(); if (k && !L.some(x => kodN(x) === kodN(k))) L.push(k); };
  if (/^\d{8,14}$/.test(u.barkod || '')) ek(u.barkod);
  for (const k of [u.stokKodu, u.model]) if (k && !/^merchantsku$/i.test(k) && /\d{4,}/.test(k) && k.length <= 24 && !/[a-zçğıöşü]{4,}-/i.test(k)) ek(k);
  for (const m of String(u.ad || '').matchAll(/\b[A-ZÇĞİÖŞÜ]{0,4}-?\d{5,}[A-Z0-9.]*\b/gi)) ek(m[0].replace(/-/g, ''));
  return L.slice(0, 4);
}
// bulunan sayfa gerçekten bu ürün mü? 'barkod' | 'kod' | ''
function ayniMi(u, s) {
  if (s.gtin && /^\d{8,14}$/.test(u.barkod || '')) return s.gtin.replace(/^0+/, '') === u.barkod.replace(/^0+/, '') ? 'barkod' : '';
  const sk = kodN(s.kod), sr = sk.replace(/\D/g, ''); if (!sk) return '';
  return anahtarlar(u).some(k => kodN(k) === sk || (sr.length >= 6 && kodN(k).replace(/\D/g, '') === sr)) ? 'kod' : '';
}

/* ---------------- kayıt ---------------- */
const SIRA = { yeni: 1, isleme: 2, tasima: 3, teslim: 4 };
const bos = () => ({ sip: {}, urun: {}, okuma: {}, ayar: {}, son: 0, deneme: 0, hatirlat: '' });
const duzelt = S => { const b = bos(); if (!S || typeof S !== 'object') return b; for (const k in b) if (S[k] == null) S[k] = b[k]; return S; };
const kes = (t, n) => String(t == null ? '' : t).replace(/\s+/g, ' ').trim().slice(0, n);
const gunIso = z => { const d = new Date(z); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const tarihZ = t => { const m = /(\d{1,2})\.(\d{1,2})\.(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/.exec(t || ''); return m ? new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0)).getTime() : 0; };

function sipIsle(S, o, z) {
  const durum = SIRA[o.sekme] ? o.sekme : ''; if (!durum || !Array.isArray(o.l)) return 0;
  const goz = +o.gz && +o.gz <= z + 60000 ? +o.gz : z, gor = new Set(); let n = 0;
  for (const p of o.l.slice(0, 200)) {
    const pk = String(p.paket || '').replace(/\D/g, ''); if (pk.length < 6) continue; gor.add(pk); n++;
    const s = S.sip[pk] || (S.sip[pk] = { paket: pk, ilk: z });
    if ((SIRA[s.durum] || 0) <= SIRA[durum]) { if (s.durum !== durum) { s.durum = durum; s.durumZ = z; } delete s.kayip; }
    s.z = Math.max(s.z || 0, goz);
    Object.assign(s, { no: kes(p.no, 20).replace(/\D/g, ''), alici: kes(p.alici, 80), tarih: tarihZ(p.tarih) || s.tarih || 0, tutar: sayi(p.tutar) || s.tutar || 0, kargo: kes(p.kargo, 40), kargoNo: kes(p.kargoNo, 30), kurumsal: !!p.kurumsal, mesaj: !!p.mesaj });
    if (p.fatura === true || p.fatura === false) s.fatura = p.fatura;
    if (Array.isArray(p.kalem) && p.kalem.length) s.kalem = p.kalem.slice(0, 20).map(k => ({ ad: kes(k.ad, 160), adet: +k.adet || 1, stok: /^merchantSku$/i.test(k.stok || '') ? '' : kes(k.stok, 40), barkod: kes(k.barkod, 40), fiyat: sayi(k.fiyat) || 0 }));
    if (+p.gec > 0) { s.gec = +p.gec; s.son = z - p.gec * GUN; } else if (+p.kalanDk >= 0 && p.kalanDk != null) { delete s.gec; s.son = z + p.kalanDk * 60000; }
    // gerçekleşen desi: tek ürünlü pakette o ürünün desisi öğrenilir
    if (+p.desi > 0) { s.desi = +p.desi; const k = s.kalem || []; if (k.length === 1 && k[0].adet === 1 && k[0].barkod) { const u = S.urun[k[0].barkod]; (S.desi ||= {})[k[0].barkod] = +p.desi; if (u && !u.desiEl) u.desi = +p.desi; } }
  }
  S.okuma[durum] = { z, n, tam: !!o.tam };
  // sekmenin tamamı okundu: burada olması gerekip görünmeyen paket kargoya verilmiş ya da iptal edilmiştir
  if (o.tam) for (const s of Object.values(S.sip)) if (s.durum === durum && !gor.has(s.paket) && (s.z || 0) <= goz && SIRA[durum] < 3) s.kayip = s.kayip || z;
  for (const k in S.sip) if ((S.sip[k].z || 0) < z - 60 * GUN) delete S.sip[k];
  return n;
}
function etiket(S, paket, z) { const s = S.sip[String(paket || '').replace(/\D/g, '')]; if (!s) return null; (s.etiket ||= []).push(z); s.etiket = s.etiket.slice(-10); return s; }

function urunIsle(S, L, z) {
  let n = 0;
  for (const p of (L || []).slice(0, 200)) {
    const b = kes(p.barkod, 40), f = sayi(p.fiyat); if (!b || !(f > 0)) continue; n++;
    const u = S.urun[b] || (S.urun[b] = { barkod: b, ilk: z }), eski = u.fiyat;
    const kom = sayi(String(p.kom || '').replace('.', ',')), st = parseInt(String(p.stok || '').replace(/\D/g, ''), 10);
    Object.assign(u, { ad: kes(p.ad, 200), model: kes(p.model, 80), stokKodu: kes(p.stokKodu, 40), fiyat: f, stok: isFinite(st) ? st : null, kom: isFinite(kom) ? kom : u.kom, buybox: sayi(p.buybox) || 0, buyboxSira: +p.sira || 0, z });
    if (u.desi == null) u.desi = (S.desi || {})[b] || 1;
    if (eski != null && eski !== f && u.site && u.site.fiyat) u.baz = { site: u.site.fiyat, fiyat: f, z }; // Trendyol fiyatı elle değişti: yeni başlangıç
    uyariKur(u, z);
  }
  S.okuma.urun = { z, n }; return n;
}
// site ile Trendyol arasındaki fark: fiyat yalnız SİTE fiyatı değişince uyarır (iki fiyat zaten baştan farklı olabilir)
function uyariKur(u, z) {
  const s = u.site; if (!s) return;
  if (s.fiyat && !u.baz) u.baz = { site: s.fiyat, fiyat: u.fiyat, z };
  if (s.fiyat && u.baz && Math.abs(s.fiyat - u.baz.site) >= 0.01) { if (!u.degisti || u.degisti.yeni !== s.fiyat) u.degisti = { eski: u.baz.site, yeni: s.fiyat, z }; } else if (s.fiyat) delete u.degisti;
  if (s.stok === 0 && u.stok > 0) { if (!u.bitti) u.bitti = { z }; } else if (s.stok != null) delete u.bitti;
}
function siteIsle(u, r, z) {
  if (r.hata) { u.site = Object.assign({}, u.site || {}, { hata: r.hata, hataZ: z }); return; }
  const e = u.site || {}; u.site = { ad: r.ad || e.ad || '', fiyat: r.fiyat || e.fiyat || null, stok: r.stok != null ? r.stok : e.stok != null ? e.stok : null, kod: r.kod, gtin: r.gtin, z };
  if (!r.fiyat) u.site.hata = 'sayfada fiyat okunamadı'; else if (r.stok == null) u.site.hata = 'sayfada stok okunamadı';
  uyariKur(u, z);
}
// bildirilmemiş uyarılar tek bildirimde; aynı uyarı bir kez
function bildirimler(S) {
  const F = [], B = [];
  for (const u of Object.values(S.urun)) { if (u.gizli) continue; if (u.degisti && !u.degisti.bild) { u.degisti.bild = true; F.push(u); } if (u.bitti && !u.bitti.bild) { u.bitti.bild = true; B.push(u); } }
  const tl = n => Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), kisa = u => (u.site.kod || u.ad).slice(0, 40), O = [];
  if (B.length) O.push({ baslik: B.length === 1 ? 'Sitede bitti, Trendyol\'da hâlâ satışta' : B.length + ' ürün sitede bitti, Trendyol\'da hâlâ satışta', metin: B.slice(0, 3).map(u => kisa(u) + ': Trendyol\'da ' + u.stok + ' adet görünüyor').join('\n'), gid: 'trendyol', kalici: true });
  if (F.length) O.push({ baslik: F.length === 1 ? 'Site fiyatı değişti, Trendyol\'a bak' : F.length + ' ürünün site fiyatı değişti, Trendyol\'a bak', metin: F.slice(0, 3).map(u => kisa(u) + ': ' + tl(u.degisti.eski) + ' → ' + tl(u.degisti.yeni)).join('\n'), gid: 'trendyol' });
  return O;
}

/* ---------------- arayüz / uzantı özeti ---------------- */
const acik = s => (s.durum === 'yeni' || s.durum === 'isleme') && !s.kayip && !s.elleGitti;
// bir sonraki iş gününün kuryesi (hafta içi 16:00, Cmt 12:00, Pazar yok): süresi ondan önce dolan paket bugünkü kuryeye verilmeli
function sonrakiKurye(z) { const d = new Date(z); do { d.setDate(d.getDate() + 1); } while (d.getDay() === 0); d.setHours(d.getDay() === 6 ? 12 : 16, 0, 0, 0); return d.getTime(); }
function sure(s, z) { if (!s.son || !acik(s)) return ''; return s.son <= z ? 'gecikti' : s.son < sonrakiKurye(z) ? 'bugun' : ''; }
function urunOzet(u, ay) { const s = u.site || {}; return Object.assign({}, u, { simdi: kalan(u.fiyat, u.kom, u.desi, ay), oneri: s.fiyat ? hesap(s.fiyat, u.kom, u.desi, ay) : null, stokFazla: s.stok != null && u.stok > s.stok }); }
function ozet(S, z) {
  const L = Object.values(S.sip).map(s => Object.assign({}, s, { acik: acik(s), sure: sure(s, z), sonGec: s.son && s.son <= z ? Math.max(1, Math.floor((z - s.son) / GUN)) : 0 })), A = L.filter(s => s.acik);
  const U = Object.values(S.urun).filter(u => !u.gizli).map(u => urunOzet(u, S.ayar));
  return { sip: L.sort((a, b) => (b.tarih || 0) - (a.tarih || 0)), urun: U, okuma: S.okuma, ayar: Object.assign({}, AYAR, S.ayar), son: S.son, tarife: TARIFE_TARIH,
    say: { acik: A.length, gecikti: A.filter(s => s.sure === 'gecikti').length, bugun: A.filter(s => s.sure === 'bugun').length, fatura: L.filter(s => s.fatura === false && !s.kayip && !s.elleGitti).length, etiketsiz: A.filter(s => !(s.etiket || []).length).length, fiyat: U.filter(u => u.degisti).length, bitti: U.filter(u => u.bitti).length } };
}
// kurye hatırlatması: hafta içi 14:00–15:30, Cmt 10:30–11:30, günde bir. Bilgi son bakıştan; bakış saati yazılır.
function hatirlat(S, z) {
  const d = new Date(z), g = d.getDay(), dk = d.getHours() * 60 + d.getMinutes(), [a, b] = g === 6 ? [630, 690] : [840, 930];
  if (g === 0 || dk < a || dk >= b || S.hatirlat === gunIso(z)) return null; S.hatirlat = gunIso(z);
  const o = ozet(S, z), L = o.sip.filter(s => s.sure).sort((x, y) => x.son - y.son); if (!L.length) return null;
  const son = Math.max(0, ...['yeni', 'isleme'].map(k => (S.okuma[k] || {}).z || 0)), sd = new Date(son);
  return { baslik: 'Trendyol: ' + [o.say.gecikti && o.say.gecikti + ' sipariş gecikmiş', o.say.bugun && o.say.bugun + ' sipariş bugün gitmeli'].filter(Boolean).join(', '), metin: L.slice(0, 2).map(s => '#' + s.no + ' ' + (s.alici || '').split(' ')[0] + (s.sure === 'gecikti' ? ', ' + s.sonGec + ' gün gecikti' : '')).join('\n') + '\nTrendyol\'a son bakış: ' + (gunIso(son) === gunIso(z) ? 'bugün ' : sd.getDate() + '.' + (sd.getMonth() + 1) + ' ') + String(sd.getHours()).padStart(2, '0') + ':' + String(sd.getMinutes()).padStart(2, '0'), gid: 'trendyol' };
}
// arayüz komutları (main.js tek kanaldan geçirir; yeni komut kurulum istemez)
function komut(S, ad, v, z) {
  const u = v && v.barkod ? S.urun[v.barkod] : null, s = v && v.paket ? S.sip[v.paket] : null;
  if (ad === 'guncelledim' && u && u.site) { u.baz = { site: u.site.fiyat, fiyat: u.fiyat, z }; delete u.degisti; }
  if (ad === 'desi' && u) { const d = sayi(v.desi); if (d > 0 && d < 1000) { u.desi = d; u.desiEl = true; } }
  if (ad === 'gizle' && u) u.gizli = true;
  if (ad === 'gitti' && s) { if (v.v) s.elleGitti = z; else delete s.elleGitti; }
  if (ad === 'etiket' && s) etiket(S, s.paket, z);
  if (ad === 'ayar' && v) { if (v.barem === 1 || v.barem === 2) S.ayar.barem = v.barem; if (v.hizmet != null && sayi(v.hizmet) >= 0) S.ayar.hizmet = sayi(v.hizmet); }
  if (ad === 'hesap' && v) { const f = sayi(v.fiyat), k = sayi(v.kom), d = sayi(v.desi) || 1; return { hesap: hesap(f, k, d, S.ayar) }; }
  return null;
}
// uzantıdan gelen okuma → uzantının köşe panelinde göstereceği kısa bilgi
function gelen(S, o, z) {
  if (o.tur === 'ozet') return { ok: false, say: ozet(S, z).say }; // uzantı penceresi: yalnız sayılar, kayıt yazılmaz
  if (o.tur === 'siparis') sipIsle(S, o, z); else if (o.tur === 'urun') urunIsle(S, o.l, z); else if (o.tur === 'etiket') etiket(S, o.paket, z); else return { ok: false };
  const x = ozet(S, z), P = new Set((o.l || []).map(p => String(p.paket || p.barkod || '')));
  return { ok: true, say: x.say, sip: x.sip.filter(s => P.has(s.paket) || s.paket === String(o.paket || '')).map(s => ({ paket: s.paket, no: s.no, sure: s.sure, sonGec: s.sonGec, etiket: (s.etiket || []).slice(-1)[0] || 0, fatura: s.fatura })),
    urun: x.urun.filter(u => P.has(u.barkod)).map(u => ({ barkod: u.barkod, ad: u.ad, fiyat: u.fiyat, stok: u.stok, kom: u.kom, desi: u.desi, site: u.site ? { fiyat: u.site.fiyat, stok: u.site.stok, kod: u.site.kod } : null, simdi: u.simdi, oneri: u.oneri, degisti: u.degisti || null, bitti: !!u.bitti, bulunamadi: !!u.aramaZ && !u.url })) };
}
// bakılacak ürünler: linki olanlar + henüz aranmamış (ya da 3 gün önce bulunamamış) olanlar
const bakilacak = (S, z, yalnizYeni) => Object.values(S.urun).filter(u => !u.gizli && (u.url ? !yalnizYeni || !u.site : z - (u.aramaZ || 0) > 3 * GUN));
module.exports = { ARAS, BAREM, AYAR, TARIFE_TARIH, sayi, kargo, kalan, hesap, siteOku, linkler, anahtarlar, ayniMi, bos, duzelt, sipIsle, urunIsle, siteIsle, bildirimler, ozet, hatirlat, komut, gelen, bakilacak };
