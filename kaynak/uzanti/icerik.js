// Ensar Asistan — IdeaSoft sipariş sayfası okuyucu.
// Yalnızca sayfada hem "Ref No:" hem "Sipariş Durumu" yazıyorsa çalışır; başka sitelerde hiçbir şey yapmaz.
(() => {
  if (window.__ensarSiparis) return; window.__ensarSiparis = true;

  const yolla = (yol, govde) => new Promise(r => {
    try { chrome.runtime.sendMessage({ yol, govde }, x => { void chrome.runtime.lastError; r(x || { ok: false }); }); }
    catch (e) { r({ ok: false }); }
  });
  const kucuk = t => String(t || '').toLocaleLowerCase('tr');
  const temiz = t => String(t || '').replace(/\s+/g, ' ').trim();

  function siparisNo(metin) {
    const m = /#\s?(\d{3,12})\s*(?:\n|\s)*ref\s*no\s*:/.exec(kucuk(metin));
    if (m) return m[1];
    for (const e of document.querySelectorAll('h1,h2,h3,h4,div,span,b,strong')) {
      if (e.children.length) continue;
      const t = temiz(e.textContent);
      if (/^#\d{3,12}$/.test(t)) return t.slice(1);
    }
    return '';
  }
  function durumOku() {
    const etiketler = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,div,span,p,label,b,strong')]
      .filter(e => !e.children.length && kucuk(temiz(e.textContent)) === 'sipariş durumu');
    for (const et of etiketler) {
      let k = et.parentElement;
      for (let i = 0; i < 4 && k; i++, k = k.parentElement) {
        const satirlar = (k.innerText || '').split('\n').map(temiz).filter(Boolean).filter(x => kucuk(x) !== 'sipariş durumu');
        if (satirlar.length) return satirlar[0].replace(/^[•●○◦·\s]+/, '').slice(0, 40);
      }
    }
    return '';
  }
  function urunler(metin) {
    const k = kucuk(metin), i = k.indexOf('sepetim'); if (i < 0) return '';
    const j = k.indexOf('ara toplam', i);
    const parca = metin.slice(i + 7, j > i ? j : undefined);
    const adlar = parca.split('\n').map(x => x.split('\t').map(temiz).filter(Boolean)).filter(h => h.length >= 3).map(h => h.find(c => /\p{L}{3,}/u.test(c) && !/^x\s*\d+$/i.test(c)) || '')
      .filter(a => !/^(miktar|stok kodu|barkod kodu|tutar)$/.test(kucuk(a)) && a.length > 3);
    return adlar.slice(0, 5).join(', ');
  }
  function oku() {
    if (!document.body) return null;
    const metin = document.body.innerText || '', k = kucuk(metin);
    if (!/ref\s*no\s*:/.test(k) || !k.includes('sipariş durumu')) return null;
    const no = siparisNo(metin); if (!no) return null;
    const ref = ((/ref\s*no\s*:\s*([a-z0-9-]{4,})/.exec(k) || [])[1] || '').toUpperCase();
    const tarih = (/ref\s*no\s*:\s*[a-z0-9-]+\s*-\s*(\d{2}[./]\d{2}[./]\d{4}\s+\d{2}:\d{2}(?::\d{2})?)/.exec(k) || [])[1] || '';
    const tutar = ((/genel toplam\s*:?\s*([\d.,]+\s*tl)/.exec(k) || /kdv dahil\s*:?\s*([\d.,]+\s*tl)/.exec(k) || [])[1] || '').replace(/tl$/, 'TL');
    return { no, ref, tarih, tutar, urun: urunler(metin), durum: durumOku(), url: location.href };
  }

  // ---------- sayfadaki küçük rozet ----------
  let kok = null, govde = null, kucult = false, sonKayit = null, baglanti = true, sonFlas = 0;
  function rozetKur() {
    if (kok) return;
    const k = document.createElement('div'); k.id = 'ensar-asistan-rozet';
    k.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:2147483646;';
    const g = k.attachShadow({ mode: 'open' });
    g.innerHTML = `<style>
      .r{font:600 13px/1.35 'Segoe UI',system-ui,sans-serif;background:#1E1E1E;color:#fff;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.25);display:flex;align-items:center;gap:10px;padding:8px 12px 8px 8px;cursor:pointer;border-bottom:3px solid #FFC20E;max-width:420px;user-select:none}
      .e{background:#FFC20E;color:#1E1E1E;width:26px;height:26px;border-radius:7px;display:grid;place-items:center;font-weight:900;flex:none}
      .m b{color:#FFC20E} .m small{display:block;color:#bbb;font-weight:500;font-size:12px}
      .p{display:inline-block;border-radius:10px;padding:1px 8px;font-size:12px;margin-left:4px}
      .bek{background:#E8833A;color:#fff} .ok{background:#2E9E5B;color:#fff} .gri{background:#555;color:#ddd}
      .r.k .m{display:none} .r.k{padding:4px}
      .flas{animation:f 1.2s} @keyframes f{0%{transform:scale(1.06);box-shadow:0 0 0 6px rgba(255,194,14,.5)}100%{transform:none}}
    </style><div class="r" title="Ensar Asistan · tıkla: küçült/büyüt"><div class="e">E</div><div class="m"></div></div>`;
    g.querySelector('.r').onclick = () => { kucult = !kucult; ciz(); };
    (document.body || document.documentElement).appendChild(k);
    kok = k; govde = g;
  }
  const saat = z => { const d = new Date(z); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const gunSaat = z => { const d = new Date(z), b = new Date(); return (d.toDateString() === b.toDateString() ? '' : d.getDate() + '.' + (d.getMonth() + 1) + ' ') + saat(z); };
  function ciz(flas) {
    if (!kok) return;
    const r = govde.querySelector('.r'), m = govde.querySelector('.m');
    r.classList.toggle('k', kucult);
    if (!baglanti) { m.innerHTML = `<b>Ensar Asistan kapalı</b><small>Program açık değil; bu sipariş not edilmedi</small>`; return; }
    const s = sonKayit; if (!s) { m.innerHTML = '<b>Ensar Asistan</b><small>Sipariş okunuyor…</small>'; return; }
    const c = s.cikti || [];
    let durum;
    if (s.iptal) durum = '<span class="p gri">İptal</span>';
    else if (s.fatura) durum = `<span class="p ok">✓ Fatura kesildi ${gunSaat(s.fatura.z)}</span>`;
    else if (c.length) durum = '<span class="p bek">Fatura bekliyor</span>';
    else durum = '<span class="p gri">Çıktı alınmadı</span>';
    m.innerHTML = `<b>#${s.no}</b>${durum}<small>${c.length ? '⎙ Çıktı: ' + gunSaat(c[c.length - 1].z) + (c.length > 1 ? ' (' + c.length + ' kez)' : '') : 'Yazdır düğmesine basınca not alınır'}${s.durum ? ' · ' + s.durum : ''}</small>`;
    if (flas) { r.classList.remove('flas'); void r.offsetWidth; r.classList.add('flas'); }
  }
  async function gonder(o, flas) {
    const x = await yolla('/siparis', o);
    baglanti = !!x.ok;
    if (x.ok && x.veri) sonKayit = x.veri;
    rozetKur(); ciz(flas);
  }

  // ---------- izleme ----------
  let sonAnahtar = '';
  function tara() {
    const s = oku();
    if (!s) { if (kok) { kok.remove(); kok = null; sonKayit = null; } sonAnahtar = ''; return; }
    const a = s.no + '|' + s.durum;
    if (a === sonAnahtar) return;
    sonAnahtar = a;
    gonder(Object.assign({ tur: 'gorus' }, s));
  }
  document.addEventListener('click', e => {
    const b = e.target && e.target.closest && e.target.closest('button,a,[role=button],[role=menuitem],li');
    if (!b) return;
    const t = temiz(b.innerText || b.textContent);
    if (!t || t.length > 60 || !/yazd[ıi]r|[çc][ıi]kt[ıi]/i.test(t)) return;
    const s = oku(); if (!s) return;
    if (Date.now() - sonFlas < 800) return; sonFlas = Date.now();
    gonder(Object.assign({ tur: 'cikti', buton: t }, s), true);
  }, true);
  setInterval(tara, 1500);
  setTimeout(tara, 600);
})();
