// IdeaSoft yönetim panelindeki ürün düzenleme sayfasından (Fiyatlar + Stok kartları) N11 için satış fiyatını okur:
// Stok Kodu, Barkod (GTIN), Fiyat 1, İndirim (Fiyat/Yüzde) ve KDV (Dahil/Hariç) → müşterinin sitede ödediği fiyat.
// Yalnızca okur, sayfaya hiçbir şey yazmaz. Kayıt n11:<kod> içinde `idea` alanına gider; N11 penceresi fiyatı buradan da alabilir.
(() => {
  if (window.__ensarUrunIdea) return; window.__ensarUrunIdea = true;
  const E = globalThis.ENSAR_N11; if (!E) return;
  const { sayi, kodN } = E;
  const metin = e => (e && (e.innerText || e.textContent) || '').replace(/[\s*ⓘ]+/g, ' ').trim();
  const gorunur = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  // aynı yazı menüde de geçebilir (ör. 'İndirim'): altında giriş alanı olan etiketi al
  function alan(re) {
    for (const e of document.querySelectorAll('label,span,div,p,h5,h6,small')) {
      if (e.children.length > 2) continue;
      const t = metin(e); if (!t || t.length > 25 || !re.test(t) || !gorunur(e)) continue;
      const i = alti(e); if (i) return i;
    }
    return null;
  }
  // etiketle aynı alan kutusundaki (etiketin en fazla 3 kat üstündeki kapsayıcı) ilk görünür giriş alanı; etiketten aşağıda/yanında olmalı
  function alti(et) {
    if (!et) return null;
    const b = et.getBoundingClientRect();
    let p = et.parentElement;
    for (let k = 0; p && k < 3; k++, p = p.parentElement) {
      const L = [...p.querySelectorAll('input')].filter(i => gorunur(i) && !/hidden|checkbox|radio|file/.test(i.type) && i.getBoundingClientRect().top >= b.top - 2 && i.getBoundingClientRect().top - b.bottom < 80);
      if (L.length === 1) return L[0];
      if (L.length > 1) return null; // birden çok alanı kapsayan kutuya çıktık: belirsiz
    }
    return null;
  }
  // alanın yanındaki kısa yazı (TL, "KDV Dahil", indirim türü "Fiyat"/"Yüzde")
  function yaninda(inp) {
    let p = inp.parentElement;
    for (let i = 0; p && i < 3; i++, p = p.parentElement) { const t = metin(p); if (t.length > 2 && t.length < 40) return t; }
    return '';
  }
  function oku() {
    const kodIn = alan(/^stok kodu$/i), barIn = alan(/^barkod$/i), f1In = alan(/^fiyat ?1$/i);
    if (!kodIn || !f1In) return null;
    const kod = kodIn.value.trim(), f1 = sayi(f1In.value);
    if (!kod || !(f1 > 0)) return null;
    let fiyat = f1, not = 'Fiyat 1';
    const gtin = barIn ? barIn.value.trim() : '';
    const stokIn = alan(/^stok$/i), stokAdet = stokIn && /^\d+$/.test(stokIn.value.trim()) ? parseInt(stokIn.value.trim(), 10) : null;
    const indIn = alan(/^[iİ]ndirim$/i);
    if (!indIn) return { kod, gtin, hata: 'İndirim alanı bulunamadı' };
    {
      const v = sayi(indIn.value), tur = yaninda(indIn);
      if (v > 0) {
        if (/yüzde|yuzde|%/i.test(tur)) { fiyat = f1 * (1 - v / 100); not = 'Fiyat 1 − %' + v; }
        else if (/fiyat/i.test(tur)) { if (v < f1) { fiyat = v; not = 'İndirimli fiyat'; } }
        else return { kod, gtin, hata: 'İndirim türü okunamadı (' + tur + ')' };
      }
    }
    const kdvIn = alan(/^kdv$/i);
    if (!kdvIn) return { kod, gtin, hata: 'KDV alanı bulunamadı' };
    {
      const oran = sayi(kdvIn.value), tur = yaninda(kdvIn);
      if (/hariç|haric/i.test(tur) && oran > 0) { fiyat = fiyat * (1 + oran / 100); not += ' + KDV %' + oran; }
      else if (!/dahil/i.test(tur)) return { kod, gtin, hata: 'KDV dahil/hariç okunamadı' };
    }
    return { kod, gtin, stok: stokAdet, fiyat: Math.round(fiyat * 100) / 100, not };
  }
  let son = '';
  async function kaydet() {
    const o = oku(); if (!o) return;
    (globalThis.__ensarOkunan ||= {}).urun = { ad: 'IdeaSoft ürün sayfası', ver: () => [['Stok kodu', /^stok kodu$/i, 'kimlik'], ['Barkod', /^barkod$/i, 'kimlik'], ['Fiyat 1', /^fiyat ?1$/i], ['İndirim', /^[iİ]ndirim$/i], ['KDV', /^kdv$/i], ['Stok', /^stok$/i]].map(([ad, re, tur]) => { const el = alan(re); return { ad, tur, el, deger: el ? el.value || '(boş)' : '' }; }).filter((x, i, l) => l.some(y => y.el)).concat(o.fiyat ? [{ ad: 'Hesaplanan fiyat', deger: o.fiyat + ' TL (' + o.not + ')', r: null, metin: ' ' }] : []) };
    const anahtar = JSON.stringify(o); if (anahtar === son) return; son = anahtar;
    const k = 'n11:' + kodN(o.kod);
    const x = (await chrome.storage.local.get(k))[k] || { kod: o.kod };
    x.kod = x.kod || o.kod; if (o.gtin) x.gtin = o.gtin;
    x.idea = o.hata ? { z: Date.now(), hata: o.hata } : { z: Date.now(), fiyat: o.fiyat, not: o.not, stok: o.stok };
    await chrome.storage.local.set({ [k]: x });
  }
  let zm = null;
  new MutationObserver(() => { clearTimeout(zm); zm = setTimeout(() => kaydet().catch(() => {}), 700); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('input', () => { clearTimeout(zm); zm = setTimeout(() => kaydet().catch(() => {}), 700); }, true);
  setTimeout(() => kaydet().catch(() => {}), 1500);
})();
