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
  function alanOku(metin, etiketler) {
    const satirlar = metin.split('\n');
    for (let i = 0; i < satirlar.length; i++) {
      const k = kucuk(temiz(satirlar[i]));
      const et = etiketler.find(e => k === e || k.startsWith(e + ' ') || k.startsWith(e + ':') || k.startsWith(e + '\t'));
      if (!et) continue;
      let parca = satirlar[i].split(/\t|:/).map(temiz).filter(Boolean).slice(1).join(' ').trim();
      for (let j = i + 1; !parca && j < Math.min(i + 3, satirlar.length); j++) parca = temiz(satirlar[j]).replace(/^:\s*/, '');
      if (parca && parca.length < 80) return parca;
    }
    return '';
  }
  function oku() {
    if (!document.body) return null;
    const metin = document.body.innerText || '', k = kucuk(metin);
    if (!/ref\s*no\s*:/.test(k) || !k.includes('sipariş durumu')) return null;
    const no = siparisNo(metin); if (!no) return null;
    const ref = ((/ref\s*no\s*:\s*([a-z0-9-]{4,})/.exec(k) || [])[1] || '').toUpperCase();
    const tarih = (/ref\s*no\s*:\s*[a-z0-9-]+\s*-\s*(\d{2}[./]\d{2}[./]\d{4}\s+\d{2}:\d{2}(?::\d{2})?)/.exec(k) || [])[1] || '';
    const tutar = ((/genel toplam\s*:?\s*([\d.,]+\s*tl)/.exec(k) || /kdv dahil\s*:?\s*([\d.,]+\s*tl)/.exec(k) || [])[1] || '').replace(/tl$/, 'TL');
    const musteri = alanOku(metin, ['adı soyadı', 'ad soyad', 'müşteri']);
    const telefon = alanOku(metin, ['cep telefonu', 'telefon']).replace(/[^\d+ ]/g, '').trim();
    return { no, ref, tarih, tutar, urun: urunler(metin), durum: durumOku(), url: location.href, musteri, telefon };
  }

  // ---------- sayfadaki küçük rozet ----------
  let kok = null, govde = null, kucult = false, sonKayit = null, baglanti = true, yerel = false, bekleyen = 0, okunamadi = false, sonFlas = 0;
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
      .r.uyari{background:#B3261E;border-bottom-color:#ffd54f;padding:12px 16px 12px 12px;max-width:520px;font-size:14px}
      .r.uyari .m b{color:#fff} .r.uyari .m small{color:#ffe0dc;font-size:12.5px}
      .r.turuncu{border-bottom-color:#E8833A}
      .perde{position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;z-index:2147483647;font:14px/1.5 'Segoe UI',system-ui,sans-serif}
      .kutu{background:#fff;color:#1E1E1E;border-radius:16px;width:min(520px,92vw);overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.4)}
      .kb{background:#B3261E;color:#fff;padding:16px 20px;font-size:18px;font-weight:800;display:flex;gap:10px;align-items:center}
      .ki{padding:16px 20px} .ki p{margin:0 0 8px} .ki ul{margin:6px 0 10px;padding-left:20px;color:#444}
      .ki .f{display:inline-block;border-radius:8px;padding:2px 9px;font-weight:700;font-size:13px}
      .ki .f.yok{background:#FDE3CF;color:#a0501a} .ki .f.var{background:#DDF3E5;color:#22633b}
      .ka{display:flex;gap:10px;justify-content:flex-end;padding:12px 20px 18px}
      .ka button{font:inherit;font-weight:800;border-radius:10px;padding:10px 18px;cursor:pointer;border:2px solid #1E1E1E}
      .ka .vaz{background:#1E1E1E;color:#FFC20E} .ka .yine{background:#fff;color:#B3261E;border-color:#e4b4b0}
    </style><div class="r" title="Ensar Asistan · tıkla: küçült/büyüt"><div class="e">E</div><div class="m"></div></div>`;
    g.querySelector('.r').onclick = () => { kucult = !kucult; if (listeOzet) listeCiz(); else ciz(); };
    (document.body || document.documentElement).appendChild(k);
    kok = k; govde = g;
  }
  const saat = z => { const d = new Date(z); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const gunAdi = z => { const d = new Date(z), b = new Date(); b.setHours(0, 0, 0, 0); const f = Math.round((b - new Date(d).setHours(0, 0, 0, 0)) / 86400000); return f === 0 ? 'bugün ' + saat(z) : f === 1 ? 'dün ' + saat(z) : f < 7 ? GUN[d.getDay()] + ' ' + saat(z) : d.getDate() + '.' + (d.getMonth() + 1) + ' ' + saat(z); };
  const gunSaat = z => { const d = new Date(z), b = new Date(); return (d.toDateString() === b.toDateString() ? '' : d.getDate() + '.' + (d.getMonth() + 1) + ' ') + saat(z); };
  function ciz(flas) {
    if (!kok) return;
    const r = govde.querySelector('.r'), m = govde.querySelector('.m');
    r.classList.toggle('k', kucult);
    r.classList.remove('uyari', 'turuncu');
    if (okunamadi) { r.classList.add('turuncu'); m.innerHTML = `<b>Ensar Asistan bu sayfayı okuyamadı</b><small>Sipariş numarası bulunamadı; bu sayfada çift çıktı kilidi çalışmıyor. Ekran görüntüsünü gönder.</small>`; return; }
    if (!baglanti) { m.innerHTML = `<b>Ensar Asistan'a ulaşılamadı</b><small>Uzantıyı tarayıcıda yenile (chrome://extensions → ↻)</small>`; return; }
    const s = sonKayit; if (!s) { m.innerHTML = '<b>Ensar Asistan</b><small>Sipariş okunuyor…</small>'; return; }
    const c = s.cikti || [];
    let durum;
    if (s.iptal) durum = '<span class="p gri">İptal</span>';
    else if (s.fatura) durum = `<span class="p ok">✓ Fatura kesildi ${gunSaat(s.fatura.z)}</span>`;
    else if (c.length) durum = '<span class="p bek">Fatura bekliyor</span>';
    else durum = '<span class="p gri">Çıktı alınmadı</span>';
    const eskiBek = c.length && !s.fatura && !s.iptal && new Date(c[0].z).toDateString() !== new Date().toDateString();
    r.classList.toggle('uyari', !!eskiBek && !kucult);
    r.classList.toggle('turuncu', !!(c.length && !s.fatura && !s.iptal && !eskiBek));
    if (eskiBek) { m.innerHTML = `<b>⚠ #${s.no} — çıktısı ${gunAdi(c[0].z)} alındı, fatura kesilmedi</b><small>Durumu hâlâ "${s.durum || 'Onaylandı'}". Bu sipariş hazırlandıysa tekrar göndermeden önce kontrol et; fatura kesildiyse durumu Hazırlanıyor yap.</small>`; return; }
    const yerelNot = yerel ? `<br>💾 Program kapalı: kayıt tarayıcıda tutuldu${bekleyen ? ' (' + bekleyen + ' kayıt)' : ''}, program açılınca aktarılacak` : '';
    m.innerHTML = `<b>#${s.no}</b>${durum}<small>${c.length ? '⎙ Çıktı: ' + gunSaat(c[c.length - 1].z) + (c.length > 1 ? ' (' + c.length + ' kez)' : '') + (!s.fatura && !s.iptal ? ' · faturayı kesince durumu Hazırlanıyor yap' : '') : 'Yazdır düğmesine basınca not alınır'}${s.durum ? ' · ' + s.durum : ''}${yerelNot}</small>`;
    if (flas) { r.classList.remove('flas'); void r.offsetWidth; r.classList.add('flas'); }
  }
  const SURUM = (() => { try { return chrome.runtime.getManifest().version; } catch (e) { return ''; } })();
  async function gonder(o, flas) {
    o.uz = SURUM;
    if (!kok) { rozetKur(); ciz(); }
    const x = await yolla('/siparis', o);
    baglanti = !!x.ok; yerel = !!x.yerel; bekleyen = x.bekleyen || 0; okunamadi = false;
    if (x.ok && x.veri) sonKayit = x.veri;
    rozetKur(); ciz(flas);
  }

  // ---------- sipariş listesi sayfası ----------
  function listeTablosu() {
    for (const t of document.querySelectorAll('table')) {
      const ilk = t.querySelector('thead tr') || t.querySelector('tr'); if (!ilk) continue;
      // büyük harfli başlıklarda "ID" Türkçe küçültmede "ıd" olur; ı/i farkını yok say
      const norm = t => kucuk(temiz(t)).replace(/ı/g, 'i').replace(/[^\p{L} ]/gu, '').replace(/\s+/g, ' ').trim();
      const bas = [...ilk.children].map(h => norm(h.innerText));
      const ix = ad => bas.findIndex(b => b === norm(ad));
      const id = ix('id'), du = ix('sipariş durumu');
      if (id < 0 || du < 0) continue;
      return { t, id, du, ref: ix('ref no'), ad: ix('adı soyadı'), tar: ix('sipariş tarihi'), top: ix('toplam') };
    }
    return null;
  }
  const ETK = 'display:inline-block;margin-left:8px;padding:1px 8px;border-radius:9px;font:600 11.5px/1.6 "Segoe UI",system-ui,sans-serif;white-space:nowrap;vertical-align:middle;text-decoration:none;';
  const ACIK_DURUM = s => !/hazırlan|hazirlan|kargo|teslim|tamamlan|gönderil|gonderil|sevk|iptal|iade/i.test(s || '');
  let listeAnahtar = '', listeZaman = 0, listeKayit = {}, listeOzet = null;
  function listeSatirlari(L) {
    const hucre = (tr, i) => i >= 0 && tr.children[i] ? temiz(tr.children[i].innerText).replace(/^[•●○◦·\s]+/, '').replace(/[⋮︙\s]+$/, '') : '';
    return [...L.t.querySelectorAll('tbody tr')].map(tr => {
      const c = tr.children[L.id]; if (!c) return null;
      const no = (temiz(c.innerText).match(/\d{3,12}/) || [])[0]; if (!no) return null;
      const a = c.querySelector('a[href]');
      return { tr, o: { no, ref: hucre(tr, L.ref), musteri: hucre(tr, L.ad), durum: hucre(tr, L.du), tarih: hucre(tr, L.tar), tutar: hucre(tr, L.top), url: a ? a.href : '' } };
    }).filter(Boolean);
  }
  function listeEtiketle(L, satirlar) {
    let son = null, nC = 0, nB = 0, nY = 0;
    satirlar.forEach(({ tr, o }) => { const k = listeKayit[o.no]; const c = k && k.cikti || []; if (c.length && (!son || c[c.length - 1].z > son.z)) son = { no: o.no, z: c[c.length - 1].z }; });
    satirlar.forEach(({ tr, o }) => {
      const hucre = tr.children[L.id];
      hucre.querySelectorAll('.ensar-etiket').forEach(x => x.remove());
      tr.style.boxShadow = '';
      const k = listeKayit[o.no], c = k && k.cikti || [];
      const durum = o.durum || (k && k.durum) || '';
      let h = '';
      const kargoN = c.filter(x => /kargo/i.test(x.b || '')).length;
      if (c.length) {
        nC++;
        if (k.fatura || !ACIK_DURUM(durum)) h += `<span style="${ETK}background:#DDF3E5;color:#22633b">✓ ⎙ ${gunSaat(c[c.length - 1].z)}</span>`;
        else { nB++; h += `<span style="${ETK}background:#FDE3CF;color:#a0501a">⎙ ${gunSaat(c[c.length - 1].z)} · fatura bekliyor</span>`; }
        if (kargoN > 1) h += `<span style="${ETK}background:#B3261E;color:#fff">⚠ ${kargoN} kez yazdırıldı</span>`;
      } else if (ACIK_DURUM(durum) && !/onay bekliyor/i.test(durum)) { nY++; h += `<span style="${ETK}background:#E6EEFB;color:#2e5aa8">• yazdırılmadı</span>`; }
      if (son && son.no === o.no) { h += `<span style="${ETK}background:#FFC20E;color:#1E1E1E;font-weight:800">EN SON ÇIKTI</span>`; tr.style.boxShadow = 'inset 5px 0 0 #FFC20E'; }
      if (h) { const sp = document.createElement('span'); sp.className = 'ensar-etiket'; sp.innerHTML = h; hucre.appendChild(sp); }
    });
    listeOzet = { nC, nB, nY, son };
  }
  async function listeTara(L) {
    const satirlar = listeSatirlari(L); if (!satirlar.length) return;
    const anahtar = satirlar.map(x => x.o.no + ':' + x.o.durum).join('|');
    const eksik = satirlar.some(({ tr }) => !tr.children[L.id].querySelector('.ensar-etiket')) && Object.keys(listeKayit).length;
    if (anahtar === listeAnahtar && Date.now() - listeZaman < 20000) { if (eksik) listeEtiketle(L, satirlar); return; }
    listeAnahtar = anahtar; listeZaman = Date.now();
    const x = await yolla('/liste', { satirlar: satirlar.map(y => y.o) });
    baglanti = !!x.ok; listeKayit = x.veri || {};
    listeEtiketle(L, listeSatirlari(L)); rozetKur(); listeCiz();
  }
  function listeCiz() {
    if (!kok) return;
    const r = govde.querySelector('.r'), m = govde.querySelector('.m'); r.classList.remove('uyari', 'turuncu');
    r.classList.toggle('k', kucult);
    if (!baglanti) { m.innerHTML = `<b>Ensar Asistan'a ulaşılamadı</b><small>Uzantıyı tarayıcıda yenile (chrome://extensions → ↻)</small>`; return; }
    const o = listeOzet || { nC: 0, nB: 0, nY: 0 };
    if (o.nB) r.classList.add('turuncu');
    m.innerHTML = `<b>Bu sayfada</b><small>${o.nY ? '• ' + o.nY + ' yazdırılmadı · ' : ''}${o.nB ? '⎙ ' + o.nB + ' fatura bekliyor · ' : ''}${o.nC} çıktı alındı${o.son ? ' · en son #' + o.son.no + ' (' + gunSaat(o.son.z) + ')' : ''}</small>`;
  }

  // ---------- izleme ----------
  let sonAnahtar = '';
  function tara() {
    const L = listeTablosu();
    if (L) { okunamadi = false; sonKayit = null; sonAnahtar = ''; listeTara(L); return; }
    if (listeAnahtar) { listeAnahtar = ''; listeKayit = {}; listeOzet = null; }
    const s = oku();
    if (!s) {
      // sipariş sayfasına benziyor ama okunamadıysa sessiz kalma: kullanıcı kilidin çalışmadığını bilsin
      const k = kucuk(document.body ? document.body.innerText : '');
      const benziyor = k.includes('sipariş durumu') && /kargo bilgisini|sipariş detayını/.test(k);
      if (benziyor) { okunamadi = true; rozetKur(); ciz(); sonAnahtar = 'okunamadi'; return; }
      if (kok) { kok.remove(); kok = null; sonKayit = null; } okunamadi = false; sonAnahtar = ''; return;
    }
    const a = s.no + '|' + s.durum;
    if (a === sonAnahtar) return;
    sonAnahtar = a;
    gonder(Object.assign({ tur: 'gorus' }, s));
  }
  const grup = t => { const k = kucuk(t); return k.includes('kargo') ? 'kargo' : k.includes('detay') ? 'detay' : k.includes('fatura') ? 'fatura' : 'diger'; };
  const GRUP_AD = { kargo: 'kargo bilgisi', detay: 'sipariş detayı', fatura: 'fatura çıktısı', diger: 'çıktı' };
  let izinli = null, modalAcik = false;
  function ciftCiktiUyar(b, t, s, onceki) {
    if (modalAcik) return; modalAcik = true; rozetKur();
    const p = document.createElement('div'); p.className = 'perde';
    const c = s.cikti || [];
    p.innerHTML = `<div class="kutu"><div class="kb">⚠ Bu siparişin çıktısı zaten alındı</div><div class="ki">
      <p><b>#${s.no}</b>${s.urun ? ' · ' + s.urun.replace(/[<>&]/g, '') : ''}</p>
      <ul>${onceki.slice(-4).map(x => `<li>${gunAdi(x.z)} — ${String(x.b || '').replace(/[<>&]/g, '')}</li>`).join('')}</ul>
      <p>Fatura: ${s.fatura ? `<span class="f var">✓ kesildi (${gunAdi(s.fatura.z)})</span>` : '<span class="f yok">kesilmedi — durum: ' + (s.durum || 'Onaylandı') + '</span>'}</p>
      <p style="color:#555">Aynı ürün iki kez gönderilmesin diye yazdırmayı durdurdum. Bu siparişin paketi hazırlandı mı, kontrol et.</p>
    </div><div class="ka"><button class="yine">Yine de yazdır</button><button class="vaz">Vazgeç</button></div></div>`;
    govde.appendChild(p);
    const kapat = () => { p.remove(); modalAcik = false; document.removeEventListener('keydown', tus, true); };
    const tus = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kapat(); } };
    document.addEventListener('keydown', tus, true);
    p.querySelector('.vaz').onclick = kapat;
    p.onclick = e => { if (e.target === p) kapat(); };
    p.querySelector('.yine').onclick = () => { kapat(); izinli = b; b.click(); };
    setTimeout(() => p.querySelector('.vaz').focus(), 30);
  }
  window.addEventListener('click', e => {
    const b = e.target && e.target.closest && e.target.closest('button,a,[role=button],[role=menuitem],li');
    if (!b) return;
    const t = temiz(b.innerText || b.textContent).replace(/^[^\p{L}\d(]+/u, '');
    if (!t || t.length > 60 || !/yazd[ıi]r|[çc][ıi]kt[ıi]/i.test(t)) return;
    const s = oku(); if (!s) return;
    if (izinli === b) { izinli = null; }
    else if (sonKayit && sonKayit.no === s.no && baglanti) {
      const onceki = (sonKayit.cikti || []).filter(x => grup(x.b) === grup(t));
      if (onceki.length) { e.preventDefault(); e.stopImmediatePropagation(); ciftCiktiUyar(b, t, sonKayit, onceki); return; }
    }
    if (Date.now() - sonFlas < 800) return; sonFlas = Date.now();
    gonder(Object.assign({ tur: 'cikti', buton: t }, s), true);
  }, true);
  setInterval(tara, 1500);
  setTimeout(tara, 600);
})();
