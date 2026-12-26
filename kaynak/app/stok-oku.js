// EnsarShop ürün sayfasından stok okuma (saf; arayüz paketiyle güncellenir, main.js arayuzDosya ile yükler).
// Site, adet kutusuna yazılan büyük sayıyı kutudaki data-stockamount'a düşürür (8888 → 5): yazmadan aynı sayı okunur.
// Stokta yoksa kutu hiç çizilmez; "Stokta Yok" satırı ve "Gelince Haber Ver" düğmesi (remind-me-button) gelir.
const coz = t => String(t || '').replace(/<[^>]+>/g, ' ').replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
// {durum: 'var'|'yok'|'bilinmez', stok, ad, neden}
function oku(html) {
  const h = String(html || ''), ad = coz((/<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(h) || [])[1]).slice(0, 160);
  const kutu = (h.match(/<input\b[^>]*>/gi) || []).find(x => /\bid=["']qty-input["']/i.test(x) || (/data-selector=["']qty["']/i.test(x) && /data-context=["']detail["']/i.test(x)));
  if (kutu) {
    const m = /data-stockamount=["']?\s*(-?[\d.,]+)/i.exec(kutu), n = m ? Number(m[1].replace(',', '.')) : NaN;
    if (!isFinite(n)) return { durum: 'bilinmez', stok: null, ad, neden: 'adet kutusunda stok sayısı yok' };
    return n > 0 ? { durum: 'var', stok: n, ad } : { durum: 'yok', stok: 0, ad };
  }
  const bi = h.search(/product-stock-info/i), bilgi = bi >= 0 ? coz(h.slice(h.indexOf('>', bi) + 1, bi + 700)) : '';
  if (/stokta\s*yok|tükendi/i.test(bilgi) || /class=["'][^"']*remind-me-button/i.test(h)) return { durum: 'yok', stok: 0, ad };
  return { durum: 'bilinmez', stok: null, ad, neden: 'sayfada stok bilgisi bulunamadı' };
}
// yalnız ensarshop.com/urun/… ; dil, reklam gibi ekler atılır
function adres(t) {
  let u; try { u = new URL(/^https?:\/\//i.test(String(t).trim()) ? String(t).trim() : 'https://' + String(t).trim()); } catch (e) { return ''; }
  if (!/^(www\.)?ensarshop\.com$/i.test(u.hostname) || !/^\/urun\/[^/]+/i.test(u.pathname)) return '';
  return 'https://www.ensarshop.com' + u.pathname.replace(/\/+$/, '');
}
// yeni okumayı kayda işle; ürün yoktan vara geçtiyse true (bildirim atılır). Okunamayan sayfa stok bilgisini DEĞİŞTİRMEZ.
function isle(x, r, z) {
  x.z = z; if (r.ad && (r.durum !== 'bilinmez' || !x.ad)) x.ad = r.ad;
  if (r.durum === 'bilinmez') { x.hataN = (x.hataN || 0) + 1; x.hata = r.neden || 'okunamadı'; return false; }
  x.hataN = 0; x.hata = ''; x.okundu = z; const once = x.stok, geldi = once === 0 && r.stok > 0;
  if (once !== r.stok) { x.gecmis = (x.gecmis || []).concat({ z, once: once == null ? null : once, sonra: r.stok }).slice(-30); x.stok = r.stok; }
  if (geldi) { x.geldi = z; x.yeni = true; } else if (!r.stok) { x.yeni = false; }
  return geldi;
}
module.exports = { oku, adres, isle };
