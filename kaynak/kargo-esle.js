'use strict';
// Kargo eşleştirme: kargo firmasının gönderi listesini (alıcı adı + tarih + şehir) programdaki siparişlerle eşleştirir.
// Saf fonksiyonlar; main.js kullanır, testler doğrudan çağırır.

const TR = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
const norm = t => String(t || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, c => TR[c]).replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
// şirket adlarındaki genel kelimeler eşleşme kanıtı sayılmaz
const GENEL = new Set('ve san sanayi tic ticaret ltd sti sirketi sirket as anonim limited ins insaat muh muhendislik teknoloji elektrik elektronik hirdavat makina makine otomotiv gida pazarlama paz dis ithalat ihracat tekstil enerji yapi malzeme malzemeleri ticaretlimited sanayii ltdsti co ve mahallesi mahalle mah sokak sokagi sk cadde caddesi cad bulvari bulvar blok kat daire no sitesi site apt apartmani turkiye merkez koy'.split(' '));
const KELIME_ON = new Map();
const kelimeler = t => { const a = String(t || ''); let v = KELIME_ON.get(a); if (!v) { if (KELIME_ON.size > 20000) KELIME_ON.clear(); v = norm(a).split(' ').filter(k => k.length >= 2 && !GENEL.has(k)); KELIME_ON.set(a, v); } return v; };
const pad = n => String(n).padStart(2, '0');
const isoGun = z => { const d = new Date(z); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const isoDate = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d, 12); };
// Pazar çalışılmıyor
function isGunuEkle(iso, n) { const d = isoDate(iso); let k = Math.abs(n); const y = n < 0 ? -1 : 1; while (k > 0) { d.setDate(d.getDate() + y); if (d.getDay() !== 0) k--; } return isoGun(d); }
const FARK_ON = new Map();
function isGunuFark(a, b) { const an = a + '|' + b; let v = FARK_ON.get(an); if (v === undefined) { if (FARK_ON.size > 20000) FARK_ON.clear(); v = isGunuFark0(a, b); FARK_ON.set(an, v); } return v; }
function isGunuFark0(a, b) { // b - a, iş günü olarak
  if (a === b) return 0;
  const y = a < b ? 1 : -1; let n = 0, g = a;
  while (g !== b && Math.abs(n) < 60) { g = isGunuEkle(g, y); n += y; }
  return n;
}
// "04/12/2026", "4.12.2026", "7/12/2026" → 2026-12-04 (gün/ay/yıl)
function tarihIso(t) { const m = /(\d{1,2})[./-](\d{1,2})[./-](\d{4})/.exec(String(t || '')); return m ? m[3] + '-' + pad(+m[2]) + '-' + pad(+m[1]) : ''; }

// harf hatası toleransı: kısa kelimede 1, uzun (7+) kelimede 2 harf farkı (yer değiştirme dahil) aynı sayılır
function harfFarki(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i].concat(Array(b.length).fill(0)));
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    const m = a[i - 1] === b[j - 1] ? 0 : 1;
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + m);
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
const KEL_ON = new Map();
const ayniKelime = (a, b) => {
  if (a === b) return true;
  const m = Math.min(a.length, b.length); if (m < 4 || Math.abs(a.length - b.length) > 2) return false;
  const an = a < b ? a + '|' + b : b + '|' + a; let v = KEL_ON.get(an);
  if (v === undefined) { if (KEL_ON.size > 50000) KEL_ON.clear(); v = harfFarki(a, b) <= (m >= 7 ? 2 : 1); KEL_ON.set(an, v); }
  return v;
};
const icinde = (k, L) => L.some(x => ayniKelime(k, x));

