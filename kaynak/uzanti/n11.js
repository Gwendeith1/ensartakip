// N11 fiyat hesabı: ensarshop.com ürün sayfasında sitedeki fiyatı okur, N11 komisyonu ve N11 Özel Kargo (Aras) ücretini ekler.
// Ürünü kaydeder (n11:<kod>): N11 sayfasındaki 'Fiyatları doldur' bu kayıttan fiyatı alır; 'Kopyala'/'Doldur' ürünü "N11'de açıldı"
// diye işaretler, arka plan sonra site fiyatını izler. Sayfaya yalnızca küçük bir kutu ekler; sitenin hiçbir şeyine dokunmaz.
(() => {
  if (window.__ensarN11) return; window.__ensarN11 = true;
  const E = globalThis.ENSAR_N11; if (!E) return;
  const { ARAS, TARIH, tl, tam, sayi, hesap, kargoBul, kodN, yapistir } = E;

  function siteFiyat() { const e = document.querySelector('.product-price-new') || document.querySelector('.product-price'); const n = e ? sayi(e.textContent) : NaN; return n > 0 ? n : NaN; }
  function stokKodu() { const m = document.querySelector('meta[itemprop="productID"]'); return m ? (m.getAttribute('content') || '').replace(/^isbn:/i, '').trim() : ''; }
  const meta = p => { const m = document.querySelector('meta[itemprop="' + p + '"]'); return m ? m.getAttribute('content') || '' : ''; };
  const st = (k, v) => new Promise(r => { try { if (v === undefined) chrome.storage.local.get(k, x => r(x && x[k])); else chrome.storage.local.set({ [k]: v }, () => r()); } catch (e) { r(undefined); } });
  const esc = t => String(t || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  const gun = z => { const d = new Date(z); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); };

  async function kur() {
    const fiyat = siteFiyat();
    if (!(fiyat > 0) || !/\/urun\//.test(location.pathname)) return;
    const kod = stokKodu(), anahtar = kod ? 'n11:' + kodN(kod) : '';
    (globalThis.__ensarOkunan ||= {}).urunSayfa = { ad: 'EnsarShop ürün sayfası', ver: () => [{ ad: 'Site fiyatı', deger: tl(siteFiyat()), el: document.querySelector('.product-price-new') || document.querySelector('.product-price'), tur: 'tamam' }, { ad: 'Ürün adı', deger: (document.querySelector('h1') || {}).textContent || '', el: document.querySelector('h1') }, { ad: 'Stok kodu', deger: stokKodu(), tur: 'kimlik' }, { ad: 'Barkod (GTIN)', deger: meta('gtin13'), tur: 'kimlik' }] };
    const ay = Object.assign({ kom: 17, desi: 1, acik: false }, await st('n11Ayar') || {});
    // ürün kaydı: N11 sayfası fiyatı buradan alır
    let kayit = anahtar ? (await st(anahtar)) || {} : null;
    if (kayit) {
      const h1 = document.querySelector('h1');
      Object.assign(kayit, { kod, ad: (h1 && h1.textContent.trim()) || document.title, url: location.origin + location.pathname, gtin: meta('gtin13'), site: fiyat, gz: Date.now() });
      if (kayit.acik) {
        if (Math.abs(fiyat - kayit.acik.site) >= 0.01) { const yeni = hesap(fiyat, kayit.acik.kargo, kayit.acik.kom); kayit.degisti = { z: (kayit.degisti && kayit.degisti.yeni === fiyat) ? kayit.degisti.z : Date.now(), eski: kayit.acik.site, yeni: fiyat, yeniN11: yeni && yeni.n11 }; }
        else delete kayit.degisti;
      }
      await st(anahtar, kayit);
    }
    const kok = document.createElement('div'); kok.id = 'ensar-n11';
    kok.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:2147483646';
    const g = kok.attachShadow({ mode: 'open' });
    g.innerHTML = `<style>
      :host{all:initial}*{box-sizing:border-box;font-family:system-ui,Segoe UI,sans-serif}
      .hap{display:flex;align-items:center;gap:8px;background:#5B2C83;color:#fff;border:0;border-radius:999px;padding:8px 14px;font:600 13px system-ui;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.25)}
      .hap b{font-size:15px} .hap.uy{background:#B3261E}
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
      .acildi{font-size:12px;margin:0 0 8px;padding:7px 9px;border-radius:8px;background:#EAF5EE;color:#1E5B34}
      .acildi.uy{background:#FDECEA;color:#8C1D18}
    </style><div id="y"></div>`;
    const y = g.getElementById('y');
    let sonuc = null, kopyalandi = false;
    const ozet = () => sonuc ? `Komisyon −${tl(sonuc.kom)} · Kargo −${tl(sonuc.kargo)} → elinde <b>${tl(sonuc.kalan)} TL</b>` : 'Komisyon ya da kargo geçersiz.';
    const acildiSatir = () => {
      if (!kayit || !kayit.acik) return '';
      if (kayit.degisti) return `<div class="acildi uy">⚠ N11'de ${gun(kayit.acik.z)} tarihinde ${tam(kayit.acik.n11)} TL ile açıldı; o gün site fiyatı ${tl(kayit.acik.site)} idi, şimdi ${tl(fiyat)}. N11 fiyatını güncelle.</div>`;
      return `<div class="acildi">✓ N11'de ${gun(kayit.acik.z)} tarihinde ${tam(kayit.acik.n11)} TL ile açıldı.</div>`;
    };
    function ciz() {
      sonuc = hesap(fiyat, kargoBul(ay.desi, ay.kargoElle), +ay.kom);
      if (!ay.acik) {
        const uy = kayit && kayit.degisti;
        y.innerHTML = `<button class="hap ${uy ? 'uy' : ''}" title="N11 fiyat hesabı (Ensar Asistan)">${uy ? '⚠ ' : ''}N11 <b>${sonuc ? tam(sonuc.n11) + ' TL' : '?'}</b></button>`;
        y.firstChild.onclick = () => { ay.acik = true; st('n11Ayar', ay); ciz(); };
        return;
      }
      const ds = Object.keys(ARAS).map(d => `<option value="${d}" ${String(ay.desi) === d ? 'selected' : ''}>${d} desi · ${tl(ARAS[d])}</option>`).join('');
      y.innerHTML = `<div class="kutu"><div class="ust"><span>N11 fiyatı · Ensar Asistan</span><button id="kap" title="Küçült">–</button></div><div class="ic">
        ${acildiSatir()}
        <div class="s"><span>Site fiyatı</span><b>${tl(fiyat)} TL</b></div>
        <div class="s"><span>Komisyon % <small style="color:#999">(tahmini)</small></span><input id="kom" type="number" step="0.5" min="0" max="80" value="${ay.kom}"></div>
        <div class="s"><span>Aras (N11 özel)</span><select id="desi">${ds}<option value="elle" ${ay.desi === 'elle' ? 'selected' : ''}>Elle yaz…</option></select></div>
        ${ay.desi === 'elle' ? `<div class="s"><span>Kargo TL</span><input id="kel" type="number" step="0.01" min="0" value="${ay.kargoElle ?? ''}"></div>` : ''}
        <div class="son"><small>N11 satış fiyatı (piyasa fiyatına da aynısı)</small><b>${sonuc ? tam(sonuc.n11) + ' TL' : '—'}</b></div>
        <button class="kop ${kopyalandi ? 'ok' : ''}" id="kop" ${sonuc ? '' : 'disabled'}>${kopyalandi ? 'Kopyalandı ✓ · N11\'de açıldı diye kaydedildi' : 'Kopyala'}</button>
        <div class="dk"><span id="oz">${ozet()}</span><br>
        ${kod ? 'Stok kodu: ' + esc(kod) + ' · ' : ''}Gerçek komisyon N11'deki pencerede okunur; orada 'Fiyatları doldur' ile doğrusu yazılır.<br>Kargo tablosu ${TARIH} · <a href="https://www.n11.com/kampanyalar/ozel-kargo-kampanyasi" target="_blank" rel="noopener">güncel mi bak</a></div>
      </div></div>`;
      g.getElementById('kap').onclick = () => { ay.acik = false; st('n11Ayar', ay); ciz(); };
      const kom = g.getElementById('kom');
      kom.oninput = () => { ay.kom = sayi(kom.value) || 0; kopyalandi = false; st('n11Ayar', ay); guncelle(); };
      g.getElementById('desi').onchange = e => { ay.desi = e.target.value === 'elle' ? 'elle' : +e.target.value; kopyalandi = false; st('n11Ayar', ay); ciz(); };
      const kel = g.getElementById('kel');
      if (kel) kel.oninput = () => { ay.kargoElle = sayi(kel.value) || 0; kopyalandi = false; st('n11Ayar', ay); guncelle(); };
      g.getElementById('kop').onclick = async () => {
        if (!sonuc) return;
        const metin = yapistir(sonuc.n11);
        try { await navigator.clipboard.writeText(metin); } catch (e) { const t = document.createElement('textarea'); t.value = metin; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
        if (kayit) { kayit.acik = { z: Date.now(), site: fiyat, n11: sonuc.n11, kom: +ay.kom, desi: ay.desi, kargo: sonuc.kargo, nereden: 'kopyala' }; delete kayit.degisti; await st(anahtar, kayit); }
        kopyalandi = true; ciz();
      };
    }
    // yazarken kutu yeniden çizilmesin (imleç kaçmasın): yalnızca sonuç alanlarını tazele
    function guncelle() {
      sonuc = hesap(fiyat, kargoBul(ay.desi, ay.kargoElle), +ay.kom);
      const b = g.querySelector('.son b'), kop = g.getElementById('kop');
      if (b) b.textContent = sonuc ? tam(sonuc.n11) + ' TL' : '—';
      if (kop) { kop.disabled = !sonuc; kop.className = 'kop'; kop.textContent = 'Kopyala'; }
      const oz = g.getElementById('oz'); if (oz) oz.innerHTML = ozet();
    }
    ciz();
    (document.body || document.documentElement).appendChild(kok);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(kur, 300)); else setTimeout(kur, 300);
})();
