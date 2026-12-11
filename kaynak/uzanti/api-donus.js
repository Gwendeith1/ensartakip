// IdeaSoft API izin dönüşü: IdeaSoft, myideasoft adresinden mağazanın kendi alan adına (ensarshop.com) yönlendirince
// ?code=…&state=… bu sayfada kalır. Yalnızca bu iki parametreyi alıp programa iletir, adres çubuğundan siler; başka hiçbir şeye dokunmaz.
(() => {
  try {
    const q = new URLSearchParams(location.search);
    const code = q.get('code'), state = q.get('state');
    if (!code || !state || !/^[A-Za-z0-9_-]{8,}$/.test(state)) return;
    q.delete('code'); q.delete('state');
    history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
    const goster = (ok, metin) => {
      const d = document.createElement('div');
      d.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:2147483647;max-width:440px;background:#1c1c1c;color:#fff;font:600 14px/1.45 system-ui;padding:14px 18px;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.3)';
      d.textContent = ok ? 'Ensar Asistan: IdeaSoft API bağlandı ✓ Bu sekmeyi kapatabilirsin.' : 'Ensar Asistan: API bağlanamadı — ' + metin + ' Programda tekrar "Bağlan"a bas.';
      (document.body || document.documentElement).appendChild(d); setTimeout(() => d.remove(), 15000);
    };
    chrome.runtime.sendMessage({ yol: '/api-kod', govde: { code, state } }, x => {
      const h = chrome.runtime.lastError; if (h) return goster(false, 'eklentiye ulaşılamadı.');
      const v = x && x.veri; goster(!!(v && v.ok), (v && v.hata) || (x && x.hata === 'baglanti' ? 'program kapalı mı?' : 'bilinmeyen hata.'));
    });
  } catch (e) {}
})();