// iki ad arasındaki benzerlik: 3 = aynı kişi, 2 = büyük olasılık, 1 = yalnızca soyad, 0 = farklı
const AD_ON = new Map();
function adPuan(a, b) {
  if (!a || !b) return 0;
  const an = String(a) + '\u0001' + String(b); let v = AD_ON.get(an);
  if (v === undefined) { if (AD_ON.size > 50000) AD_ON.clear(); v = adPuan0(a, b); AD_ON.set(an, v); }
  return v;
}
// iki kelimelik kişi adında genel kelime soyad olabilir ("Fahreddin Şan": san ≠ sanayi): o zaman kelimeyi atma
const kelimelerAd = t => { const k = kelimeler(t); if (k.length !== 1) return k; const h = norm(t).split(' ').filter(x => x.length >= 2); return h.length === 2 ? h : k; };
// şirket ünvanı: kargo firması ünvanı kısaltıp başka iş adıyla yazabiliyor ("AGT KAFETERYA ... LTD ŞTİ" → "AGT KAFE RESTAURANT")
const SIRKET = /(^| )(ltd|sti|limited|sirketi|a s|anonim|ticaret|tic|san|sanayi)( |$)/;
const onekAyni = (x, y) => { const k = x.length <= y.length ? x : y, u = k === x ? y : x; return k.length >= 4 && u.startsWith(k); };
function sirketPuan(a, b) {
  if (!SIRKET.test(norm(a)) && !SIRKET.test(norm(b))) return 0;
  const A = kelimeler(a), B = kelimeler(b);
  // "DENEMEGRUP ELEKTRONİK MEDİKAL LTD" ↔ "DENEME ELEKTRONİK": ilk kelime ötekinin başı (≥5 harf) ve iş kolu kelimesi ortaksa büyük olasılık
  if (A.length && B.length && !ayniKelime(A[0], B[0]) && Math.min(A[0].length, B[0].length) >= 5 && onekAyni(A[0], B[0])) {
    const ham = t => norm(t).split(' ').filter(k => k.length >= 4 && !/^(limited|sirketi|sirket|anonim|sanayi|ticaret)$/.test(k)).slice(1), x = ham(a), y = ham(b);
    return x.some(k => y.includes(k)) ? 2 : 1;
  }
  if (!A.length || !B.length || A[0].length < 3 || !ayniKelime(A[0], B[0])) return 0; // ünvanın ilk ayırt edici kelimesi aynı olmalı
  const ek = A.slice(1).some(x => B.slice(1).some(y => ayniKelime(x, y) || onekAyni(x, y)));
  return ek ? 3 : 2;
}
// boşluksuz karşılaştırma: "Mete Han Yıldırım" = "METEHAN YILDIRIM" (harf hatası toleransı yok, birebir)
const bitisik = t => norm(t).replace(/[^a-z0-9]/g, '');
// kısa soyadda tek harf hatası: ad birebir aynı, soyad aynı uzunlukta ve 1 harf farklı ("Ünal Dik" ↔ "ÜNAL DİL") → büyük olasılık (2), asla tek başına 'emin' değil
function harfHatasiPuan(a, b) {
  const A = norm(a).split(' ').filter(Boolean), B = norm(b).split(' ').filter(Boolean);
  if (A.length < 2 || B.length < 2 || A[0] !== B[0] || A[0].length < 3) return 0;
  const x = A[A.length - 1], y = B[B.length - 1];
  return x.length >= 3 && x.length === y.length && x !== y && harfFarki(x, y) === 1 ? 2 : 0;
}
function adPuan0(a, b) {
  let p = Math.max(adPuan1(kelimeler(a), kelimeler(b)), sirketPuan(a, b));
  if (p < 3) { const x = bitisik(a), y = bitisik(b); if (x.length >= 6 && x === y) p = 3; }
  if (p < 2) p = Math.max(p, harfHatasiPuan(a, b));
  if (p >= 3) return p;
  const A = kelimelerAd(a), B = kelimelerAd(b);
  return A.length === kelimeler(a).length && B.length === kelimeler(b).length ? p : Math.max(p, adPuan1(A, B));
}
function adPuan1(A, B) {
  if (!A.length || !B.length) return 0;
  const ortak = A.filter(k => icinde(k, B)).length;
  if (!ortak) return 0;
  const kisa = A.length <= B.length ? A : B, uzun = kisa === A ? B : A;
  const soyad = ayniKelime(A[A.length - 1], B[B.length - 1]);
  if (kisa.length >= 2 && kisa.every(k => icinde(k, uzun))) return 3; // "Can Akkaya" ⊂ "Abdullah Can Akkaya"
  if (soyad && ortak >= 2) return 3;
  if (ortak >= 2) return 2;
  if (soyad) return 1;
  return 0;
}

