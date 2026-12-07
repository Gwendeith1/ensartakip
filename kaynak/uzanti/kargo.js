// Ensar Asistan — kargo paneli okuyucu (şimdilik Aras Kargo "Gönderilen Kargolar" raporu).
// Rapor tablosunu ekranda gördüğü gibi okur ve gönderileri bilgisayardaki programa iletir. Panelde hiçbir şeye tıklamaz, hiçbir şey yazmaz.
(() => {
  if (window.__ensarKargo) return; window.__ensarKargo = true;
  const FIRMA = /araskargo\.com\.tr$/i.test(location.hostname) ? 'aras' : '';
  if (!FIRMA) return;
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
  const BASLIK = { 'kargo takipno': 'takip', 'kargo takip no': 'takip', 'alici adi': 'alici', 'sehir': 'sehir', 'irstarih': 'tarih', 'irs tarih': 'tarih', 'teslim tarihi': 'teslimTarih', 'teslim saati': 'teslimSaat', 'teslim alan': 'teslimAlan', 'adet': 'adet' };
  function tablo(belge) {
    const aday = {};
    for (const e of belge.querySelectorAll('td,th,div,span,a,b')) {
      const t = e.innerText; if (!t || t.length > 30 || e.childElementCount > 4) continue;
      const k = BASLIK[norm(t)]; if (!k) continue;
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
      sonuc.push({ takip: t, alici: al('alici'), sehir: al('sehir'), tarih: al('tarih'), teslimTarih: al('teslimTarih'), teslimSaat: al('teslimSaat'), teslimAlan: al('teslimAlan'), adet: al('adet') });
    }
    return sonuc.filter(x => x.alici && /\d{1,2}[./]\d{1,2}[./]\d{4}/.test(x.tarih));
  }
  function aralik(metin) {
    const m = /tarih aral[ıi]ğ[ıi]\s*:?\s*(\d{1,2}[./]\d{1,2}[./]\d{4})\s*-\s*(\d{1,2}[./]\d{1,2}[./]\d{4})/i.exec(metin);
    return m ? { bas: m[1], bit: m[2] } : {};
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
      </style><div class="r" title="Ensar Asistan · tıkla: küçült/büyüt"><div class="e">E</div><div class="m"></div></div>`;
      govde.querySelector('.r').onclick = () => { kucult = !kucult; govde.querySelector('.r').classList.toggle('kk', kucult); };
      document.documentElement.appendChild(kok);
    }
    const m = govde.querySelector('.m');
    if (v.durum === 'okuyor') { m.innerHTML = '<b>Ensar Asistan</b><small>Gönderi listesi okunuyor…</small>'; return; }
    if (!v.ok) { m.innerHTML = `<b>Ensar Asistan'a ulaşılamadı</b><small>Program kapalı olabilir. Programı açıp bu sayfayı yenile. (${v.n || 0} gönderi görüldü)</small>`; return; }
    const say = a => (a || []).length;
    const ipucu = v.ipucu ? `<small class="ip">💡 ${v.ipucu}</small>` : '';
    m.innerHTML = `<b>🚚 Aras: ${v.okunan} gönderi okundu</b>
      <div class="s">${say(v.girilecek) ? `<span class="p y">✓ ${say(v.girilecek)} takip no girilecek</span>` : ''}${say(v.teslimYap) ? `<span class="p t">📬 ${say(v.teslimYap)} teslim edildi</span>` : ''}${say(v.kontrol) ? `<span class="p k">? ${say(v.kontrol)} kontrol et</span>` : ''}${say(v.eksik) ? `<span class="p x">✗ ${say(v.eksik)} kargoya verilmemiş görünüyor</span>` : ''}${say(v.arasYok) ? `<span class="p k">🔎 ${say(v.arasYok)} Kargoya Verildi ama Aras'ta yok</span>` : ''}${!say(v.girilecek) && !say(v.teslimYap) && !say(v.kontrol) && !say(v.eksik) && !say(v.arasYok) ? '<span class="p g">Yapılacak bir şey yok</span>' : ''}</div>
      <small>Ayrıntı: programda Siparişler → 🚚 Kargo eşle</small>${ipucu}`;
  }
  if (window.top === window) window.addEventListener('message', e => { const v = e.data && e.data.__ensarKargo; if (v && typeof v === 'object') rozet(v); });

  // ---------- izleme ----------
  let sonAnahtar = '', sonZ = 0;
  async function tara() {
    if (!document.body) return;
    const T = tablo(document); if (!T) return;
    const l = satirlar(document, T); if (!l.length) return;
    const ar = aralik(document.body.innerText || '');
    const anahtar = JSON.stringify([ar, l]);
    if (anahtar === sonAnahtar && Date.now() - sonZ < 10 * 60000) return;
    sonAnahtar = anahtar; sonZ = Date.now();
    rozet({ durum: 'okuyor' });
    const x = await yolla('/kargo', { firma: FIRMA, bas: ar.bas || '', bit: ar.bit || '', gonderiler: l, uz: SURUM });
    const v = Object.assign({ n: l.length }, x && x.veri || {}, { ok: !!(x && x.ok && x.veri && x.veri.ok) });
    // "3 gün öncesinden kontrol": başlangıç tarihi yakınsa hatırlat
    const gun = t => { const m = /(\d{1,2})[./](\d{1,2})[./](\d{4})/.exec(t || ''); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; };
    const b = gun(ar.bas), sinir = new Date(); sinir.setHours(0, 0, 0, 0); sinir.setDate(sinir.getDate() - 3);
    if (b && b > sinir) v.ipucu = 'Geç girilen kargolar kaçmasın: Başlangıç Tarihi\'ni 3 gün öncesine al.';
    rozet(v);
  }
  setInterval(tara, 2000);
  setTimeout(tara, 800);
})();
