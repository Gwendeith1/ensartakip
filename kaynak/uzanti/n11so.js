// N11 Satıcı Ofisi (so.n11.com): "Ürünü Satışa Aç" penceresinde komisyonu (sol alttaki "Komisyon: %13.5") okur, ürünü GTIN / stok kodu ile
// ensarshop kaydında bulur (ürün sayfası bir kez açılmış olmalı), N11 fiyatını hesaplar; kullanıcı "Fiyatları doldur"a basınca yalnızca
// "Piyasa Satış Fiyatı" ve "n11 Satış Fiyatı" alanlarına yazar ve geri okuyup doğrular. Başka alana dokunmaz, "Ürünü Satışa Aç"a basmaz.
(() => {
  if (window.__ensarN11so) return; window.__ensarN11so = true;
  const E = globalThis.ENSAR_N11; if (!E) return;
  const { ARAS, tl, tam, sayi, hesap, kargoBul, kodN, yapistir } = E;
  const esc = t => String(t || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  const stAl = k => new Promise(r => { try { chrome.storage.local.get(k, x => r(x || {})); } catch (e) { r({}); } });
  const stYaz = o => new Promise(r => { try { chrome.storage.local.set(o, () => r()); } catch (e) { r(); } });
  const metin = e => (e && (e.innerText || e.textContent) || '').replace(/\s+/g, ' ').trim();
  const gorunur = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };

  // başlık yazısını taşıyan en küçük öğe
  function baslikBul(kok, re) {
    let en = null;
    for (const e of kok.querySelectorAll('th,td,div,span,p,label,b,strong')) {
      const t = metin(e); if (!t || t.length > 40 || !re.test(t) || !gorunur(e)) continue;
      if (!en || en.contains(e)) en = e;
    }
    return en && (en.closest('th,[role=columnheader]') || en);
  }
  // başlığın sütununda, altında kalan en yakın öğe (geometri: tablo yapısı bilinmese de çalışır)
  function altindaki(kok, bas, secici) {
    const b = bas.getBoundingClientRect(), orta = (b.left + b.right) / 2;
    let en = null, enM = 1e9;
    for (const e of kok.querySelectorAll(secici)) {
      if (!gorunur(e)) continue;
      const r = e.getBoundingClientRect();
      if (r.top < b.bottom - 2 || r.top - b.bottom > 160) continue;
      if (orta < r.left - 4 || orta > r.right + 4) continue;
      const m = r.top - b.bottom; if (m < enM) { enM = m; en = e; }
    }
    return en;
  }
  function pencereBul() {
    const RE = /^n11\s*sat[ıi]ş\s*fiyat[ıi]$/i;
    const h = baslikBul(document.body, RE); if (!h) return null;
    let p = h; while (p && p !== document.body && !/ürünü\s*satışa\s*aç/i.test(metin(p))) p = p.parentElement;
    return p && p !== document.body ? { kok: p, n11Bas: h } : null;
  }
  function oku(P) {
    const { kok, n11Bas } = P;
    const piyBas = baslikBul(kok, /^piyasa\s*sat[ıi]ş\s*fiyat[ıi]$/i), stokBas = baslikBul(kok, /^stok\s*kodu$/i), gtinBas = baslikBul(kok, /^(gtin|barkod)/i);
    const n11In = altindaki(kok, n11Bas, 'input'), piyIn = piyBas && altindaki(kok, piyBas, 'input');
    const stokIn = stokBas && altindaki(kok, stokBas, 'input');
    let gtin = '';
    // GTIN hücresi: başlığın sütununda, altında, yalnızca 8–14 rakam yazan en yakın yaprak (ya da alan)
    if (gtinBas) {
      const b = gtinBas.getBoundingClientRect(), orta = (b.left + b.right) / 2; let enM = 1e9;
      for (const e of kok.querySelectorAll('*')) {
        if (e.children.length && e.tagName !== 'INPUT') continue;
        const t = (e.tagName === 'INPUT' ? e.value : metin(e)).trim(); if (!/^\d{8,14}$/.test(t) || !gorunur(e)) continue;
        const r = e.getBoundingClientRect(); if (r.top < b.bottom - 2 || r.top - b.bottom > 160 || r.right < b.left - 4 || r.left > b.right + 4) continue;
        const m = r.top - b.bottom + Math.abs((r.left + r.right) / 2 - orta) / 10; if (m < enM) { enM = m; gtin = t; }
      }
    }
    // N11 ürün başlığı (pencerenin üstündeki büyük bağlantı: 'Stryı 112005 Uzun ...')
    let baslik = '';
    for (const e of kok.querySelectorAll('a,h1,h2,h3,h4')) { const t = metin(e); if (t.length > 10 && t.length < 160 && /\d{4,}/.test(t) && gorunur(e)) { baslik = t; break; } }
    // komisyon pencerenin sol sütununda olabilir: bulunana dek birkaç kat yukarı çık
    let kom = NaN, kk = kok;
    for (let i = 0; kk && kk !== document.documentElement && i < 6; i++, kk = kk.parentElement) {
      const km = metin(kk).match(/Komisyon\s*:?\s*%\s*([\d.,]+)/i); if (km) { kom = parseFloat(km[1].replace(',', '.')); break; }
    }
    const adetBas = baslikBul(kok, /^stok\s*\(?adet\)?$/i), hazBas = baslikBul(kok, /^haz[ıi]rl[ıi]k\s*s[üu]resi/i), kdvBas = baslikBul(kok, /^kdv\s*oran[ıi]$/i);
    const adetIn = adetBas && altindaki(kok, adetBas, 'input'), hazIn = hazBas && altindaki(kok, hazBas, 'input');
    // KDV: yerel <select> ya da açılır kutu (sütundaki, başlığa en yakın kutu)
    const kdvEl = kdvBas && (altindaki(kok, kdvBas, 'select') || altindaki(kok, kdvBas, '[role=combobox],[class*=select],[class*=Select],[class*=dropdown],[class*=Dropdown]'));
    return { n11In, piyIn, stokIn, stok: stokIn ? stokIn.value.trim() : '', gtin, baslik, kom, adetIn, hazIn, kdvEl };
  }
  // Fiyat kaynağı: ensarshop ürün sayfası (gz) ya da IdeaSoft ürün düzenleme sayfası (idea.z) — hangisi yeniyse.
  function fiyatSec(x) {
    const a = x.site > 0 ? { f: x.site, z: x.gz || 0, ne: 'site sayfası' } : null;
    const b = x.idea && x.idea.fiyat > 0 ? { f: x.idea.fiyat, z: x.idea.z || 0, ne: 'IdeaSoft (' + x.idea.not + ')' } : null;
    if (!a && !b) return null;
    const s = !a ? b : !b ? a : (b.z > a.z ? b : a);
    const fark = a && b && Math.abs(a.f - b.f) >= 0.5 ? (s === a ? b : a) : null;
    return Object.assign({}, s, { fark });
  }
  // Yalnızca kesin eşleşme: GTIN aynı, ya da stok kodu aynı/tek benzer ve GTIN'ler çelişmiyor. Tahmin YOK (yanlış ürünün fiyatı yazılmasın).
  async function urunBul(o) {
    const hepsi = await stAl(null), K = Object.keys(hepsi).filter(k => k.startsWith('n11:')).map(k => hepsi[k]).filter(x => x && fiyatSec(x));
    const celismez = x => !(o.gtin && x.gtin && o.gtin !== x.gtin);
    if (o.gtin) { const g = K.find(x => x.gtin === o.gtin); if (g) return { k: g, nasil: 'GTIN' }; }
    const s = kodN(o.stok);
    if (s) {
      const t = K.find(x => kodN(x.kod) === s && celismez(x)); if (t) return { k: t, nasil: 'stok kodu' };
      const b = K.filter(x => { const a = kodN(x.kod); return a.length >= 6 && s.length >= 6 && (a.startsWith(s) || s.startsWith(a)) && celismez(x); });
      if (b.length === 1) return { k: b[0], nasil: 'stok kodu (' + b[0].kod + ')' };
    }
    // N11 başlığındaki ürün kodu (ör. 'Stryı 112005 …' ↔ STRYI.112005): rakam kısmı başlıkta ayrı bir sözcük olarak geçen TEK kayıt
    if (o.baslik) {
      const sozler = new Set(o.baslik.toLocaleUpperCase('tr').split(/[^A-Z0-9ĞÜŞİÖÇ]+/).filter(Boolean));
      const c = K.filter(x => { const r = String(x.kod || '').match(/\d{4,}/g); return r && r.some(d => sozler.has(d)) && celismez(x); });
      if (c.length === 1) return { k: c[0], nasil: 'N11 başlığındaki kod (' + c[0].kod + ')' };
    }
    const h = Object.keys(hepsi).filter(k => k.startsWith('n11:')).map(k => hepsi[k]).find(x => x && x.idea && x.idea.hata && ((o.gtin && x.gtin === o.gtin) || (s && kodN(x.kod) === s)));
    if (h) urunBul.hata = 'IdeaSoft sayfası okunamadı: ' + h.idea.hata; else urunBul.hata = '';
    return null;
  }
  // alanı kullanıcı yazmış gibi doldur: önce insertText (maskeli alanlar bunu sever), tutmazsa yerel setter + olaylar
  // KDV %20 seç: yerel select ise seçeneği ata; değilse kutuya tıkla, açılan listeden '%20' yazanı tıkla; sonra doğrula
  async function kdvSec(el, hedef) {
    if (!el) return false;
    const tut = t => new RegExp('^%?\\s*' + hedef + '$').test(String(t || '').replace(/\s+/g, ''));
    if (el.tagName === 'SELECT') {
      const op = [...el.options].find(o => tut(o.text) || tut(o.value)); if (!op) return false;
      const set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set; set.call(el, op.value);
      el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise(r => setTimeout(r, 150)); return tut(el.options[el.selectedIndex] && el.options[el.selectedIndex].text);
    }
    if (tut(metin(el))) return true;
    for (const t of ['mousedown', 'mouseup', 'click']) el.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, view: window }));
    await new Promise(r => setTimeout(r, 350));
    const sec = [...document.querySelectorAll('li,[role=option],div,span,a')].filter(e => !e.children.length && gorunur(e) && tut(metin(e)) && !(e.matches && e.matches('.deger,[class*=value],[class*=Value]')));
    if (sec.length !== 1 && !sec.some(e => e.closest('[role=listbox],ul,[class*=menu],[class*=option],[class*=dropdown]'))) return false;
    const h = sec.find(e => e.closest('[role=listbox],ul,[class*=menu],[class*=option],[class*=dropdown]')) || sec[0];
    for (const t of ['mousedown', 'mouseup', 'click']) h.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, view: window }));
    await new Promise(r => setTimeout(r, 300));
    return tut(metin(el));
  }
  // Teslimat Şablonu: 'Teslimat Şablonu Seç' kutusunu aç, listeden adı tam tutanı seç ('ensarkargo'); Escape GÖNDERME
  async function sablonSec(kok, ad) {
    const yap = () => [...kok.querySelectorAll('*')].filter(e => !e.children.length && gorunur(e));
    const tik = e => { for (const t of ['mousedown', 'mouseup', 'click']) e.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, view: window })); };
    const yer = yap().find(e => /^teslimat şablonu seç$/i.test(metin(e)));
    if (!yer) return yap().some(e => metin(e).toLowerCase() === ad) ? true : false; // zaten seçili (ya da kutu yok)
    tik(yer); await new Promise(r => setTimeout(r, 400));
    const L = [...document.querySelectorAll('*')].filter(e => !e.children.length && gorunur(e) && metin(e).toLowerCase() === ad);
    if (L.length !== 1) return false;
    const satir = L[0].closest('li,label,[role=option],[class*=option],[class*=item]') || L[0];
    tik(satir); await new Promise(r => setTimeout(r, 400));
    const radyo = satir.querySelector && satir.querySelector('input[type=radio]'); if (radyo && !radyo.checked) { tik(radyo); await new Promise(r => setTimeout(r, 300)); }
    return !yap().some(e => /^teslimat şablonu seç$/i.test(metin(e)));
  }
  async function yaz(el, deger, tamMi) {
    el.focus(); try { el.select(); } catch (e) {}
    let ok = false;
    try { ok = document.execCommand('insertText', false, deger); } catch (e) {}
    await new Promise(r => setTimeout(r, 60));
    const ayni = () => tamMi ? (el.value || '').trim() === deger : (el.value || '').replace(/\D/g, '') === deger;
    if (!ok || !ayni()) {
      const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set;
      set.call(el, deger);
      el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
    }
    el.dispatchEvent(new Event('blur', { bubbles: true })); el.blur();
    await new Promise(r => setTimeout(r, 250));
    return ayni();
  }

  let kutu = null, son = '', sonDoldur = 0;
  function kutuKur() {
    if (kutu) return kutu;
    const h = document.createElement('div'); h.id = 'ensar-n11so';
    h.style.cssText = 'position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:2147483647';
    const g = h.attachShadow({ mode: 'open' });
    g.innerHTML = `<style>:host{all:initial}*{box-sizing:border-box;font-family:system-ui,Segoe UI,sans-serif}
      .k{display:flex;align-items:center;gap:12px;background:#fff;color:#1d1d1f;border-radius:14px;box-shadow:0 10px 34px rgba(0,0,0,.3);padding:10px 12px;border-left:6px solid #5B2C83;max-width:1000px;font-size:13px}
      .k.uy{border-left-color:#C77700}.k.hata{border-left-color:#B3261E}.k.ok{border-left-color:#1E7B3A}
      .ad{font-weight:600;max-width:270px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      small{display:block;color:#666;font-size:11.5px;font-weight:400}
      .f{font-size:20px;font-weight:700;color:#3A1458;white-space:nowrap}
      select,input{padding:4px 6px;border:1px solid #ccc;border-radius:7px;font:600 12.5px system-ui}
      input{width:84px;text-align:right}
      button{border:0;border-radius:9px;padding:9px 14px;font:600 13.5px system-ui;cursor:pointer;background:#5B2C83;color:#fff;white-space:nowrap}
      button.ik{background:#eee;color:#333;padding:6px 9px;font-size:12px}
      .durum{font-size:12px;font-weight:600;min-width:200px;max-width:240px;line-height:1.35}.durum.ok{color:#1E7B3A}.durum.hata{color:#B3261E}</style><div class="k" id="k"></div>`;
    (document.body || document.documentElement).appendChild(h);
    kutu = { h, g, k: g.getElementById('k') };
    return kutu;
  }
  function kutuKaldir() { if (kutu) { kutu.h.remove(); kutu = null; son = ''; } }

  async function tara() {
    const P = pencereBul();
    if (!P) return kutuKaldir();
    const o = oku(P);
    if (!o.n11In) return kutuKaldir();
    (globalThis.__ensarOkunan ||= {}).n11so = { ad: 'N11 satışa açma penceresi', ver: () => o.n11In.isConnected ? [['GTIN', o.gtin, null, 'kimlik'], ['Ürün adı', o.baslik], ['Komisyon', o.kom >= 0 ? '%' + String(o.kom).replace('.', ',') : ''], ['Stok kodu', o.stokIn && o.stokIn.value, o.stokIn, 'kimlik'], ['Piyasa fiyatı', o.piyIn && o.piyIn.value, o.piyIn, 'tamam'], ['n11 fiyatı', o.n11In.value, o.n11In, 'tamam'], ['Stok adedi', o.adetIn && o.adetIn.value, o.adetIn, 'tamam'], ['Hazırlık süresi', o.hazIn && o.hazIn.value, o.hazIn, 'tamam'], ['KDV', o.kdvEl ? 'alan bulundu' : '', o.kdvEl, 'tamam']].map(([ad, deger, el, tur]) => ({ ad, deger: deger || (el ? '(boş)' : ''), el, tur })) : [] };
    const anahtar = [o.gtin, o.gtin ? '' : o.stok, o.kom, o.baslik].join('|');
    if (kutu && anahtar !== son && Date.now() - sonDoldur < 8000 && o.gtin && son.startsWith(o.gtin + '|')) return; // kendi doldurduğumuz alanlar yüzünden yeniden çizme
    if (anahtar === son && kutu) return;
    son = anahtar;
    const ay = Object.assign({ desi: 1 }, (await stAl('n11Ayar')).n11Ayar || {});
    const bul = await urunBul(o);
    const K = kutuKur();
    const komOk = o.kom >= 0 && o.kom < 90;
    let elleSite = NaN;
    const ciz = (durum) => {
      const fs = bul ? fiyatSec(bul.k) : null;
      const site = fs ? fs.f : elleSite;
      const kargo = kargoBul(ay.desi, ay.kargoElle);
      const s = komOk && site > 0 ? hesap(site, kargo, o.kom) : null;
      const ds = Object.keys(ARAS).map(d => `<option value="${d}" ${String(ay.desi) === d ? 'selected' : ''}>${d} desi · ${tl(ARAS[d])}</option>`).join('') + `<option value="elle" ${ay.desi === 'elle' ? 'selected' : ''}>Elle (${tl(+ay.kargoElle || 0)})</option>`;
      K.k.className = 'k' + (durum && durum.tur ? ' ' + durum.tur : (!bul || (fs && fs.fark) || !komOk) ? ' uy' : '');
      K.k.innerHTML = `
        <div><div class="ad" title="${esc(bul ? (bul.k.ad || bul.k.kod) : '')}">${bul ? esc(bul.k.ad || bul.k.kod) : '<span style="color:#B3261E">Ürün eşleşmedi</span>'}</div>
          <small>${bul ? 'Site fiyatı <b>' + tl(fs.f) + ' TL</b> · ' + esc(fs.ne) + ' · ' + esc(bul.nasil) + (fs.fark ? '<br><b style="color:#C77700">⚠ ' + esc(fs.fark.ne) + ' ' + tl(fs.fark.f) + ' TL diyor — hangisi doğru, kontrol et</b>' : '') : (urunBul.hata ? '<b style="color:#B3261E">' + esc(urunBul.hata) + '</b><br>' : '') + 'Bu ürünün fiyatı bende yok (GTIN ' + esc(o.gtin || '—') + ', stok kodu ' + esc(o.stok || '—') + ').<br>IdeaSoft\'ta ürünü aç ya da site fiyatını yaz: <input id="es" placeholder="6580">'}</small></div>
        <div><small>Komisyon</small><b>${komOk ? '%' + String(o.kom).replace('.', ',') : '<span style="color:#B3261E">okunamadı</span>'}</b></div>
        <div><small>Aras (N11 özel)</small><select id="ds">${ds}</select></div>
        <div><small>N11 fiyatı</small><span class="f">${s ? tam(s.n11) + ' TL' : '—'}</span></div>
        <div><small>Stok</small><b>${fs && bul.k.idea && bul.k.idea.stok != null ? bul.k.idea.stok : '<span style="color:#C77700" title="IdeaSoft\'ta ürün sayfasını aç">?</span>'}</b></div>
        <button id="dol" ${s ? '' : 'disabled style="opacity:.5;cursor:default"'}>Doldur</button>
        ${durum ? `<span class="durum ${durum.tur || ''}">${durum.m}</span>` : ''}
        <button class="ik" id="tsh" title="Çalışmazsa bunu kopyalayıp Claude'a gönder">Yapıyı kopyala</button>`;
      const dsE = K.g.getElementById('ds');
      dsE.onchange = async () => { ay.desi = dsE.value === 'elle' ? 'elle' : +dsE.value; const t = (await stAl('n11Ayar')).n11Ayar || {}; await stYaz({ n11Ayar: Object.assign(t, { desi: ay.desi }) }); ciz(); };
      const es = K.g.getElementById('es');
      if (es) { es.value = elleSite > 0 ? String(elleSite) : ''; es.oninput = () => { elleSite = sayi(es.value); const f = K.g.querySelector('.f'); const s2 = komOk && elleSite > 0 ? hesap(elleSite, kargoBul(ay.desi, ay.kargoElle), o.kom) : null; f.textContent = s2 ? tam(s2.n11) + ' TL' : '—'; const d = K.g.getElementById('dol'); d.disabled = !s2; d.style.opacity = s2 ? '' : '.5'; }; }
      K.g.getElementById('dol').onclick = async () => {
        sonDoldur = Date.now();
        const db = K.g.getElementById('dol'); db.disabled = true; db.textContent = 'Dolduruluyor…';
        const fs2 = bul ? fiyatSec(bul.k) : null;
        const site = fs2 ? fs2.f : elleSite;
        const s2 = komOk && site > 0 ? hesap(site, kargoBul(ay.desi, ay.kargoElle), o.kom) : null; if (!s2) return;
        const o2 = oku(P), v = yapistir(s2.n11), sorun = [];
        const a = o2.piyIn ? await yaz(o2.piyIn, v) : false, b = await yaz(o2.n11In, v);
        if (!a) sorun.push('piyasa fiyatı'); if (!b) sorun.push('n11 fiyatı');
        // diğer alanlar: stok kodu ve stok IdeaSoft'tan, hazırlık 1 gün, KDV %20 (kullanıcının sabit kuralı)
        const idea = bul && bul.k.idea && !bul.k.idea.hata ? bul.k.idea : null;
        if (bul && bul.k.kod && o2.stokIn) { if (!(await yaz(o2.stokIn, bul.k.kod, true))) sorun.push('stok kodu'); } else sorun.push('stok kodu (bilinmiyor)');
        if (idea && idea.stok != null && o2.adetIn) { if (!(await yaz(o2.adetIn, String(idea.stok)))) sorun.push('stok adedi'); } else sorun.push('stok adedi (' + (o2.adetIn ? 'IdeaSoft\'ta ürünü aç' : 'alan yok') + ')');
        if (o2.hazIn) { if (!(await yaz(o2.hazIn, '1'))) sorun.push('hazırlık süresi'); } else sorun.push('hazırlık süresi (alan yok)');
        if (!(await kdvSec(o2.kdvEl, '20'))) sorun.push('KDV %20');
        if (!(await sablonSec(P.kok, 'ensarkargo'))) sorun.push('Teslimat Şablonu (ensarkargo)');
        if (a && b) {
          if (bul) { const k = bul.k; k.acik = { z: Date.now(), site, n11: s2.n11, kom: o.kom, desi: ay.desi, kargo: s2.kargo, nereden: 'n11' }; delete k.degisti; await stYaz({ ['n11:' + kodN(k.kod)]: k }); }
          ciz({ tur: sorun.length ? 'uy' : 'ok', m: '✓ Fiyat ' + tam(s2.n11) + ' TL' + (idea && idea.stok != null ? ', stok ' + idea.stok : '') + ', hazırlık 1, KDV %20, şablon ensarkargo' + (sorun.length ? '<br><span style="color:#B3261E">Elle doldur: ' + esc(sorun.join(', ')) + '</span>' : '') + '<br>Kontrol edip "Ürünü Satışa Aç"a sen bas.' });
        } else ciz({ tur: 'hata', m: '✗ Fiyat alanlarına yazılamadı — elle yaz: ' + v + (sorun.length ? '<br>Ayrıca: ' + esc(sorun.join(', ')) : '') });
      };
      K.g.getElementById('tsh').onclick = async () => {
        const sat = [];
        const gez = (e, d) => { if (sat.length > 400 || d > 14) return; const t = e.children.length ? '' : metin(e).slice(0, 40); sat.push('  '.repeat(d) + e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.') : '') + (e.tagName === 'INPUT' ? ' [' + (e.type || '') + ' name=' + (e.name || '') + ' ph=' + (e.placeholder || '') + ' val=' + (e.value || '') + ']' : '') + (t ? ' "' + t + '"' : '')); for (const c of e.children) gez(c, d + 1); };
        gez(P.kok, 0);
        const ozet = 'Ensar N11 teşhis\nokunan: ' + JSON.stringify({ gtin: o.gtin, stok: o.stok, kom: o.kom, piy: !!o.piyIn, n11: !!o.n11In }) + '\n' + sat.join('\n');
        try { await navigator.clipboard.writeText(ozet); } catch (e) {}
        ciz({ m: 'Yapı panoya kopyalandı' });
      };
    };
    ciz();
  }
  try { chrome.storage.onChanged.addListener(ch => { if (Object.keys(ch).some(k => k.startsWith('n11:')) && Date.now() - sonDoldur > 8000) { const d = kutu && kutu.k.querySelector('.durum.ok'); if (!d) { son = ''; tara().catch(() => {}); } } }); } catch (e) {}
  let zm = null;
  const gozcu = new MutationObserver(() => { clearTimeout(zm); zm = setTimeout(() => tara().catch(() => {}), 400); });
  gozcu.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  tara().catch(() => {});
})();