// IdeaSoft sipariş tarihi: "07 Ara 04:30" (liste) ya da "07/12/2026 04:30:02" (detay) → {gun, saat}
const AY = { oca: 1, sub: 2, mar: 3, nis: 4, may: 5, haz: 6, tem: 7, agu: 8, eyl: 9, eki: 10, kas: 11, ara: 12 };
function siparisTarihi(t, simdi) {
  t = String(t || '');
  // "07/12/2026 04:30:02" (detay), "09.01.23 23:07" (liste, geçmiş yıl): iki haneli yıl da yıldır
  let m = /(?:^|\D)(\d{1,2})[./](\d{1,2})[./](\d{4}|\d{2})(?!\d)(?:\D+(\d{1,2}):(\d{2}))?/.exec(t);
  if (m && +m[2] >= 1 && +m[2] <= 12) return { gun: (m[3].length === 2 ? '20' + m[3] : m[3]) + '-' + pad(+m[2]) + '-' + pad(+m[1]), saat: m[4] ? +m[4] : 0 };
  m = /(\d{4})-(\d{2})-(\d{2})(?:\D+(\d{1,2}):)?/.exec(t); if (m) return { gun: m[1] + '-' + m[2] + '-' + m[3], saat: m[4] ? +m[4] : 0 };
  m = /(\d{1,2})\s+([a-zçğıöşü]{3})[a-zçğıöşü]*\s*(\d{4})?\D*(\d{1,2})?:?(\d{2})?/i.exec(t.toLocaleLowerCase('tr'));
  if (m) {
    const ay = AY[norm(m[2])]; if (!ay) return null;
    let y = +m[3] || 0; if (!y) { const b = new Date(simdi || Date.now()), yarin = isoGun(b.getTime() + 2 * 86400000); y = b.getFullYear(); if (y + '-' + pad(ay) + '-' + pad(+m[1]) > yarin) y--; } // yıl yazmıyorsa: gelecekte kalıyorsa geçen yıl
    return { gun: y + '-' + pad(ay) + '-' + pad(+m[1]), saat: m[4] ? +m[4] : 0 };
  }
  return null;
}

// kargo kesim saati: hafta içi 15:00, cumartesi 12:00 (kurye öğlen gelir), pazar kapalı → sonrası ertesi iş günü
const kesimSonrasi = (gunIso, saat) => { const g = isoDate(gunIso).getDay(); return g === 0 || (g === 6 && saat >= 12) || saat >= 15; };

