// Ensar Asistan uzantısı — sayfadaki betikten gelen bilgiyi bilgisayardaki programa (127.0.0.1) iletir.
const ADRES = 'http://127.0.0.1:47321';
chrome.runtime.onMessage.addListener((m, gonderen, cevap) => {
  (async () => {
    try {
      const yol = String(m && m.yol || '');
      if (!/^\/(durum|siparis)(\?|$)/.test(yol)) return cevap({ ok: false });
      const r = await fetch(ADRES + yol, m.govde ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m.govde) } : {});
      cevap({ ok: r.ok, veri: r.ok ? await r.json() : null });
    } catch (e) { cevap({ ok: false, hata: 'baglanti' }); }
  })();
  return true;
});
