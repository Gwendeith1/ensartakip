// N11 ortak hesap: ensarshop ürün sayfası (n11.js), N11 Satıcı Ofisi (n11so.js), arka plan (arka.js) ve liste sayfası aynı kuralı kullanır.
(() => {
  // n11.com/kampanyalar/ozel-kargo-kampanyasi — Aras Kargo, desi → TL (16.12.2026'da okundu).
  // 1 desi: tabloda 90,50 (KDV belirsiz); kullanıcı isteğiyle şimdilik 150 TL güvenli değer.
  const ARAS = { 1: 150.00, 2: 92.14, 3: 102.81, 4: 113.82, 5: 122.05, 6: 132.97, 7: 141.02, 8: 150.45, 9: 159.07, 10: 170.09, 11: 179.27, 12: 185.87, 13: 194.30 };
  const TARIH = '16.12.2026';
  const tl = n => Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const sayi = t => { t = String(t == null ? '' : t).replace(/[^\d.,]/g, ''); if (!t) return NaN; if (/,\d{1,2}$/.test(t)) t = t.replace(/\./g, '').replace(',', '.'); else if (/\.\d{3}(\.|$)/.test(t) && !/\.\d{1,2}$/.test(t)) t = t.replace(/\./g, ''); else t = t.replace(/,/g, ''); return parseFloat(t); };
  // N11 fiyatı = (site + kargo) ÷ (1 − komisyon), TAM LİRAYA yukarı (N11 fiyat alanı kuruş kabul etmiyor: 4.228,92 yapıştırılınca hata veriyor):
  // komisyon ve kargo düşünce elde en az site fiyatı kalır
  function hesap(fiyat, kargo, komYuzde) {
    const k = komYuzde / 100;
    if (!(fiyat > 0) || !(kargo >= 0) || !(k >= 0 && k < 0.9)) return null;
    const n11 = Math.ceil((fiyat + kargo) / (1 - k) - 1e-6);
    const kom = Math.round(n11 * k * 100) / 100;
    return { n11, kom, kargo, kalan: Math.round((n11 - kom - kargo) * 100) / 100 };
  }
  const kargoBul = (desi, elle) => desi === 'elle' ? (+elle || 0) : (ARAS[desi] || 0);
  const kodN = k => String(k || '').toLocaleUpperCase('tr').replace(/[^A-Z0-9]/g, '');
  const yapistir = n => String(Math.round(n)); // N11 alanına yapıştırılacak biçim: 4229 (kuruşsuz)
  const tam = n => Number(n).toLocaleString('tr-TR', { maximumFractionDigits: 0 }); // 4.229
  // Ürün sayfasının HTML'inden güncel fiyat (yalnızca .product-price-new; ham HTML'deki meta fiyat üstü çizili olandır)
  function fiyatHtml(h) {
    const m = String(h || '').match(/class="product-price-new"[^>]*>\s*([\d.,]+)\s*TL/i) || String(h || '').match(/class="product-price"[^>]*>\s*([\d.,]+)\s*TL/i);
    return m ? sayi(m[1]) : NaN;
  }
  globalThis.ENSAR_N11 = { ARAS, TARIH, tl, tam, sayi, hesap, kargoBul, kodN, yapistir, fiyatHtml };
})();
