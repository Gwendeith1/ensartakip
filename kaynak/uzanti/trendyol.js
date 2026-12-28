// Trendyol satıcı paneli (partner.trendyol.com): sipariş listesini ve Aktif Ürünler listesini OKUR, programa yollar; köşede özet gösterir.
// Panelde hiçbir şeye tıklamaz, hiçbir alana yazmaz. Hesap ve kayıt programdadır (app/trendyol.js).
(() => {
  if (globalThis.__ensarTrendyol && globalThis.__ensarTrendyol()) return;
  const canli = () => { try { return !!(chrome.runtime && chrome.runtime.id); } catch (e) { return false; } };
  globalThis.__ensarTrendyol = canli;
  document.querySelectorAll('#ensar-trendyol').forEach(e => e.remove());
  const SURUM = chrome.runtime.getManifest().version;
  const yolla = govde => new Promise(r => { try { chrome.runtime.sendMessage({ yol: '/trendyol', govde: Object.assign({ uz: SURUM }, govde) }, x => { void chrome.runtime.lastError; r(x || { ok: false }); }); } catch (e) { r({ ok: false }); } });
  const esc = t => String(t == null ? '' : t).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  const temiz = t => String(t || '').replace(/\s+/g, ' ').trim(), tl = n => Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const saat = z => new Date(z).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }), gun = z => new Date(z).toDateString() === new Date().toDateString() ? 'bugün' : new Date(z).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
  const SEKME = { created: ['yeni', 'CREATED'], processing: ['isleme', 'PROCESSING'], shipped: ['tasima', 'SHIPPED'], delivered: ['teslim', 'DELIVERED'] };
  const AY = ['ocak', 'şubat', 'mart', 'nisan', 'mayıs', 'haziran', 'temmuz', 'ağustos', 'eylül', 'ekim', 'kasım', 'aralık'];
  const id = (k, ad) => { const e = k && k.querySelector(`[data-testid="${ad}"]`); return e ? temiz(e.textContent) : ''; };

  /* ---------- siparişler ---------- */
  function sipOku() {
    const m = /^\/orders\/shipment-packages\/([a-z]+)/.exec(location.pathname), s = m && SEKME[m[1]]; if (!s) return null;
    const t = [...document.querySelectorAll('table')].find(x => x.querySelector('th[data-testid="orderInformation"]'));
    const tab = document.querySelector(`[data-testid="${s[1]}_TAB_TRIGGER"]`); if (!t || !tab || tab.getAttribute('aria-selected') !== 'true') return null;
    // sekme değişirken eski satırlar kısa süre ekranda kalabilir: sayfa başlığı bu sekmenin adı değilse bekle
    const ad = document.querySelector('[data-testid="page-tab-name"]'), tabYazi = temiz(tab.textContent); if (ad && !tabYazi.startsWith(temiz(ad.textContent))) return null;
    const B = [...t.querySelectorAll('thead th')].map(x => x.getAttribute('data-testid')), L = [];
    for (const r of t.querySelectorAll('tbody tr')) {
      if (r.cells.length < 6) continue; const h = a => r.cells[B.indexOf(a)], paket = id(r, 'shipment-package-package-no').replace(/\D/g, ''); if (!paket) continue;
      const bilgi = temiz((h('orderInformation') || {}).textContent), kg = h('cargo'), ft = h('invoice'), ks = /(\d+)\s*gün\s*(\d+)\s*saat\s*(\d+)\s*dakika/i.exec(bilgi), gc = /(\d+)\s*gün\s*gecikmiş/i.exec(bilgi);
      L.push({ paket, no: id(r, 'shipment-package-order-number'), alici: id(r, 'shipment-package-customer-name'), tarih: id(r, 'shipment-package-order-date'), tutar: id(ft, 'total-amount-value') || (/₺\s*[\d.,]+/.exec((ft || {}).textContent || '') || [''])[0],
        kargo: kg && kg.querySelector('img') ? kg.querySelector('img').alt || '' : '', kargoNo: id(kg, 'cargo-number-text'), desi: (/Desi:?\s*([\d.,]+)/i.exec(temiz((kg || {}).textContent)) || [])[1] || 0,
        fatura: ft && ft.querySelector('[data-testid="invoice-status-waiting-badge"]') ? false : ft && ft.querySelector('[data-testid="invoice-status-invoiced-badge"]') ? true : null, kurumsal: /kurumsal fatura/i.test((ft || {}).textContent || ''), mesaj: /sipariş mesajı/i.test((h('customer') || {}).textContent || ''),
        gec: gc ? +gc[1] : /gecikmiş/i.test(bilgi) ? 0.1 : 0, kalanDk: ks ? +ks[1] * 1440 + +ks[2] * 60 + +ks[3] : null,
        kalem: [...r.querySelectorAll('[data-testid="line-item"]')].map((k, i) => ({ ad: id(k, 'line-item-product-name'), adet: +id(k, 'line-item-amount') || 1, stok: id(k, 'line-item-stock-code-value'), barkod: id(k, 'line-item-barcode-value'), fiyat: temiz(([...r.querySelectorAll('[data-testid="unit-price-value"]')][i] || {}).textContent) })) });
    }
    const n = /(\d+)\s*Paket/i.exec(tabYazi), sayi = n ? +n[1] : 0, g = /Son Güncelleme:\s*(\d{1,2})\s+(\S+)\s+(\d{4})\s+(\d{1,2}):(\d{2})/i.exec(document.body.textContent || ''), ay = g ? AY.indexOf(g[2].toLocaleLowerCase('tr')) : -1;
    const yukleniyor = !L.length && (sayi > 0 || !g); if (yukleniyor) return null;
    return { tur: 'siparis', sekme: s[0], tam: L.length === sayi, gz: ay >= 0 ? new Date(+g[3], ay, +g[1], +g[4], +g[5], 59).getTime() : 0, l: L, _t: t };
  }
  // "Kargo Etiketini … Yazdır" tıklamasını not et (yalnız dinler)
  document.addEventListener('click', e => {
    if (!canli()) return; const yol = e.composedPath().filter(x => x.nodeType === 1), b = yol.find(x => /^(BUTTON|BL-BUTTON|A)$/.test(x.tagName) && /kargo etiketini/i.test(x.textContent || '')); if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
    const r = yol.find(x => x.tagName === 'TR'), p = r && id(r, 'shipment-package-package-no').replace(/\D/g, ''); if (p) yolla({ tur: 'etiket', paket: p }).then(() => { anahtar = ''; });
  }, true);

  /* ---------- Aktif Ürünler ---------- */
  const kirli = new Set(); // fiyat/stok kutusuna yazılıp henüz Güncelle denmemiş satır: yarım değer okunmasın
  const satirBarkod = r => { const li = [...r.querySelectorAll('sc-product-info li')].find(x => /^Barkod/i.test(temiz(x.textContent))); return li && li.querySelector('p') ? temiz(li.querySelector('p').textContent) : ''; };
  document.addEventListener('input', e => { const r = e.target && e.target.closest && e.target.closest('[class*="product-list-item-"]'); if (r) kirli.add(satirBarkod(r)); }, true);
  document.addEventListener('click', e => { const y = e.composedPath().filter(x => x.nodeType === 1), b = y.find(x => /^(BUTTON|BL-BUTTON)$/.test(x.tagName) && /^güncelle$/i.test(temiz(x.textContent).toLocaleLowerCase('tr'))), r = b && y.find(x => /product-list-item-/.test(x.className || '')); if (r) { const k = satirBarkod(r); setTimeout(() => { kirli.delete(k); }, 3000); } }, true);
  function urunOku() {
    if (!/^\/product-listing\/on-sale/.test(location.pathname)) return null;
    const bas = [...document.querySelectorAll('.thead')].find(x => /Ürün Bilgisi/.test(x.textContent)); if (!bas) return null;
    const B = [...bas.querySelectorAll('.th')].map(x => temiz(x.textContent)), si = re => B.findIndex(x => re.test(x)), K = { kod: si(/^Stok Kodu/), kom: si(/^Komisyon/), fiyat: si(/^Trendyol Satış Fiyatı/), stok: si(/^Stok(?! Kodu)/), bb: si(/^Buybox/) };
    if (K.fiyat < 0 || K.stok < 0 || K.kom < 0) return null; const L = [];
    for (const r of document.querySelectorAll('[class*="product-list-item-"]')) {
      const T = [...r.children].filter(x => /(^|\s)td(\s|$)/.test(x.className)), inf = r.querySelector('sc-product-info'), barkod = satirBarkod(r); if (T.length !== B.length || !inf || !barkod || kirli.has(barkod)) continue;
      const li = ad => { const x = [...inf.querySelectorAll('li')].find(y => temiz(y.textContent).startsWith(ad)); return x && x.querySelector('p') ? temiz(x.querySelector('p').textContent) : ''; }, a = inf.shadowRoot && inf.shadowRoot.querySelector('a'), kutu = i => { const x = T[i].querySelector('input'); return x ? x.value : ''; };
      L.push({ barkod, ad: temiz(a ? a.textContent : ''), model: li('Model Kodu'), stokKodu: temiz(T[K.kod] ? T[K.kod].textContent : '') || li('Stok Kodu'), kom: (/%\s*([\d.,]+)/.exec(T[K.kom].textContent) || [])[1] || '', fiyat: kutu(K.fiyat), stok: kutu(K.stok),
        buybox: K.bb >= 0 ? (/Kazanan Fiyat\s*([\d.,]+)/i.exec(temiz(T[K.bb].textContent)) || [])[1] || '' : '', sira: K.bb >= 0 ? (/^\s*(\d+)/.exec(temiz(T[K.bb].textContent)) || [])[1] || 0 : 0, _r: r });
    }
    return L.length ? { tur: 'urun', l: L } : null;
  }

  /* ---------- köşe paneli ---------- */
  let kok = null, g = null, kucuk = false, veri = null, hata = '', anahtar = '', surer = false, sonIstek = 0, deneme = 0;
  try { kucuk = localStorage.getItem('ensarTyKucuk') === '1'; } catch (e) {}
  function kur() {
    if (kok && kok.isConnected) return; kok = document.createElement('div'); kok.id = 'ensar-trendyol'; g = kok.attachShadow({ mode: 'open' });
    g.innerHTML = `<style>:host{all:initial}*{box-sizing:border-box}.k{position:fixed;left:12px;bottom:60px;z-index:2147483000;width:330px;background:#161615;color:#F4F4F1;border-radius:14px;box-shadow:0 18px 44px -14px rgba(0,0,0,.55);font:13px/1.45 "Segoe UI",system-ui,sans-serif;overflow:hidden}
      .k.kc{width:auto}.b{display:flex;align-items:center;gap:8px;padding:9px 12px;cursor:pointer}.b i{font:800 14px/22px "Segoe UI";width:22px;height:22px;border-radius:7px;background:#FFC20E;color:#161615;text-align:center;flex:none}.b b{flex:1}.b button{all:unset;cursor:pointer;color:#B9B9B2;padding:0 4px;font-size:15px}
      .c{padding:0 12px 11px;max-height:46vh;overflow:auto}.r{display:inline-block;border-radius:999px;padding:2px 10px;margin:0 5px 5px 0;font-weight:700;font-size:12px;background:#2C2C2A}.r.k1{background:#C4342A}.r.k2{background:#FFC20E;color:#161615}
      .s{border-top:1px solid #30302D;padding:7px 0}.s b{font-weight:700}.s small{display:block;color:#B9B9B2;font-size:12px}.s .k1{color:#FF9A90}.s .k2{color:#FFD766}.s button{all:unset;cursor:pointer;background:#FFC20E;color:#161615;font-weight:700;font-size:12px;border-radius:999px;padding:3px 11px;margin-top:4px}p{margin:4px 0;color:#B9B9B2}
      @media print{.k{display:none}}</style><div class="k"></div>`; document.documentElement.appendChild(kok);
    g.addEventListener('click', e => { const k = e.target.closest('[data-kop]'); if (k) { navigator.clipboard.writeText(k.dataset.kop).then(() => { const t = k.textContent; k.textContent = '✓ Kopyalandı'; setTimeout(() => { k.textContent = t; }, 1400); }); return; } if (e.target.closest('.b')) { kucuk = !kucuk; try { localStorage.setItem('ensarTyKucuk', kucuk ? '1' : '0'); } catch (x) {} ciz(); } });
  }
  function ciz(tur) {
    if (tur) ciz.tur = tur; kur(); const k = g.querySelector('.k'); k.classList.toggle('kc', kucuk); const s = veri && veri.say;
    let ic = '', oz = '';
    if (hata) ic = `<p>${esc(hata)}</p>`;
    else if (!veri) ic = '<p>Okunuyor…</p>';
    else if (ciz.tur === 'siparis') {
      ic = (s.gecikti ? `<span class="r k1">${s.gecikti} gecikmiş</span>` : '') + (s.bugun ? `<span class="r k2">${s.bugun} bugün gitmeli</span>` : '') + `<span class="r">${s.acik} bekleyen</span>` + (s.fatura ? `<span class="r">${s.fatura} fatura bekliyor</span>` : '');
      ic += veri.sip.filter(x => x.sure || x.etiket).map(x => `<div class="s"><b>#${esc(x.no)}</b> ${x.sure === 'gecikti' ? `<span class="k1">${x.sonGec} gün gecikti</span>` : x.sure ? '<span class="k2">bugün gitmeli</span>' : ''}${x.etiket ? `<small>Etiketi ${gun(x.etiket)} ${saat(x.etiket)} yazdırdın</small>` : ''}</div>`).join('');
      oz = s.gecikti ? s.gecikti + ' gecikmiş' : s.bugun ? s.bugun + ' bugün gitmeli' : s.acik + ' bekleyen';
    } else {
      const U = veri.urun, bk = U.filter(u => u.site).length; oz = (s.bitti + s.fiyat) ? (s.bitti + s.fiyat) + ' ürüne bak' : bk + ' ürün eşleşti';
      ic = `<p>${bk} / ${U.length} ürün EnsarShop'la eşleşti${bk < U.length && U.some(u => !u.site && !u.bulunamadi) ? ', kalanlar aranıyor…' : ''}</p>` + U.slice().sort((a, b) => (b.bitti - a.bitti) || (!!b.degisti - !!a.degisti)).map(u => `<div class="s"><b>${esc((u.ad || u.barkod).slice(0, 60))}</b>${!u.site ? `<small>${u.bulunamadi ? 'Sitede bulunamadı, programda linkini ver' : 'Sitede aranıyor'}</small>` : `${u.bitti ? '<small class="k1">Sitede bitti, burada ' + u.stok + ' adet satışta</small>' : ''}${u.degisti ? `<small class="k2">Site fiyatı ${tl(u.degisti.eski)} → ${tl(u.degisti.yeni)}</small>` : ''}<small>Site ${u.site.fiyat ? tl(u.site.fiyat) + ' TL' : '?'}, stok ${u.site.stok == null ? '?' : u.site.stok}. Burada ${tl(u.fiyat)} TL${u.simdi ? `, eline ${tl(u.simdi.kalan)} kalıyor` : ''}</small>${u.oneri ? `<button data-kop="${u.oneri.fiyat}">${tl(u.oneri.fiyat)} TL kopyala</button> <small style="display:inline">%${tl(u.kom)} + ${tl(u.desi)} desi</small>` : ''}`}</div>`).join('');
    }
    k.innerHTML = `<div class="b"><i>e</i><b>${kucuk ? esc(oz || 'Trendyol') : 'Trendyol'}</b><button title="${kucuk ? 'Aç' : 'Küçült'}">${kucuk ? '▴' : '▾'}</button></div>${kucuk ? '' : `<div class="c">${ic}</div>`}`;
  }
  const yalin = o => Object.assign({}, o, { _t: undefined, l: o.l.map(x => { const y = Object.assign({}, x); delete y._r; return y; }) });
  async function tur() {
    if (!canli()) { clearInterval(zam); if (kok) kok.remove(); return; }
    if (document.hidden || surer) return; let o = null; try { o = sipOku() || urunOku(); } catch (e) { o = null; }
    if (!o) { if (kok && !/^\/(orders\/shipment-packages\/(created|processing|shipped|delivered)|product-listing\/on-sale)/.test(location.pathname)) { kok.remove(); kok = null; anahtar = ''; veri = null; } return; }
    // kalan süre her dakika değiştiği için anahtara girmez (bayat sekme durumu yeniden yollamasın)
    const y = yalin(o), a = JSON.stringify([o.tur, o.sekme, o.tam, y.l.map(x => Object.assign({}, x, { kalanDk: 0 }))]);
    const eksik = o.tur === 'urun' && veri && veri.urun && veri.urun.some(u => !u.site && !u.bulunamadi) && deneme < 25 && Date.now() - sonIstek > 6000; // eşleşme arka planda sürerken ara sıra sor
    if (a === anahtar && !eksik && !(hata && Date.now() - sonIstek > 15000)) return;
    surer = true; sonIstek = Date.now(); if (a === anahtar) deneme++; else deneme = 0; if (a !== anahtar) { veri = null; if (!kok) ciz(o.tur); }
    try { const r = await yolla(y); if (r.ok && r.veri && r.veri.ok) { veri = r.veri; hata = ''; anahtar = a; } else { hata = /durum 404/.test(r.hata || '') ? 'Ensar Asistan programını güncelle.' : 'Ensar Asistan programı kapalı görünüyor.'; anahtar = a; } } finally { surer = false; }
    ciz(o.tur);
  }
  (globalThis.__ensarOkunan ||= {}).trendyol = { ad: 'Trendyol satıcı paneli', ver: () => { let o = null; try { o = sipOku() || urunOku(); } catch (e) {} if (!o) return []; return o.tur === 'siparis' ? o.l.map(x => ({ ad: 'Paket ' + x.paket, deger: x.no, metin: x.no, tur: 'kimlik' })) : o.l.map(x => ({ ad: x.barkod, deger: x.fiyat + ' / ' + x.stok, el: x._r, tur: 'tamam' })); } };
  const zam = setInterval(tur, 1200); setTimeout(tur, 400);
})();
