// Ensar Asistan — kargo paneli okuyucu: Aras Kargo "Gönderilen Kargolar" raporu, DHL eCommerce "Gönderi Takip Raporu".
// Rapor tablosunu ekranda gördüğü gibi okur ve gönderileri bilgisayardaki programa iletir. Panelde hiçbir şeye tıklamaz, hiçbir şey yazmaz.
(() => {
  const ENSAR_E = 'data:image/webp;base64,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';
  if (window.__ensarKargo) return; window.__ensarKargo = true;
  const FIRMA = /araskargo\.com\.tr$/i.test(location.hostname) ? 'aras' : /dhlecommerce\.com\.tr$/i.test(location.hostname) ? 'dhl' : '';
  const FIRMA_AD = { aras: 'Aras', dhl: 'DHL' }[FIRMA];
  if (!FIRMA) return;
  if (window.top === window) document.querySelectorAll('#ensar-asistan-kargo').forEach(e => e.remove());
  const canli = () => { try { return !!(chrome.runtime && chrome.runtime.id); } catch (e) { return false; } };
  // yazdırırken (kargo çıktısı, fatura vb.) eklentinin hiçbir şeyi kâğıda çıkmasın
  try { const st = document.createElement('style'); st.id = 'ensar-asistan-yazdir'; st.textContent = '@media print{#ensar-asistan-rozet,#ensar-asistan-kargo,.ensar-etiket,.ensar-doldur{display:none!important;visibility:hidden!important}}'; (document.head || document.documentElement).appendChild(st); } catch (e) {}
  const SURUM = (() => { try { return chrome.runtime.getManifest().version; } catch (e) { return ''; } })();
  const kucuk = t => String(t || '').toLocaleLowerCase('tr');
  const temiz = t => String(t || '').replace(/\s+/g, ' ').trim();
  const TR = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
  const norm = t => kucuk(temiz(t)).replace(/[çğıöşüâîû]/g, c => TR[c]).replace(/[^\p{L} ]/gu, '').replace(/\s+/g, ' ').trim();
  const yolla = (yol, govde) => new Promise(r => {
    try { chrome.runtime.sendMessage({ yol, govde }, x => { void chrome.runtime.lastError; r(x || { ok: false }); }); }
    catch (e) { r({ ok: false, koptu: true }); }
  });

  // başlık metni (sadeleştirilmiş) → alan
  const BASLIK = FIRMA === 'dhl'
    ? { 'gonderi no': 'takip', 'alici musteri': 'alici', 'tarih': 'tarih', 'son durum': 'durum', 'teslim alan': 'teslimAlan', 'teslim tarihi': 'teslimTarih' }
    : { 'kargo takipno': 'takip', 'kargo takip no': 'takip', 'alici adi': 'alici', 'sehir': 'sehir', 'irstarih': 'tarih', 'irs tarih': 'tarih', 'teslim tarihi': 'teslimTarih', 'teslim saati': 'teslimSaat', 'teslim alan': 'teslimAlan', 'adet': 'adet', 'iade': 'iade' };
  // Aras "Teslim Edilmeyen Kargo Listesi": başlıkları farklı olabilir, nedeni de 'durum' olarak okunur
  const TE_SAYFA = belge => { if (FIRMA !== 'aras') return false; const t = norm(((belge.body && belge.body.innerText) || '').slice(0, 1500)); return /teslim edilme(y|m)en/.test(t) && !/gonderilen kargolar/.test(t); };
  const TE_EK = { 'teslim edilmeme nedeni': 'durum', 'teslim edilememe nedeni': 'durum', 'teslim edilmeme sebebi': 'durum', 'teslim edilmeme aciklamasi': 'durum', 'neden': 'durum', 'sebep': 'durum', 'aciklama': 'durum', 'durum': 'durum', 'son durum': 'durum', 'son hareket': 'durum', 'kargo durumu': 'durum', 'alici': 'alici', 'alici unvani': 'alici', 'alici adi soyadi': 'alici', 'alici adsoyad': 'alici', 'cikis tarihi': 'tarih', 'gonderi tarihi': 'tarih', 'tarih': 'tarih', 'irsaliye tarihi': 'tarih', 'kabul tarihi': 'tarih', 'takip no': 'takip', 'kargo no': 'takip', 'gonderi no': 'takip' };
  function tablo(belge) {
    const aday = {}, BASLIK_ = TE_SAYFA(belge) ? Object.assign({}, BASLIK, TE_EK) : BASLIK;
    for (const e of belge.querySelectorAll('td,th,div,span,a,b')) {
      if (e.childElementCount > 4) continue;
      const tc = e.textContent; if (!tc || tc.length > 60) continue; // ucuz ön eleme
      const t = e.innerText; if (!t || t.length > 30) continue;
      const k = BASLIK_[norm(t)]; if (!k) continue;
      const r = (e.closest('td,th') || e).getBoundingClientRect(); if (!r.width || !r.height) continue;
      if (!aday[k] || r.width * r.height < aday[k].width * aday[k].height) aday[k] = r;
    }
    if (!aday.takip || !aday.alici || !aday.tarih) return null;
    const y = (aday.takip.top + aday.takip.bottom) / 2;
    for (const k in aday) if (Math.abs((aday[k].top + aday[k].bottom) / 2 - y) > 30) delete aday[k];
    if (!aday.alici || !aday.tarih) return null;
    return { sutun: aday, alt: Math.max(...Object.values(aday).map(r => r.bottom)) };
  }
  function sutunBul(T, x) {
    for (const k in T.sutun) { const r = T.sutun[k]; if (x >= r.left && x <= r.right) return k; }
    let en = null, ed = 1e9; for (const k in T.sutun) { const r = T.sutun[k], d = Math.abs((r.left + r.right) / 2 - x); if (d < ed) { ed = d; en = k; } }
    return ed < 60 ? en : null;
  }
  function satirlar(belge, T) {
    const tk = T.sutun.takip, sonuc = [], gorulen = new Set();
    for (const e of belge.querySelectorAll('td,div,span,a,nobr')) {
      if (e.childElementCount > 2) continue;
      const tc = e.textContent; if (!tc || tc.length > 40 || !/^\s*\d{9,16}\s*$/.test(tc)) continue; // ucuz ön eleme
      const t = temiz(e.innerText); if (!/^\d{9,16}$/.test(t)) continue;
      if ([...e.children].some(c => temiz(c.innerText) === t)) continue;
      const r = e.getBoundingClientRect(); if (!r.width || r.top < T.alt - 2) continue;
      const mx = (r.left + r.right) / 2; if (mx < tk.left - 10 || mx > tk.right + 10) continue;
      let satir = e.closest('tr') || e.parentElement;
      while (satir && satir !== belge.body) { const sr = satir.getBoundingClientRect(); if (sr.left <= T.sutun.alici.left + 5 && sr.right >= tk.left) break; satir = satir.parentElement; }
      if (!satir || satir === belge.body || gorulen.has(satir)) continue;
      gorulen.add(satir);
      const m = {};
      const yuru = belge.createTreeWalker(satir, NodeFilter.SHOW_TEXT); let n;
      while ((n = yuru.nextNode())) {
        const v = temiz(n.nodeValue); if (!v) continue;
        const rg = belge.createRange(); rg.selectNodeContents(n); const rr = rg.getBoundingClientRect(); if (!rr.width) continue;
        const k = sutunBul(T, (rr.left + rr.right) / 2); if (k) (m[k] ||= []).push(v);
      }
      const al = k => (m[k] || []).join(' ').trim();
      const x = { takip: t, alici: al('alici'), sehir: al('sehir'), tarih: al('tarih'), teslimTarih: al('teslimTarih'), teslimSaat: al('teslimSaat'), teslimAlan: al('teslimAlan').replace(/^\s*(?:[\d.]+,\d{1,2}\s*(?:TL|₺)?\s*)+/i, ''), adet: al('adet'), durum: al('durum'), iade: al('iade') };
      if (FIRMA === 'dhl') { // "01.12.2026 14:21:57" → tarih + saat; yalnızca "Teslim Edildi" ise teslim say
        const m = /(\d{1,2}[./]\d{1,2}[./]\d{4})\s+(\d{1,2}:\d{2})/.exec(x.teslimTarih);
        if (m && /teslim edildi/i.test(x.durum)) { x.teslimTarih = m[1]; x.teslimSaat = m[2]; } else { x.teslimTarih = ''; x.teslimAlan = ''; }
      }
      sonuc.push(x);
    }
    return sonuc.filter(x => x.alici && /\d{1,2}[./]\d{1,2}[./]\d{4}/.test(x.tarih));
  }
  function aralik(metin, l) {
    const m = /tarih aral[ıi]ğ[ıi]\s*:?\s*(\d{1,2}[./]\d{1,2}[./]\d{4})\s*-\s*(\d{1,2}[./]\d{1,2}[./]\d{4})/i.exec(metin);
    if (m) return { bas: m[1], bit: m[2] };
    // DHL: arama formundaki Başlangıç / Bitiş Tarihi kutuları
    const kutu = baslik => { for (const e of document.querySelectorAll('label,div,span,p')) { if (e.childElementCount > 2 || norm(e.innerText) !== baslik) continue; let k = e.parentElement; for (let i = 0; i < 4 && k; i++, k = k.parentElement) { const inp = [...k.querySelectorAll('input')].find(x => (e.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING) && /\d{1,2}[./]\d{1,2}[./]\d{4}/.test(x.value)); if (inp) return inp.value; } } return ''; };
    const b = kutu('baslangic tarihi'), s = kutu('bitis tarihi');
    if (b && s) return { bas: b, bit: s };
    // olmazsa okunan satırların en eski / en yeni tarihi
    const t = (l || []).map(x => (/(\d{1,2})[./](\d{1,2})[./](\d{4})/.exec(x.tarih) || []).slice(1)).filter(a => a.length).map(a => a[2] + a[1].padStart(2, '0') + a[0].padStart(2, '0')).sort();
    return t.length ? { bas: t[0].slice(6) + '.' + t[0].slice(4, 6) + '.' + t[0].slice(0, 4), bit: t[t.length - 1].slice(6) + '.' + t[t.length - 1].slice(4, 6) + '.' + t[t.length - 1].slice(0, 4) } : {};
  }

  // ---------- rozet (her zaman en üst pencerede) ----------
  let kok = null, govde = null, kucult = false;
  function rozet(v) {
    if (window.top !== window) { try { window.top.postMessage({ __ensarKargo: v }, '*'); } catch (e) {} return; }
    if (!kok) {
      kok = document.createElement('div'); kok.id = 'ensar-asistan-kargo';
      kok.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483646;';
      govde = kok.attachShadow({ mode: 'open' });
      govde.innerHTML = `<style>
        @media print{:host{display:none!important}}
        .r{font:600 13px/1.4 'Segoe UI',system-ui,sans-serif;background:#1E1E1E;color:#fff;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.3);display:flex;gap:10px;padding:10px 14px 10px 10px;cursor:pointer;border-bottom:3px solid #FFC20E;max-width:440px;user-select:none}
        .e{background:#FFC20E;color:#1E1E1E;width:26px;height:26px;border-radius:7px;display:grid;place-items:center;font-weight:900;flex:none}
        .m b{color:#FFC20E} .m small{display:block;color:#ccc;font-weight:500;font-size:12px;margin-top:2px}
        .s{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px} .p{border-radius:10px;padding:1px 8px;font-size:12px}
        .y{background:#2E9E5B} .t{background:#2e5aa8} .k{background:#E8833A} .x{background:#B3261E} .g{background:#555}
        .r.kk .m{display:none} .r.kk{padding:4px}
        .ip{color:#ffd54f}

      /* Ensar Asistan 2: buzlu koyu kart, logo işareti */
      .r{background:rgba(22,22,21,.93)!important;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.09)!important;border-bottom:1px solid rgba(255,255,255,.09)!important;border-radius:16px!important;box-shadow:0 22px 44px -14px rgba(0,0,0,.6),0 2px 6px rgba(0,0,0,.2)!important;padding:10px 14px 10px 10px!important;gap:11px!important;transition:transform .18s cubic-bezier(.2,.7,.2,1),box-shadow .18s}
      .r:hover{transform:translateY(-1px)}
      .e{background:#FFC20E!important;width:32px!important;height:32px!important;border-radius:10px!important;box-shadow:0 6px 14px -6px rgba(255,194,14,.7)}
      .e img{width:18px;height:auto;display:block}
      .m b{color:#fff!important;font-weight:700} .m small{color:#b9b9b3!important}
      .r.k{padding:5px!important}
      .r.uyari{background:rgba(160,30,24,.95)!important}
      .r.turuncu{box-shadow:0 22px 44px -14px rgba(0,0,0,.6),inset 0 -3px 0 #E8833A!important}
      .kutu{border-radius:18px!important;box-shadow:0 30px 70px -20px rgba(0,0,0,.55)!important}
      .ka button{border-radius:11px!important}
      </style><div class="r" title="Ensar Asistan · tıkla: küçült/büyüt"><div class="e"><img src="${ENSAR_E}" alt="E"></div><div class="m"></div></div>`;
      govde.querySelector('.r').onclick = () => { kucult = !kucult; govde.querySelector('.r').classList.toggle('kk', kucult); };
      document.documentElement.appendChild(kok);
    }
    const m = govde.querySelector('.m');
    if (v.durum === 'okuyor') { m.innerHTML = '<b>Ensar Asistan</b><small>Gönderi listesi okunuyor…</small>'; return; }
    if (!v.ok) { m.innerHTML = `<b>Ensar Asistan'a ulaşılamadı</b><small>Program kapalı olabilir. Programı açıp bu sayfayı yenile. (${v.n || 0} gönderi görüldü)</small>`; return; }
    const say = a => (a || []).length;
    const ipucu = v.ipucu ? `<small class="ip">💡 ${v.ipucu}</small>` : '';
    if (v.teListe) { m.innerHTML = `<b>🚨 Teslim edilmeyenler: ${v.okunan} gönderi okundu</b><small>${say(v.sorunlu) ? say(v.sorunlu) + ' sipariş için müşteri aranmalı' : 'Siparişlerinle eşleşen teslim sorunu yok'} · Ayrıntı: programda Siparişler → 🚚 Kargo eşle</small>`; return; }
    m.innerHTML = `<b>🚚 ${FIRMA_AD}: ${v.okunan} gönderi okundu</b>
      <div class="s">${say(v.girilecek) ? `<span class="p y">✓ ${say(v.girilecek)} takip no girilecek</span>` : ''}${say(v.teslimYap) ? `<span class="p t">📬 ${say(v.teslimYap)} teslim edildi</span>` : ''}${say(v.kontrol) ? `<span class="p k">? ${say(v.kontrol)} kontrol et</span>` : ''}${say(v.sorunlu) ? `<span class="p x">🚨 ${say(v.sorunlu)} kargoda sorun</span>` : ''}${say(v.eksik) ? `<span class="p x">✗ ${say(v.eksik)} kargoya verilmemiş görünüyor</span>` : ''}${say(v.arasYok) ? `<span class="p k">🔎 ${say(v.arasYok)} Kargoya Verildi ama kargo listesinde yok</span>` : ''}${!say(v.girilecek) && !say(v.teslimYap) && !say(v.kontrol) && !say(v.eksik) && !say(v.arasYok) ? '<span class="p g">Yapılacak bir şey yok</span>' : ''}</div>
      <small>Ayrıntı: programda Siparişler → 🚚 Kargo eşle</small>${ipucu}`;
  }
  if (window.top === window) window.addEventListener('message', e => { const v = e.data && e.data.__ensarKargo; if (v && typeof v === 'object') rozet(v); });

  // ---------- izleme ----------
  let sonAnahtar = '', sonZ = 0, degisti = true, sonTam = 0, calisiyor = false, hemenZ = null;
  const bizim = n => n.nodeType === 1 && (n.id === 'ensar-asistan-kargo' || n.id === 'ensar-asistan-yazdir');
  try { new MutationObserver(kay => { if (degisti) return; if (kay.some(k => !(k.type === 'childList' && [...k.addedNodes, ...k.removedNodes].length && [...k.addedNodes, ...k.removedNodes].every(bizim)))) { degisti = true; clearTimeout(hemenZ); hemenZ = setTimeout(() => { tara().catch(() => {}); }, 400); } })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true }); } catch (e) {}
  async function tara() {
    if (!canli()) { clearInterval(zaman); return; }
    if (!document.body || calisiyor) return;
    if (!degisti && Date.now() - sonTam < 60000) return; // rapor değişmedi: yeniden ölçme
    degisti = false; sonTam = Date.now(); calisiyor = true;
    try { await tara2(); } finally { calisiyor = false; }
  }
  async function tara2() {
    const T = tablo(document); if (!T) return;
    const l = satirlar(document, T); if (!l.length) return;
    const metin = document.body.innerText || '', ar = aralik(metin, l);
    const anahtar = JSON.stringify([ar, l]);
    if (anahtar === sonAnahtar && Date.now() - sonZ < 10 * 60000) return;
    sonAnahtar = anahtar; sonZ = Date.now();
    rozet({ durum: 'okuyor' });
    const te = TE_SAYFA(document);
    const x = await yolla('/kargo', { firma: FIRMA, bas: te ? '' : (ar.bas || ''), bit: te ? '' : (ar.bit || ''), gonderiler: l, uz: SURUM, liste: te ? 'teslimEdilmeyen' : '' });
    const v = Object.assign({ n: l.length }, x && x.veri || {}, { ok: !!(x && x.ok && x.veri && x.veri.ok) });
    // "3 gün öncesinden kontrol": başlangıç tarihi yakınsa hatırlat
    const gun = t => { const m = /(\d{1,2})[./](\d{1,2})[./](\d{4})/.exec(t || ''); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; };
    const b = gun(ar.bas), sinir = new Date(); sinir.setHours(0, 0, 0, 0); sinir.setDate(sinir.getDate() - 3);
    if (te) v.teListe = true;
    else if (b && b > sinir) v.ipucu = 'Geç girilen kargolar kaçmasın: Başlangıç Tarihi\'ni 3 gün öncesine al.';
    // DHL raporu sayfa sayfa: hepsi okunsun diye "Sayfada 100" seçilmeli
    const sy = /(\d+)\s*kay[ıi]ttan\s*(\d+)\s*-\s*(\d+)\s*aras[ıi]/i.exec(metin);
    if (sy && +sy[3] - +sy[2] + 1 < +sy[1]) v.ipucu = `Rapor ${sy[1]} kayıt, ekranda ${+sy[3] - +sy[2] + 1} tanesi var: aşağıdan "Sayfada 100" seç (ya da sayfaları tek tek aç), hepsi okunsun.`;
    rozet(v);
  }
  const zaman = setInterval(() => { tara().catch(() => {}); }, 2000);
  setTimeout(() => { tara().catch(() => {}); }, 800);
})();