// siparişin kargoya verilmesi beklenen gün: kargo çıktısının alındığı gün; 15:00'ten sonra hazırlandıysa sonraki iş günü
function gonderiGunu(s) {
  const c = (s.cikti || []);
  const k = c.find(x => /kargo/i.test(x.b || '')) || c[0];
  // ilk görüldüğünde zaten kapalı olan siparişin "fatura" zamanı gerçek olay saati değildir: sipariş tarihine bak
  const z = k ? k.z : (s.fatura && !s.fatura.ilkGorus && s.fatura.z) || 0;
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

// ---- öğrenme ----
// Doğrulanmış her eşleşme (IdeaSoft'a girilen takip no, Doğru/Yanlış düğmeleri) bir örnek olarak saklanır.
// 1) Ad eşleri: sipariş adı ↔ kargo alıcı adı (ör. ad alanına adres yazan müşteri, şirket/kişi farkı) → bir dahaki sefere tam eşleşme.
// 2) Kovalar: benzer durumların (ad puanı, gün farkı, şehir, rakip gönderi) geçmiş isabeti → "emin" kararını veri belirler.
const adAnahtar = t => kelimeler(t).sort().join(' ');
function ozellik(s, g, rakip) {
  const gg = gonderiGunu(s) || {}, fark = gg.gun && g.tarih ? isGunuFark(gg.gun, g.tarih) : 9;
  const sehir = s.il && g.sehir ? (norm(s.il) === norm(g.sehir) ? 'tutar' : 'tutmaz') : 'yok';
  return { ad: Math.max(adPuan(s.alici, g.alici), adPuan(s.musteri, g.alici), adPuan(s.hesap, g.alici), adPuan(s.faturaAd, g.alici)), fark, tahmini: !!gg.tahmini, sehir, firma: g.firma || '', rakip: rakip ? 1 : 0 };
}
const kova = o => [o.ad, o.tahmini ? 't' : 'c', Math.max(-1, Math.min(3, o.fark)), o.sehir, o.rakip ? 'r' : '-'].join('|');
function ogrenIsabet(ogren, o) {
  const k = ogren && ogren.kova && ogren.kova[kova(o)]; if (!k) return null;
  const n = k[0] + k[1]; return n ? { n, oran: (k[0] + 1) / (n + 2) } : null; // Laplace: az örnekte aşırı güvenme
}
function ogrenEkle(ogren, o, dogru, ciftAd) {
  ogren.kova ||= {}; ogren.ad ||= {}; ogren.n = (ogren.n || 0) + 1; ogren.dogru = (ogren.dogru || 0) + (dogru ? 1 : 0);
  const k = kova(o); (ogren.kova[k] ||= [0, 0])[dogru ? 0 : 1]++;
  if (dogru && ciftAd && ciftAd[0] && ciftAd[1] && ciftAd[0] !== ciftAd[1]) { const l = (ogren.ad[ciftAd[0]] ||= []); if (!l.includes(ciftAd[1])) { l.push(ciftAd[1]); if (l.length > 5) l.shift(); } }
}

let GG_ON = new WeakMap();
const gonderiGunuOn = s => { let v = GG_ON.get(s); if (v === undefined) { v = gonderiGunu(s); GG_ON.set(s, v); } return v; };
function puanla(s, g, ogren) {
  const gg = gonderiGunuOn(s); if (!gg || !g.tarih) return null;
  // önce ucuz tarih elemesi: pencerenin dışındaki gönderiler için ad karşılaştırmasına hiç girme
  if (g.tarih < gg.cikti) return null;
  const fark0 = isGunuFark(gg.gun, g.tarih);
  if (fark0 < -1 || fark0 > (gg.tahmini ? 5 : 3)) return null;
  // kargo etiketinde teslimat adı yazar: biliniyorsa yalnızca ona bak (üye adı başka bir teslimat adresine giden siparişle karışmasın)
  // hesap (üye) adı da sayılır: fatura/teslimat firma adına, kargo hesap sahibine kesilmiş olabilir
  // fatura adı da sayılır: kargo bazen fatura ünvanıyla (ör. şirket adına) çıkıyor
  let ad = Math.max(s.alici ? adPuan(s.alici, g.alici) : adPuan(s.musteri, g.alici), adPuan(s.hesap, g.alici), s.faturaAd ? adPuan(s.faturaAd, g.alici) : 0);
  // öğrenilmiş ad eşi (daha önce doğrulanmış): tam eşleşme say
  const es = ogren && ogren.ad && (ogren.ad[adAnahtar(s.alici || s.musteri)] || ogren.ad[adAnahtar(s.musteri)] || (s.hesap && ogren.ad[adAnahtar(s.hesap)]) || (s.faturaAd && ogren.ad[adAnahtar(s.faturaAd)]));
  if (es && es.includes(adAnahtar(g.alici))) ad = 3;
  if (ad < 2) return null;
  if (g.tarih < gg.cikti) return null; // çıktıdan önce gönderilmiş olamaz
  const fark = isGunuFark(gg.gun, g.tarih);
  if (fark < -1 || fark > (gg.tahmini ? 5 : 3)) return null;
  // gün: çıktı saati biliniyorsa güçlü kanıt; yalnızca sipariş tarihi biliniyorsa kademeli (yakın gün daha olası)
  const gunP = gg.tahmini ? ({ 0: 2, 1: 1.5, 2: 1 }[fark] || 0) : ({ 0: 2, 1: 1 }[Math.abs(fark)] || 0);
  let p = ad * 2 + gunP;
  // şehir: tutmazsa güçlü ret; tutması yalnızca küçük bir artı (DHL'de şehir yok, Aras'a haksız üstünlük vermesin)
  if (s.il && g.sehir) p += norm(s.il) === norm(g.sehir) ? 0.25 : -4;
  // aynı müşteriye aynı gün birden çok gönderi: adı harfi harfine tutan öne geçsin (yalnızca sıralama; 'emin' kararını değiştirmez)
  if (norm(s.alici || s.musteri) === norm(g.alici) || (s.hesap && norm(s.hesap) === norm(g.alici)) || (s.faturaAd && norm(s.faturaAd) === norm(g.alici))) p += 0.1;
  // müşterinin siparişte seçtiği kargo firması: tutarsa küçük artı, tutmazsa güçlü eksi ve asla 'emin' değil (bazen başka firmayla gönderilebilir, o yüzden ret değil)
  let firmaTutmaz = false;
  if ((s.firmaSecili === 'aras' || s.firmaSecili === 'dhl') && g.firma) { if (s.firmaSecili === g.firma) p += 0.3; else { p -= 3; firmaTutmaz = true; } }
  return { p, ad, fark, firmaTutmaz };
}

// S: siparişler, G: gönderiler {takip: {...}}; mevcut onaylı eşleşmelere dokunulmaz
function esle(S, G, simdi, ogren) {
  GG_ON = new WeakMap(); // sipariş çıktısı/tarihi çağrılar arasında değişebilir
  const ad = adaylar(S, simdi), gonderiler = Object.values(G);
  // IdeaSoft'a girilmiş numara kesin bilgidir — ama ad hiç tutmuyorsa (yanlış yapıştırma) değildir
  const kesin = s => s.takipGirili && G[s.takipGirili] && (adPuan(s.alici || s.musteri, G[s.takipGirili].alici) > 0 || adPuan(s.musteri, G[s.takipGirili].alici) > 0 || adPuan(s.hesap, G[s.takipGirili].alici) > 0 || adPuan(s.faturaAd, G[s.takipGirili].alici) > 0);
  const gecerliOnay = s => s.kargo && s.kargo.onay && !(s.takipGirili && s.kargo.takip === s.takipGirili && !kesin(s));
  const kullanilan = new Set(ad.filter(gecerliOnay).map(s => s.kargo.takip).concat(ad.filter(kesin).map(s => s.takipGirili)));
  const ciftler = [];
  for (const s of ad) {
    if (gecerliOnay(s) || kesin(s)) continue;
    if (s.takipGirili && /dhl/i.test(s.firmaGirili || '')) continue; // DHL ile gitmiş: Aras gönderisi önerme
    const red = new Set((s.kargoRed || []));
    for (const g of gonderiler) {
      if (kullanilan.has(g.takip) || red.has(g.takip)) continue;
      const r = puanla(s, g, ogren); if (r) ciftler.push({ s, g, ...r, tahmini: !!(gonderiGunu(s) || {}).tahmini });
    }
  }
  ciftler.sort((a, b) => b.p - a.p);
  const sonuc = {}, alinan = new Set(), atanan = new Set(), secilen = [];
  for (const c of ciftler) {
    if (alinan.has(c.g.takip) || atanan.has(c.s.no)) continue;
    secilen.push(c); alinan.add(c.g.takip); atanan.add(c.s.no);
  }
  // greedy sonrası tek adımlık takas (aynı müşteriye iki sipariş/iki gönderi: biri çıktıdan önceki gönderiyi alamıyor)
  for (const c of ciftler) {
    if (atanan.has(c.s.no) || !alinan.has(c.g.takip)) continue;
    const i = secilen.findIndex(x => x.g === c.g); if (i < 0) continue;
    const s2 = secilen[i].s;
    const alt = ciftler.find(d => d.s === s2 && d.g !== c.g && !alinan.has(d.g.takip));
    if (!alt) continue;
    secilen.splice(i, 1, alt, c); alinan.add(alt.g.takip); atanan.add(c.s.no);
  }
  for (const c of secilen) {
    // rakip: bu sipariş için ad olarak tam tutan ve başka siparişe verilmemiş ikinci bir gönderi (aynı müşteriye birden çok kargo)
    // müşterinin seçmediği firmanın gönderisi, seçtiği firmayla tutan eşleşmeye rakip sayılmaz
    const rakip = ciftler.some(d => d.s === c.s && d.g !== c.g && d.ad >= 3 && !alinan.has(d.g.takip) && !(d.firmaTutmaz && !c.firmaTutmaz))
      || ciftler.some(d => d.g === c.g && d.s !== c.s && Math.abs(d.p - c.p) < 0.2);
    let emin = c.ad >= 3 && c.fark >= 0 && c.fark <= (c.tahmini ? 2 : 1) && !rakip && c.p >= 6.9;
    // öğrenilmiş isabet: bu tür durumda yeterli örnek varsa karar veriye göre
    const ii = ogrenIsabet(ogren, { ad: c.ad, fark: c.fark, tahmini: c.tahmini, sehir: c.s.il && c.g.sehir ? (norm(c.s.il) === norm(c.g.sehir) ? 'tutar' : 'tutmaz') : 'yok', rakip });
    // yeterli örnekte veri karar verir: kural 'emin' değilse ≥%90 isabetle emin olur; kural 'emin' ise ancak isabet gerçekten düşükse (<%75) geri alınır
    // (Laplace düzeltmesi 6 doğru/0 yanlışı %88 gösterir: hiç yanılmadığı durumda güveni düşürmesin)
    if (ii && ii.n >= 5) emin = emin ? ii.oran >= 0.75 : (ii.oran >= 0.9 && c.ad >= 2);
    else if (ii && ii.n >= 2 && ii.oran < 0.6) emin = false; // az örnek ama çoğu yanlış: temkinli ol
    if (c.firmaTutmaz) emin = false; // müşteri başka kargo seçmiş: elle bakılsın
    sonuc[c.s.no] = { takip: c.g.takip, emin, puan: c.p, rakip, isabet: ii ? Math.round(ii.oran * 100) : null };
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
  if (g.te) return 'Teslim edilemedi';
  const d = norm(g.durum || '');
  if (/teslim edilemedi/.test(d)) return 'Teslim edilemedi';
  if (/geri geliyor|iade/.test(d)) return 'Geri geliyor';
  if (/destek gerekiyor/.test(d)) return 'Destek gerekiyor';
  if (/gonderi iptal|iptal/.test(d)) return 'Gönderi iptal';
  if (/^evet$/.test(norm(g.iade || ''))) return 'İade (geri dönüyor)';
  return '';
}

module.exports = { norm, adPuan, gonderiGunu, isGunuEkle, isGunuFark, tarihIso, esle, eksikMi, isoGun, adaylar, siparisTarihi, kelimeler, kargoSorun, ozellik, ogrenEkle, adAnahtar, kova };
