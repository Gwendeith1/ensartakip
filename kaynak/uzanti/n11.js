// N11 fiyat hesabı: ensarshop.com ürün sayfasında sitedeki fiyatı okur, N11 komisyonu ve N11 Özel Kargo (Aras) desi ücretini ekler.
// Formül: N11 fiyatı = (site fiyatı + kargo) ÷ (1 − komisyon). Böylece komisyon N11 fiyatından kesilip kargo ödendikten sonra
// elde site fiyatı kalır. Sayfaya yalnızca küçük bir kutu ekler; sitenin hiçbir şeyine dokunmaz, hiçbir yere veri göndermez.
(() => {
  if (window.__ensarN11) return; window.__ensarN11 = true;
  // n11.com/kampanyalar/ozel-kargo-kampanyasi — Aras Kargo, desi → TL (16.12.2026'da okundu).
  // 1 desi: tabloda 90,50 (KDV belirsiz); kullanıcı isteğiyle şimdilik 150 TL güvenli değer.
  const ARAS = { 1: 150.00, 2: 92.14, 3: 102.81, 4: 113.82, 5: 122.05, 6: 132.97, 7: 141.02, 8: 150.45, 9: 159.07, 10: 170.09, 11: 179.27, 12: 185.87, 13: 194.30 };
  const TARIH = '16.12.2026';
  const tl = n => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const sayi = t => { t = String(t || '').replace(/[^\d.,]/g, ''); if (!t) return NaN; if (/,\d{1,2}$/.test(t)) t = t.replace(/\./g, '').replace(',', '.'); else t = t.replace(/,/g, ''); return parseFloat(t); };

  function siteFiyat() {
    const e = document.querySelector('.product-price-new');
    let n = e ? sayi(e.textContent) : NaN;
    if (!(n > 0)) {
      for (const m of document.querySelectorAll('meta[itemprop="price"]')) {
        const onceki = m.previousElementSibling;
        if (onceki && onceki.getAttribute('itemprop') === 'priceType') continue; // üstü çizili fiyat
        n = parseFloat(m.getAttribute('content')); if (n > 0) break;
      }
    }
    return n > 0 ? n : NaN;
  }
  function stokKodu() { const m = document.querySelector('meta[itemprop="productID"]'); return m ? (m.getAttribute('content') || '').replace(/^isbn:/i, '') : ''; }

  // Saf hesap (test edilebilir)
  function hesap(fiyat, kargo, komYuzde) {
    const k = komYuzde / 100;
    if (!(fiyat > 0) || !(kargo >= 0) || !(k >= 0 && k < 0.9)) return null;
    const n11 = Math.ceil(((fiyat + kargo) / (1 - k)) * 100 - 1e-6) / 100;
    const kom = Math.round(n11 * k * 100) / 100;
    return { n11, kom, kargo, kalan: Math.round((n11 - kom - kargo) * 100) / 100 };
  }
  window.__ensarN11Hesap = hesap;

  const st = (k, v) => new Promise(r => { try { if (v === undefined) chrome.storage.local.get(k, x => r(x && x[k])); else chrome.storage.local.set({ [k]: v }, () => r()); } catch (e) { r(undefined); } });

  async function kur() {
    const fiyat = siteFiyat();
    if (!(fiyat > 0) || !/\/urun\//.test(location.pathname)) return;
    const ay = Object.assign({ kom: 17, desi: 1, acik: false }, await st('n11Ayar') || {});
    const kok = document.createElement('div'); kok.id = 'ensar-n11';
    kok.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:2147483646';
    const g = kok.attachShadow({ mode: 'open' });
    g.innerHTML = `<style>
      :host{all:initial}*{box-sizing:border-box;font-family:system-ui,Segoe UI,sans-serif}
      .hap{display:flex;align-items:center;gap:8px;background:#5B2C83;color:#fff;border:0;border-radius:999px;padding:8px 14px;font:600 13px system-ui;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.25)}
      .hap b{font-size:15px}
      .kutu{width:300px;background:#fff;color:#1d1d1f;border-radius:14px;box-shadow:0 10px 34px rgba(0,0,0,.28);overflow:hidden}
      .ust{display:flex;justify-content:space-between;align-items:center;background:#5B2C83;color:#fff;padding:9px 12px;font:600 13px system-ui}
      .ust button{background:none;border:0;color:#fff;font-size:18px;cursor:pointer;line-height:1}
      .ic{padding:12px}
      .s{display:flex;justify-content:space-between;align-items:center;margin:0 0 8px;font-size:13px;color:#444}
      .s input{width:96px}.s select{width:138px}.s input,.s select{padding:5px 7px;border:1px solid #ccc;border-radius:7px;font:600 13px system-ui;text-align:right}
      .son{margin:10px 0 6px;padding:10px;border-radius:10px;background:#F3ECF9;text-align:center}
      .son small{display:block;font-size:11px;color:#5B2C83;font-weight:600}
      .son b{font-size:24px;color:#3A1458}
      .kop{width:100%;padding:9px;border:0;border-radius:9px;background:#5B2C83;color:#fff;font:600 14px system-ui;cursor:pointer}
      .kop.ok{background:#1E7B3A}
      .dk{font-size:11.5px;color:#666;line-height:1.5;margin-top:8px}
      .dk a{color:#5B2C83}
    </style><div id="y"></div>`;
    const y = g.getElementById('y');
    let sonuc = null, kopyalandi = false;
    const ozet = () => sonuc ? `Komisyon −${tl(sonuc.kom)} · Kargo −${tl(sonuc.kargo)} → elinde <b>${tl(sonuc.kalan)} TL</b>` : 'Komisyon ya da kargo geçersiz.';
    function ciz() {
      const kargo = ay.desi === 'elle' ? +(ay.kargoElle || 0) : ARAS[ay.desi] || 0;
      sonuc = hesap(fiyat, kargo, +ay.kom);
      if (!ay.acik) {
        y.innerHTML = `<button class="hap" title="N11 fiyat hesabı (Ensar Asistan)">N11 <b>${sonuc ? tl(sonuc.n11) + ' TL' : '?'}</b></button>`;
        y.firstChild.onclick = () => { ay.acik = true; st('n11Ayar', ay); ciz(); };
        return;
      }
      const ds = Object.keys(ARAS).map(d => `<option value="${d}" ${String(ay.desi) === d ? 'selected' : ''}>${d} desi · ${tl(ARAS[d])}</option>`).join('');
      y.innerHTML = `<div class="kutu"><div class="ust"><span>N11 fiyatı · Ensar Asistan</span><button id="kap" title="Küçült">–</button></div><div class="ic">
        <div class="s"><span>Site fiyatı</span><b>${tl(fiyat)} TL</b></div>
        <div class="s"><span>Komisyon %</span><input id="kom" type="number" step="0.5" min="0" max="80" value="${ay.kom}"></div>
        <div class="s"><span>Aras (N11 özel)</span><select id="desi">${ds}<option value="elle" ${ay.desi === 'elle' ? 'selected' : ''}>Elle yaz…</option></select></div>
        ${ay.desi === 'elle' ? `<div class="s"><span>Kargo TL</span><input id="kel" type="number" step="0.01" min="0" value="${ay.kargoElle ?? ''}"></div>` : ''}
        <div class="son"><small>N11 satış fiyatı (piyasa fiyatına da aynısı)</small><b>${sonuc ? tl(sonuc.n11) + ' TL' : '—'}</b></div>
        <button class="kop ${kopyalandi ? 'ok' : ''}" id="kop" ${sonuc ? '' : 'disabled'}>${kopyalandi ? 'Kopyalandı ✓' : 'Kopyala'}</button>
        <div class="dk"><span id="oz">${ozet()}</span><br>
        ${stokKodu() ? 'Stok kodu: ' + stokKodu().replace(/[<>&"]/g, '') + ' · ' : ''}Kargo tablosu ${TARIH} · <a href="https://www.n11.com/kampanyalar/ozel-kargo-kampanyasi" target="_blank" rel="noopener">güncel mi bak</a></div>
      </div></div>`;
      g.getElementById('kap').onclick = () => { ay.acik = false; st('n11Ayar', ay); ciz(); };
      const kom = g.getElementById('kom');
      kom.oninput = () => { ay.kom = sayi(kom.value) || 0; kopyalandi = false; st('n11Ayar', ay); guncelle(); };
      g.getElementById('desi').onchange = e => { ay.desi = e.target.value === 'elle' ? 'elle' : +e.target.value; kopyalandi = false; st('n11Ayar', ay); ciz(); };
      const kel = g.getElementById('kel');
      if (kel) kel.oninput = () => { ay.kargoElle = sayi(kel.value) || 0; kopyalandi = false; st('n11Ayar', ay); guncelle(); };
      g.getElementById('kop').onclick = async () => {
        if (!sonuc) return;
        const metin = tl(sonuc.n11).replace(/\./g, ''); // 4157,23
        try { await navigator.clipboard.writeText(metin); } catch (e) { const t = document.createElement('textarea'); t.value = metin; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
        kopyalandi = true; ciz();
      };
    }
    // Yazarken kutu yeniden çizilmesin (imleç kaçmasın): yalnızca sonuç alanlarını tazele
    function guncelle() {
      const kargo = ay.desi === 'elle' ? +(ay.kargoElle || 0) : ARAS[ay.desi] || 0;
      sonuc = hesap(fiyat, kargo, +ay.kom);
      const b = g.querySelector('.son b'), kop = g.getElementById('kop');
      if (b) b.textContent = sonuc ? tl(sonuc.n11) + ' TL' : '—';
      if (kop) { kop.disabled = !sonuc; kop.className = 'kop'; kop.textContent = 'Kopyala'; }
      const oz = g.getElementById('oz'); if (oz) oz.innerHTML = ozet();
    }
    ciz();
    (document.body || document.documentElement).appendChild(kok);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(kur, 300)); else setTimeout(kur, 300);
})();
