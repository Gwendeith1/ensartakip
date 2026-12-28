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
    ? { 'gonderi no': 'takip', 'alici musteri': 'alici', 'tarih': 'tarih', 'son durum': 'durum', 'teslim alan': 'teslimAlan', 'teslim tarihi': 'teslimTarih', 'desi': 'desi', 'desi/kg': 'desi', 'ucret': 'ucret', 'kargo ucreti': 'ucret' }
    : { 'kargo takipno': 'takip', 'kargo takip no': 'takip', 'alici adi': 'alici', 'sehir': 'sehir', 'irstarih': 'tarih', 'irs tarih': 'tarih', 'teslim tarihi': 'teslimTarih', 'teslim saati': 'teslimSaat', 'teslim alan': 'teslimAlan', 'adet': 'adet', 'iade': 'iade', 'desi': 'desi', 'desi/kg': 'desi', 'desi kg': 'desi', 'desikg': 'desi', 'toplam desi': 'desi', 'ucret': 'ucret', 'kargo ucreti': 'ucret', 'toplam ucret': 'ucret', 'navlun': 'ucret', 'navlun ucreti': 'ucret' };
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
    // başlık satırının bütün hücreleri: desi / parça / ücret kendi sütunundan okunsun, yan sütunun sayısı karışmasın
    const hucre = [...belge.querySelectorAll('td,th')].filter(e => { if (e.querySelector('td,th')) return false; const r = e.getBoundingClientRect(); return r.width && Math.abs((r.top + r.bottom) / 2 - y) < 20; })
      .map(e => ({ ad: temiz(e.innerText), r: e.getBoundingClientRect() })).filter(h => h.ad && h.ad.length < 40);
    const tur = a => { a = norm(a); return /desi/.test(a) ? 'desi' : /^(parca|adet|koli|kap)( |$)/.test(a) ? 'parca' : /ucret|tutar|navlun|bedel|^fiyat$/.test(a) && !/tahsil|mal |kapida|deger|kdv$/.test(a) ? 'ucret' : 'x'; };
    hucre.forEach(h => { h.tur = tur(h.ad); });
    return { hucre, baslik: hucre.map(h => h.ad).join(' | ').slice(0, 400), sutun: aday, alt: Math.max(...Object.values(aday).map(r => r.bottom)) };
  }
  function sutunBul(T, x) {
    for (const k in T.sutun) { const r = T.sutun[k]; if (x >= r.left && x <= r.right) return k; }
    let en = null, ed = 1e9; for (const k in T.sutun) { const r = T.sutun[k], d = Math.abs((r.left + r.right) / 2 - x); if (d < ed) { ed = d; en = k; } }
    return ed < 60 ? en : null;
  }
  const SATIR = new Map(); // takip → {satir, e}: rapordaki satır öğeleri (etiket ve vurgulama için)
  function satirlar(belge, T) {
    const tk = T.sutun.takip, sonuc = [], gorulen = new Set(); SATIR.clear();
    for (const e of belge.querySelectorAll('td,div,span,a,nobr')) {
      if (e.childElementCount > 2 || (e.closest && e.closest('.ensar-kt'))) continue;
      const tc = e.textContent; if (!tc || tc.length > 40 || !/^\s*\d{9,16}\s*$/.test(tc)) continue; // ucuz ön eleme
      const t = temiz(e.innerText); if (!/^\d{9,16}$/.test(t)) continue;
      if ([...e.children].some(c => temiz(c.innerText) === t)) continue;
      const r = e.getBoundingClientRect(); if (!r.width || r.top < T.alt - 2) continue;
      const mx = (r.left + r.right) / 2; if (mx < tk.left - 10 || mx > tk.right + 10) continue;
      let satir = e.closest('tr') || e.parentElement;
      while (satir && satir !== belge.body) { const sr = satir.getBoundingClientRect(); if (sr.left <= T.sutun.alici.left + 5 && sr.right >= tk.left) break; satir = satir.parentElement; }
      if (!satir || satir === belge.body || gorulen.has(satir)) continue;
      gorulen.add(satir);
      const m = {}, dz = {};
      const yuru = belge.createTreeWalker(satir, NodeFilter.SHOW_TEXT); let n;
      while ((n = yuru.nextNode())) {
        const v = temiz(n.nodeValue); if (!v || (n.parentElement && n.parentElement.closest('.ensar-kt'))) continue;
        const rg = belge.createRange(); rg.selectNodeContents(n); const rr = rg.getBoundingClientRect(); if (!rr.width) continue;
        const ox = (rr.left + rr.right) / 2, hc = T.hucre.find(h => ox >= h.r.left && ox <= h.r.right); if (hc && hc.tur !== 'x' && /\d/.test(v)) (dz[hc.tur] ||= []).push(v);
        const k = sutunBul(T, ox); if (k) (m[k] ||= []).push(v);
      }
      const al = k => (m[k] || []).join(' ').trim();
      const x = { takip: t, alici: al('alici'), sehir: al('sehir'), tarih: al('tarih'), teslimTarih: al('teslimTarih'), teslimSaat: al('teslimSaat'), teslimAlan: al('teslimAlan').replace(/^\s*(?:[\d.]+,\d{1,2}\s*(?:TL|₺)?\s*)+/i, ''), adet: al('adet'), durum: al('durum'), iade: al('iade'), desi: al('desi'), ucret: al('ucret') };
      if (dz.desi && T.hucre.filter(h => h.tur === 'desi').length === 1) x.desi = ((dz.parca || []).slice(0, 1).concat(dz.desi)).join(' ');
      if (dz.ucret) x.ucret = dz.ucret.join(' ');
      // Aras: ücret sütunu 'teslim alan' sütununa karışıyor ('161,09 AD SOYAD') → ücret olarak al
      if (!x.ucret && FIRMA === 'aras') { const u = /^\s*((?:[\d.]+,\d{1,2}\s*(?:TL|₺)?\s*)+)/i.exec(al('teslimAlan')); if (u) x.ucret = u[1].trim(); }
      if (FIRMA === 'dhl') { // "01.12.2026 14:21:57" → tarih + saat; yalnızca "Teslim Edildi" ise teslim say
        const m = /(\d{1,2}[./]\d{1,2}[./]\d{4})\s+(\d{1,2}:\d{2})/.exec(x.teslimTarih);
        if (m && /teslim edildi/i.test(x.durum)) { x.teslimTarih = m[1]; x.teslimSaat = m[2]; } else { x.teslimTarih = ''; x.teslimAlan = ''; }
      }
      const A = T.sutun.alici, ac = A ? [...satir.querySelectorAll('td,th')].find(c => { const q = c.getBoundingClientRect(), mx = (q.left + q.right) / 2; return mx >= A.left - 5 && mx <= A.right + 5; }) : null;
      sonuc.push(x); SATIR.set(t, { satir, e, ac });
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
      .git-l{display:flex;flex-wrap:wrap;gap:5px;margin:7px 0 5px;max-width:520px}
      .m b .es{font-weight:500;color:#b9b9b3}
      .git{font:600 12px/1 'Segoe UI',system-ui,sans-serif;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#fff;border-radius:999px;padding:6px 11px;transition:background .15s,border-color .15s}
      button.git{cursor:pointer} button.git:hover{background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.32)}
      .git.k{border-color:rgba(255,107,91,.6);color:#FFB4A8} .git.t{border-color:rgba(255,160,80,.6);color:#FFC48A} .git.y{border-color:rgba(110,210,150,.55);color:#9FE3B8} .git.m{border-color:rgba(130,170,255,.5);color:#B8CCFF}
      .git.yok{border-style:dashed;color:#c9c9c4;cursor:help}
      .git em{font-style:normal;opacity:.75;margin-left:3px;font-variant-numeric:tabular-nums}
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
      govde.querySelector('.r').onclick = e => { if (e.composedPath().some(n => n.classList && n.classList.contains('git'))) return; kucult = !kucult; govde.querySelector('.r').classList.toggle('kk', kucult); };
      document.documentElement.appendChild(kok);
    }
    const m = govde.querySelector('.m');
    if (v.durum === 'okuyor') { m.innerHTML = '<b>Ensar Asistan</b><small>Gönderi listesi okunuyor…</small>'; return; }
    if (!v.ok) { m.innerHTML = `<b>Ensar Asistan'a ulaşılamadı</b><small>Program kapalı olabilir. Programı açıp bu sayfayı yenile. (${v.n || 0} gönderi görüldü)</small>`; return; }
    const say = a => (a || []).length;
    const ipucu = v.ipucu ? `<small class="ip">💡 ${v.ipucu}</small>` : '';
    if (v.teListe) { m.innerHTML = `<b>🚨 Teslim edilmeyenler: ${v.okunan} gönderi okundu</b><small>${say(v.sorunlu) ? say(v.sorunlu) + ' sipariş için müşteri aranmalı' : 'Siparişlerinle eşleşen teslim sorunu yok'} · Ayrıntı: programda Siparişler → 🚚 Kargo eşle</small>`; return; }
    // sayılar: ekranda açık rapor satırlarından (seçilen tarih aralığı); program geneli değil
    const yl = v.yerel || {};
    const G = [['sorun', yl.sorun || 0, 'kargoda sorun', 'k'], ['gir', yl.gir || 0, 'takip no girilecek', 'y'], ['teslim', yl.teslim || 0, 'Teslim Edildi yapılacak', 'm'], ['kontrol', yl.kontrol || 0, 'kontrol et', 't'], ['yok', yl.yok || 0, 'eşleşmedi, faturaya bak', 't'], ['degil', yl.degil || 0, 'bizim değil', 'k']].filter(x => x[1]);
    // Aras'ta adı geçmeyenler Aras okuma aralığına göre hesaplanır: yalnızca Aras sayfasında
    const Y = FIRMA === 'aras' ? [[say(v.eksik), 'kargoya verilmemiş görünüyor'], [say(v.arasYok), 'Kargoya Verildi ama listede yok']].filter(x => x[0]) : [];
    m.innerHTML = `<b>${FIRMA_AD}: ${yl.web != null ? yl.web + ' web siparişi gönderisi' : (yl.satir != null ? yl.satir : v.okunan) + ' gönderi okundu'}${yl.eslesen != null ? ` <span class="es">· ${yl.eslesen} siparişle eşleşti${yl.tamam ? ', ' + yl.tamam + ' tamam' : ''}</span>` : ''}</b>
      ${G.length || Y.length ? `<div class="git-l">${G.map(([g, n, ad, c]) => `<button class="git ${c}" data-g="${g}" title="Tıkla: rapordaki bu satırlara sırayla git">${n} ${ad}${GIT_SAY[g] ? ` <em>${GIT_SAY[g]}</em>` : ''}</button>`).join('')}${Y.map(([n, ad]) => `<span class="git yok" title="Bu siparişler rapordaki satırlarda yok; programda Siparişler → Kargo eşle'de listelenir">${n} ${ad}</span>`).join('')}</div>` : `<small>${yl.eslesen ? 'Bu aralıkta yapılacak iş yok' : 'Bu aralıkta siparişlerle eşleşen gönderi yok'}</small>`}
      <small>Satırlardaki etiketler hangi siparişe ait olduğunu gösterir · ayrıntı: programda Siparişler → Kargo eşle</small>${yl.desi ? `<small class="ip">⚠ ${yl.desi} gönderide desi / ücret yüksek — satırdaki kırmızı etikete bak</small>` : ''}${ipucu}`;
    m.querySelectorAll('button.git').forEach(b => b.onclick = e => { e.stopPropagation(); const her = w => { try { w.postMessage({ __ensarGit: { g: b.dataset.g } }, '*'); } catch (x) {} for (let i = 0; i < w.frames.length; i++) her(w.frames[i]); }; her(window); });
  }
  const GIT_SAY = {}; let sonRozetV = null;
  if (window.top === window) window.addEventListener('message', e => { const v = e.data && e.data.__ensarKargo; if (v && typeof v === 'object') { sonRozetV = v; rozet(v); } const r = e.data && e.data.__ensarGitSonuc; if (r && r.g) { GIT_SAY[r.g] = r.i + '/' + r.n; if (sonRozetV) rozet(sonRozetV); } });

  // ---------- izleme ----------
  let sonAnahtar = '', sonZ = 0, degisti = true, sonTam = 0, calisiyor = false, hemenZ = null;
  const bizim = n => n.nodeType === 1 && (n.id === 'ensar-asistan-kargo' || n.id === 'ensar-asistan-yazdir' || n.id === 'ensar-kt-stil' || n.id === 'ensar-gelistirici' || n.id === 'ensar-kim' || n.id === 'ensar-kim-k' || (n.classList && n.classList.contains('ensar-kt')));
  try { new MutationObserver(kay => { if (degisti) return; if (kay.some(k => !(k.type === 'childList' && [...k.addedNodes, ...k.removedNodes].length && [...k.addedNodes, ...k.removedNodes].every(bizim)))) { degisti = true; clearTimeout(hemenZ); hemenZ = setTimeout(() => { tara().catch(() => {}); }, 400); } })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true }); } catch (e) {}
  async function tara() {
    if (!canli()) { clearInterval(zaman); return; }
    if (!document.body || calisiyor) return;
    if (!degisti && Date.now() - sonTam < 60000) return; // rapor değişmedi: yeniden ölçme
    degisti = false; sonTam = Date.now(); calisiyor = true;
    try { await tara2(); } finally { calisiyor = false; }
  }
  // ---------- rapor satırlarına sipariş etiketi ----------
  let sonV = null;
  const GRUP_AD = { sorun: 'kargoda sorun', gir: 'takip no girilecek', teslim: 'Teslim Edildi yap', kontrol: 'kontrol et', tamam: '' };
  function satirStil() {
    if (document.getElementById('ensar-kt-stil')) return;
    const st = document.createElement('style'); st.id = 'ensar-kt-stil';
    st.textContent = `.ensar-kt{display:inline-flex!important;align-items:center;gap:3px;margin:0 0 0 6px;padding:0 7px;border-radius:999px;font:600 11px/1.7 'Segoe UI',system-ui,sans-serif!important;white-space:nowrap;vertical-align:middle;border:1px solid transparent;letter-spacing:0;text-transform:none;cursor:pointer}
      .ensar-kt:hover{filter:brightness(.94);text-decoration:underline} .ensar-kt.ac{opacity:.6}
      .ensar-kt.alt{display:flex!important;width:max-content;max-width:100%;margin:4px 0 1px;white-space:normal}
      .ensar-kt.g-gir{background:#E3F2E9;color:#1B6B3F;border-color:#9FD4B2} .ensar-kt.g-teslim{background:#E5EDFB;color:#1F4E9C;border-color:#B5CBF2} .ensar-kt.g-kontrol{background:#FDEBDB;color:#9A4A0C;border-color:#F0C9A6} .ensar-kt.g-sorun{background:#FCE7E5;color:#A3241E;border-color:#F1B8B2} .ensar-kt.g-desi{background:#A3241E;color:#fff;cursor:help} .ensar-kt.g-tamam{background:#F1F2EE;color:#62645F} .ensar-kt.g-yok{background:#FFF3C9;color:#6B5000;border-color:#E3C25A} .ensar-kt.g-degil{background:#A3241E;color:#fff}
      #ensar-kim{position:fixed;z-index:2147483645;width:280px;background:#fff;color:#1A1A19;border:1px solid #CBCDC6;border-radius:13px;box-shadow:0 18px 44px -12px rgba(0,0,0,.45);padding:12px 14px;font:400 13px/1.45 'Segoe UI',system-ui,sans-serif;text-align:left} #ensar-kim b{font-weight:700;font-size:14px;display:block} #ensar-kim p{margin:4px 0 0;color:#55574F} #ensar-kim button{display:block;width:100%;margin-top:8px;padding:8px 10px;border-radius:9px;border:1px solid #CBCDC6;background:#fff;color:#1A1A19;font:600 13px/1.3 'Segoe UI',system-ui,sans-serif;cursor:pointer;text-align:left} #ensar-kim button:hover{border-color:#1A1A19} #ensar-kim .kr{color:#A3241E;border-color:#F1B8B2}
      .ensar-kt-vurgu,.ensar-kt-vurgu > td{background:rgba(255,194,14,.18)!important} .ensar-kt-simdi,.ensar-kt-simdi > td{background:rgba(255,194,14,.42)!important;outline:2px solid #FFC20E;outline-offset:-2px}
      @media print{.ensar-kt,#ensar-kim{display:none!important}}`;
    (document.head || document.documentElement).appendChild(st);
  }
  // eşleşmeyen gönderi: ada göre Logo'da fatura aranır, sonuç buradan işaretlenir
  function kopyala(t) { const a = document.createElement('textarea'); a.id = 'ensar-kim-k'; a.value = t; a.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok; }
  const kimKapat = () => { const k = document.getElementById('ensar-kim'); if (k) k.remove(); };
  document.addEventListener('mousedown', e => { if (!e.target.closest || !e.target.closest('#ensar-kim')) kimKapat(); }, true);
  function kimAc(sp, g) {
    kimKapat(); const kp = kopyala(g.alici || ''), k = document.createElement('div'); k.id = 'ensar-kim'; const d = g.kim && g.kim.d, ekle = (tag, yazi, sinif) => { const e = document.createElement(tag); e.textContent = yazi; if (sinif) e.className = sinif; k.appendChild(e); return e; };
    ekle('b', g.alici || ''); ekle('p', kp ? "Ad kopyalandı. Logo'da Satış Faturaları'na yapıştırıp ara." : "Bu adı Logo'da Satış Faturaları'nda ara.");
    if (g.kanal) ekle('p', g.kanal + ' siparişiyle aynı ad.'); if (g.aday) ekle('p', 'Aynı adla site siparişi var: #' + g.aday + '. İkinci koli ya da değişim olabilir.');
    if (g.once) ekle('p', g.once === 'bizim' ? 'Bu ada daha önce "bizim" demiştin.' : 'Bu ada daha önce "bizim değil" demiştin.');
    const dg = (yazi, deger, sinif) => { ekle('button', yazi, sinif).onclick = async e => { e.target.disabled = true; e.target.textContent = 'Kaydediliyor…'; const x = await yolla('/kargo', { tur: 'kim', takip: g.takip, d: deger, uz: SURUM });
      if (!(x && x.ok && x.veri && x.veri.ok)) { e.target.disabled = false; e.target.textContent = 'Kaydedilemedi, program açık mı? Yeniden dene'; return; } kimKapat(); sonV = Object.assign({}, sonV, x.veri); satirEtiketle(sonV); rozet(sonV); }; };
    if (d !== 'bizim') dg('Faturası var, bizim', 'bizim'); if (d !== 'degil') dg('Fatura yok, bizim değil', 'degil', 'kr'); if (d) dg('İşareti kaldır', '');
    if (g.aday) ekle('button', '#' + g.aday + " siparişini aç").onclick = () => { kimKapat(); try { chrome.runtime.sendMessage({ sipAc: g.aday }, () => void chrome.runtime.lastError); } catch (e) {} };
    document.body.appendChild(k); const r = sp.getBoundingClientRect(), h = k.offsetHeight; k.style.left = Math.max(8, Math.min(r.left, innerWidth - 292)) + 'px'; k.style.top = (r.bottom + h + 12 > innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6) + 'px';
  }
  function satirEtiketle(v) {
    if (!v || !v.ok || v.teListe) return; satirStil();
    const no = {}, disari = new Set(), BG = {}; (v.gonderiler || []).forEach(g => { BG[g.takip] = g; if (g.no) no[g.takip] = g.no; else if (g.web === false) disari.add(g.takip); });
    const set = k => new Set(v[k] || []), S = { sorun: set('sorunlu'), gir: set('girilecek'), teslim: set('teslimYap'), kontrol: set('kontrol'), tamam: set('tamam') };
    const desiU = {}; (v.desi || []).forEach(x => { desiU[x.takip] = x; });
    const yerel = { desi: 0, sorun: 0, gir: 0, teslim: 0, kontrol: 0, tamam: 0, yok: 0, degil: 0, eslesen: 0, satir: SATIR.size, web: [...SATIR.keys()].filter(t => !disari.has(t)).length };
    for (const [t, { satir, e, ac }] of SATIR) {
      satir.querySelectorAll('.ensar-kt').forEach(x => x.remove()); delete satir.dataset.ensarG;
      const n = no[t]; if (!satir.isConnected) continue;
      if (!n) { const g = BG[t]; if (!g || !('kimBas' in v)) continue; // eski program: bilgi yok
        const d = g.kim && g.kim.d, tur = d === 'degil' ? 'degil' : d === 'bizim' || g.kanal ? 'tamam' : 'yok', sp = document.createElement('span'); sp.className = 'ensar-kt g-' + tur;
        sp.textContent = d === 'degil' ? 'Bizim değil' : d === 'bizim' ? 'Bizim ✓' : g.kanal ? g.kanal : 'Eşleşme yok · faturaya bak'; sp.title = 'Ensar Asistan: tıkla, ad kopyalanır; Logo\'da faturası var mı bakıp işaretle';
        sp.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); kimAc(sp, g); }, true); sp.addEventListener('mousedown', e => e.stopPropagation());
        if (ac && ac.isConnected) { sp.classList.add('alt'); ac.appendChild(sp); } else if (/^(TD|TH)$/.test(e.tagName)) e.appendChild(sp); else e.insertAdjacentElement('afterend', sp);
        if (tur !== 'tamam') { satir.dataset.ensarG = tur; yerel[tur]++; } continue; }
      const g = ['sorun', 'gir', 'teslim', 'kontrol', 'tamam'].find(k => S[k].has(n)) || 'tamam';
      const sp = document.createElement('span'); sp.className = 'ensar-kt g-' + g; sp.title = 'Ensar Asistan: sipariş #' + n + (GRUP_AD[g] ? ' · ' + GRUP_AD[g] : ' · tamam');
      sp.textContent = '#' + n + (GRUP_AD[g] ? ' · ' + GRUP_AD[g] : ' ✓');
      sp.title += " · tıkla: siparişi IdeaSoft'ta aç";
      sp.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); sp.classList.add('ac'); try { chrome.runtime.sendMessage({ sipAc: n }, x => { void chrome.runtime.lastError; sp.classList.remove('ac'); if (x && !x.ok && x.hata) alert('Ensar Asistan: ' + x.hata); }); } catch (er) { sp.classList.remove('ac'); } }, true);
      if (ac && ac.isConnected) { sp.classList.add('alt'); ac.appendChild(sp); } else if (/^(TD|TH)$/.test(e.tagName)) e.appendChild(sp); else e.insertAdjacentElement('afterend', sp);
      const du = desiU[t];
      if (du) { const d = document.createElement('span'); d.className = 'ensar-kt g-desi' + (ac && ac.isConnected ? ' alt' : ''); d.textContent = '⚠ ' + du.neden[0]; d.title = 'Ensar Asistan: ' + du.neden.join(' · ') + ' · programda Siparişler → Desi / ücret bak'; sp.insertAdjacentElement('afterend', d); yerel.desi++; }
      satir.dataset.ensarG = g; yerel[g]++; yerel.eslesen++;
    }
    v.yerel = yerel;
  }
  const GIT = {};
  window.addEventListener('message', ev => {
    const m = ev.data && ev.data.__ensarGit; if (!m || !m.g) return;
    const l = [...document.querySelectorAll('[data-ensar-g="' + m.g + '"]')]; if (!l.length) return;
    GIT[m.g] = ((GIT[m.g] ?? -1) + 1) % l.length;
    document.querySelectorAll('.ensar-kt-vurgu,.ensar-kt-simdi').forEach(x => x.classList.remove('ensar-kt-vurgu', 'ensar-kt-simdi'));
    l.forEach(x => x.classList.add('ensar-kt-vurgu')); l[GIT[m.g]].classList.add('ensar-kt-simdi');
    l[GIT[m.g]].scrollIntoView({ behavior: 'smooth', block: 'center' });
    clearTimeout(GIT.z); GIT.z = setTimeout(() => document.querySelectorAll('.ensar-kt-vurgu,.ensar-kt-simdi').forEach(x => x.classList.remove('ensar-kt-vurgu', 'ensar-kt-simdi')), 8000);
    try { window.top.postMessage({ __ensarGitSonuc: { g: m.g, i: GIT[m.g] + 1, n: l.length } }, '*'); } catch (e) {}
  });
  // 'Teslim Edildi yap' / 'takip no girilecek' denen siparişlerin IdeaSoft'taki güncel durumunu sor (API açıksa):
  // elle Teslim Edildi yapılmış ama program eski durumu biliyorsa listeden düşsün. Her sipariş en fazla 5 dk'da bir.
  const DOGRU = {};
  async function dogrula(v) {
    if (!v || !v.ok || v.teListe) return;
    const l = [...new Set([...(v.teslimYap || []), ...(v.girilecek || [])])].filter(n => !DOGRU[n] || Date.now() - DOGRU[n] > 5 * 60000).slice(0, 20);
    let yeni = false;
    for (const n of l) {
      DOGRU[n] = Date.now();
      const x = await yolla('/siparis-url', { no: n, host: location.hostname, dogrula: true, uz: SURUM });
      if (x && x.veri && x.veri.apiDegisti) yeni = true;
      if (!canli()) return;
    }
    if (yeni) { sonAnahtar = ''; degisti = true; tara().catch(() => {}); }
  }
  async function tara2() {
    const T = tablo(document); if (!T) return;
    const l = satirlar(document, T); if (!l.length) return;
    // geliştirici modu: okunan sütun başlıkları ve satırlar
    (globalThis.__ensarOkunan ||= {}).kargo = { ad: FIRMA_AD + ' raporu', ver: () => {
      const T2 = tablo(document); if (!T2) return [];
      const AD = { takip: 'Takip no', alici: 'Alıcı', sehir: 'Şehir', tarih: 'Tarih', teslimTarih: 'Teslim tarihi', teslimSaat: 'Teslim saati', teslimAlan: 'Teslim alan', durum: 'Son durum', iade: 'İade' };
      const c = Object.keys(T2.sutun).filter(k => AD[k]).map(k => ({ ad: 'sütun: ' + AD[k], deger: 'bulundu', r: T2.sutun[k], tur: k === 'takip' ? 'kimlik' : '' })).concat(T2.hucre.filter(h => h.tur !== 'x').map(h => ({ ad: 'sütun: ' + { desi: 'Desi', parca: 'Parça', ucret: 'Ücret' }[h.tur], deger: h.ad, r: h.r, tur: 'tamam' })));
      const G2 = {}; ((sonV && sonV.gonderiler) || []).forEach(g => { G2[g.takip] = g; });
      return c.concat([...SATIR].map(([t, s]) => { const g = G2[t], d = (l.find(x => x.takip === t) || {}); return { ad: g && g.no ? '#' + g.no + ' ile eşleşti' : g && g.web === false ? 'web siparişi değil' : 'eşleşen sipariş yok', deger: [t, d.alici, d.desi && d.desi + ' desi', d.ucret && d.ucret + ' TL'].filter(Boolean).join(' · '), el: s.satir, tur: g && g.no ? (s.satir.dataset.ensarG === 'sorun' || s.satir.dataset.ensarG === 'kontrol' ? 'uyari' : 'tamam') : 'sessiz' }; }));
    } };
    const metin = document.body.innerText || '', ar = aralik(metin, l);
    const anahtar = JSON.stringify([ar, l]);
    if (anahtar === sonAnahtar && Date.now() - sonZ < 2 * 60000) { satirEtiketle(sonV); return; }
    sonAnahtar = anahtar; sonZ = Date.now();
    const te = TE_SAYFA(document);
    if (!sonV || !!sonV.teListe !== !!te) rozet({ durum: 'okuyor' }); // tazelemede eski sonuç yerinde kalsın (kutu büyüyüp küçülmesin)
    const x = await yolla('/kargo', { firma: FIRMA, bas: te ? '' : (ar.bas || ''), bit: te ? '' : (ar.bit || ''), gonderiler: l, baslik: T.baslik || '', uz: SURUM, liste: te ? 'teslimEdilmeyen' : '' });
    const v = Object.assign({ n: l.length }, x && x.veri || {}, { ok: !!(x && x.ok && x.veri && x.veri.ok) });
    // "3 gün öncesinden kontrol": başlangıç tarihi yakınsa hatırlat
    const gun = t => { const m = /(\d{1,2})[./](\d{1,2})[./](\d{4})/.exec(t || ''); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; };
    const b = gun(ar.bas), sinir = new Date(); sinir.setHours(0, 0, 0, 0); sinir.setDate(sinir.getDate() - 3);
    if (te) v.teListe = true;
    else if (b && b > sinir) v.ipucu = 'Geç girilen kargolar kaçmasın: Başlangıç Tarihi\'ni 3 gün öncesine al.';
    // DHL raporu sayfa sayfa: hepsi okunsun diye "Sayfada 100" seçilmeli
    const sy = /(\d+)\s*kay[ıi]ttan\s*(\d+)\s*-\s*(\d+)\s*aras[ıi]/i.exec(metin);
    if (sy && +sy[3] - +sy[2] + 1 < +sy[1]) {
      // yalnızca görünümü değiştirir (sayfa başına kayıt), hiçbir kaydı değiştirmez; sayfa başına bir kez dener
      if (FIRMA === 'dhl' && sayfaBuyut(+sy[1])) v.ipucu = `Rapor ${sy[1]} kayıt: tümü tek sayfada gösteriliyor, birazdan hepsi okunacak.`;
      else v.ipucu = `Rapor ${sy[1]} kayıt, ekranda ${+sy[3] - +sy[2] + 1} tanesi var: aşağıdan "Sayfada 100" seç (ya da sayfaları tek tek aç), hepsi okunsun.`;
    }
    sonV = v; satirEtiketle(v);
    rozet(v);
    dogrula(v);
  }
  // DHL raporu sayfalı: sayfa başına kayıt seçimindeki en büyük seçeneği seç (yerel <select>); bulunamazsa false → ipucu gösterilir
  const buyutulen = new Set();
  function sayfaBuyut(toplam) {
    const ad = location.pathname + location.search + '|' + toplam; if (buyutulen.has(ad)) return false;
    buyutulen.add(ad);
    for (const sl of document.querySelectorAll('select')) {
      const op = [...sl.options].map(o => ({ o, n: +String(o.value || o.text).replace(/\D/g, '') })).filter(x => x.n > 0);
      if (op.length < 2 || op.length !== sl.options.length || !op.some(x => x.n >= 50)) continue; // yalnızca rakamlardan oluşan sayfa boyutu listesi
      const en = op.reduce((a, b) => b.n > a.n ? b : a);
      if (+String(sl.value).replace(/\D/g, '') >= en.n) return false;
      sl.value = en.o.value; en.o.selected = true;
      sl.dispatchEvent(new Event('input', { bubbles: true })); sl.dispatchEvent(new Event('change', { bubbles: true }));
      sonAnahtar = ''; return true;
    }
    return false;
  }
  try { chrome.runtime.onMessage.addListener(m => { if (m && m.ensarTazele === 'kargo' && canli()) { sonAnahtar = ''; degisti = true; tara().catch(() => {}); } }); } catch (e) {}
  const zaman = setInterval(() => { tara().catch(() => {}); }, 2000);
  setTimeout(() => { tara().catch(() => {}); }, 800);
})();
