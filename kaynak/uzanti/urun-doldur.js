// "Ürün Doldur": Claude'un hazırladığı metni IdeaSoft ürün düzenleme sayfasına tek seferde yazar (24.12 iş kaydındaki adımların aynısı).
// Kaydet'e ASLA basmaz, Escape göndermez. Alan adları gerçek kayıttan: #name (ürün adı; SEO kutusundaki Hedef Kelime de aynı id), #sku, #barcode, #slug, #pageTitle, #metaKeywords, #metaDescription, #volumetricWeight, #status, TinyMCE.
(() => {
  if (window.__ensarUrunDoldur || window.top !== window) return; window.__ensarUrunDoldur = true;
  const $ = s => document.querySelector(s), bekle = ms => new Promise(r => setTimeout(r, ms));
  const canli = () => { try { return !!chrome.runtime.id; } catch (e) { return false; } };
  const esc = t => String(t == null ? '' : t).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  const nrm = t => String(t || '').toLocaleLowerCase('tr').replace(/[>›/|]+/g, ' ').replace(/\s+/g, ' ').trim();
  const kodN = t => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const metin = e => (e && (e.innerText || e.textContent) || '').replace(/\s+/g, ' ').trim();
  const slug = t => String(t || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, c => ({ 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' }[c])).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const urunNo = () => { const m = /\/products\/edit\/(\d+)/.exec(location.pathname); return m ? m[1] : ''; }, liste = () => /\/products\/?$/.test(location.pathname);

  /* ——— metin çözümü ——— */
  const BASLIK = /^(başlıca özellikler|öne çıkan özellikler|özellikler|teknik özellikler|teknik veriler|paket içeriği|set içeriği|kutu içeriği|kullanım alanları|uygulama alanları|uyumlu (ürünler|modeller|makineler))\s*:?$/i;
  const baslikMi = s => BASLIK.test(s) || BASLIK.test(s.toLocaleLowerCase('tr'));
  const temiz = s => s.replace(/^\s*[-•*]\s+/, '').replace(/\*\*/g, '').trim();
  function coz(ham) {
    ham = String(ham || '').replace(/\r/g, ''); const dis = ham.replace(/```[^\n]*\n[\s\S]*?```/g, '\n'), bloklar = [...ham.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map(m => m[1]);
    const govde = (bloklar.length ? bloklar.join('\n=====\n') : ham).replace(/^\s*```.*$/gm, '');
    const parca = govde.split(/^\s*={3,}\s*$|(?=^\s*KOD\s*:)/m).map(x => x.trim()).filter(x => x.length > 15), L = [];
    for (const p of parca) {
      const o = { kod: '', barkod: '', ad: '', marka: '', kategori: '', desi: '', metin: '' }, S = p.split('\n'); let i = 0;
      for (; i < S.length; i++) { const m = /^\s*(KOD|BARKOD|AD|MARKA|KATEGOR[İI]|DES[İI]|AÇIKLAMA)\s*:\s*(.*)$/.exec(S[i]); if (!m) { if (S[i].trim()) break; continue; } const k = m[1].replace(/İ/g, 'I'); if (k === 'AÇIKLAMA') { if (m[2].trim()) S[i] = m[2]; else i++; break; } o[{ KOD: 'kod', BARKOD: 'barkod', AD: 'ad', MARKA: 'marka', KATEGORI: 'kategori', DESI: 'desi' }[k]] = m[2].trim().replace(/^-$/, ''); }
      const M = []; for (const s of S.slice(i)) { if (/^\s*\**\s*(isim önerisi|desi|emin olmad|kaynak)/i.test(s)) { const d = /desi\**\s*[:=]\s*\**\s*(\d+(?:[.,]\d+)?)/i.exec(s); if (d && !o.desi) o.desi = d[1]; if (!bloklar.length) { if (d) continue; break; } } if (s.trim()) M.push(temiz(s)); }
      o.metin = M.join('\n'); if (!o.ad) o.ad = M[0] || ''; o.desi = String(o.desi).replace(',', '.').replace(/[^\d.]/g, ''); if (M.length >= 2) L.push(o);
    }
    if (L.length === 1 && !L[0].desi) { const d = /desi\**\s*[:=]\s*\**\s*(\d+(?:[.,]\d+)?)/i.exec(dis); if (d) L[0].desi = d[1].replace(',', '.'); }
    return L;
  }
  // kullanıcının elle yaptığı biçim: başlıklar kalın, özellik satırları madde işaretli
  function html(o) {
    const S = o.metin.split('\n').map(x => x.trim()).filter(Boolean); if (!S.length) return ''; let h = '', ul = false, altta = false; const kapat = () => { if (ul) { h += '</ul>'; ul = false; } };
    S.forEach((s, i) => { if (i === 0) h += '<div><strong>' + esc(s) + '</strong></div>'; else if (baslikMi(s)) { kapat(); altta = true; h += '<div><strong>' + esc(s.replace(/:$/, '')) + '</strong></div>'; } else if (altta) { if (!ul) { h += '<ul>'; ul = true; } h += '<li>' + esc(s) + '</li>'; } else h += '<div>' + esc(s) + '</div>'; }); kapat(); return h;
  }
  // yapıştırılan metin gerçekten bu ürünün mü: kod tutuyorsa evet; yoksa addaki rakamlı parçalar (600, 18V-150) aynı olmalı
  function uyum(o, u) {
    if (o.kod) return kodN(o.kod) === kodN(u.kod) ? '' : 'Metin ' + o.kod + ' kodlu ürünün, bu sayfa ' + u.kod;
    if (o.barkod && u.barkod && o.barkod.replace(/\D/g, '') !== u.barkod.replace(/\D/g, '')) return 'Barkod farklı: metinde ' + o.barkod + ', sayfada ' + u.barkod;
    const P = t => nrm(t).split(/[^a-z0-9çğıöşü]+/).filter(Boolean), a = P(u.ad), b = P(o.ad), r = a.filter(x => /\d/.test(x)), or = (r.length ? r : a).filter(x => b.includes(x)).length;
    return or >= Math.ceil((r.length ? r : a).length / 2) ? '' : 'Metnin başlığı bu ürüne benzemiyor';
  }
  const barkodUyar = (o, u) => o.barkod && u.barkod && o.barkod.replace(/\D/g, '') !== u.barkod.replace(/\D/g, '') ? 'Barkod tutmuyor: metinde ' + o.barkod + ', sayfada ' + u.barkod : '';
  const sayfa = () => ({ no: urunNo(), ad: ($('#name') || {}).value || '', kod: ($('#sku') || {}).value || '', barkod: ($('#barcode') || {}).value || '' });

  /* ——— alan yazma ——— */
  function yaz(e, v) {
    if (!e) return false; const P = e.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement;
    e.dispatchEvent(new FocusEvent('focus')); Object.getOwnPropertyDescriptor(P.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); e.dispatchEvent(new FocusEvent('blur')); return true;
  }
  async function varOlana(f, ms) { for (let t = Date.now(); Date.now() - t < ms;) { const x = f(); if (x) return x; await bekle(80); } return null; }
  // KATEGORİ / MARKA kutusundaki ng-select
  function secici(ad) { for (const n of document.querySelectorAll('ng-select')) for (let p = n.parentElement, i = 0; p && i < 6; i++, p = p.parentElement) { const t = nrm(p.textContent); if (t.startsWith(ad)) return { n, kutu: p }; if (p.querySelectorAll('ng-select').length > 1) break; } return null; }
  const secili = s => nrm([...s.kutu.querySelectorAll('.ng-value-label,.ng-value,[class*=value-outside] ~ *,[class*=selected]')].filter(e => !e.closest('.ng-dropdown-panel')).map(metin).join(' ')) + ' ' + nrm((s.n.querySelector('input') || {}).value);
  async function sec(ad, deger) {
    const s = secici(ad); if (!s) return 'kutu bulunamadı'; const d = nrm(deger), son = nrm(String(deger).split(/[>›/|]/).pop()); if (!d) return '';
    if ((' ' + secili(s) + ' ').includes(' ' + son + ' ') || [...s.kutu.querySelectorAll('div,span')].some(e => !e.closest('ng-select') && !e.children.length && nrm(e.textContent) === son)) return '';
    const inp = s.n.querySelector('input'); (s.n.querySelector('.ng-select-container') || s.n).dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true })); if (inp) { inp.focus(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(inp, String(deger).split(/[>›/|]/).pop().trim()); inp.dispatchEvent(new Event('input', { bubbles: true })); }
    const uy = () => { const L = [...document.querySelectorAll('.ng-dropdown-panel .ng-option')].filter(o => !o.classList.contains('ng-option-disabled')).map(e => ({ e, t: nrm(metin(e)) })), tam = L.filter(x => x.t === d); if (tam.length === 1) return tam[0].e; const uc = L.filter(x => x.t.endsWith(' ' + d) || x.t.endsWith(' ' + son)); return !tam.length && uc.length === 1 ? uc[0].e : null; };
    let ilk = null; const o = await varOlana(() => { const x = uy(); if (!x) { ilk = null; return null; } if (ilk && ilk.x === metin(x) && Date.now() - ilk.z > 350) return x; if (!ilk || ilk.x !== metin(x)) ilk = { x: metin(x), z: Date.now() }; return null; }, 4000); // liste yazdıkça süzülüyor: sonuç 0,35 sn sabit kalınca seç
    if (!o) { if (inp) { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(inp, ''); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.blur(); } document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); return 'listede tek eşleşme yok: elle seç'; }
    o.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); o.click(); await bekle(350); const y = secici(ad);
    if (inp && document.activeElement === inp) inp.blur(); document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    return y && nrm(metin(y.kutu) + ' ' + secili(y)).includes(son) ? '' : 'seçildi ama doğrulanamadı: bak';
  }
  const editor = () => { const f = [...document.querySelectorAll('.tox-tinymce iframe, iframe.tox-edit-area__iframe')][0]; try { return f && f.contentDocument && f.contentDocument.body ? f : null; } catch (e) { return null; } };
  async function detayYaz(h) {
    const f = await varOlana(editor, 3000); if (!f) return 'editör bulunamadı';
    let v = null; try { v = await chrome.runtime.sendMessage({ tinymce: { id: f.id, html: h } }); } catch (e) {}
    const b = f.contentDocument.body; if (!v || !v.ok) { b.innerHTML = h; b.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste' })); b.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true })); b.dispatchEvent(new FocusEvent('blur')); }
    await bekle(250); const t = document.createElement('div'); t.innerHTML = h; const a = nrm(t.textContent).replace(/\s/g, ''), c = nrm(editor().contentDocument.body.textContent).replace(/\s/g, ''); return a === c ? '' : 'metin tam girmedi: bak';
  }
  async function doldur(o, aktif) {
    const R = [], no = urunNo(), eskiAd = $('#name') ? $('#name').value.trim() : '', ek = (ad, h) => R.push({ ad, h: h || '' }), dur = () => { if (urunNo() !== no) throw new Error('sayfa değişti'); };
    const kontrol = (ad, sel, v) => { const e = typeof sel === 'string' ? $(sel) : sel; if (!e) return ek(ad, 'alan bulunamadı'); if (e.value !== v) yaz(e, v); ek(ad, e.value === v ? '' : 'yazılamadı'); };
    kontrol('Ürün adı', '#name', o.ad); ek('Açıklama', await detayYaz(html(o))); dur();
    { const k = $('app-seo-analysis'); if (k) { const h = k.querySelector('input#name, input[type=text], input:not([type])'); if (h) kontrol('Hedef kelime', h, o.ad); else { const s = k.querySelector('summary'); if (s) { s.click(); const h2 = await varOlana(() => k.querySelector('input'), 1500); if (h2) kontrol('Hedef kelime', h2, o.ad); } } } }
    if (!$('#pageTitle')) { const d = $('a.seo-edit'); if (d) d.click(); await varOlana(() => $('#pageTitle'), 2500); } dur();
    kontrol('SEO başlığı', '#pageTitle', o.ad); { const s = $('#slug'); if (!s) ek('Uzantı', 'alan bulunamadı'); else if (slug(s.value) !== slug(o.ad)) kontrol('Uzantı', s, slug(o.ad)); }
    // eski addan kopya anahtar kelime / açıklama temizlenir (elle yaptığın gibi); elle yazılmış metne dokunulmaz
    for (const [ad, id] of [['Anahtar kelimeler', '#metaKeywords'], ['SEO açıklaması', '#metaDescription']]) { const e = $(id); if (e && e.value.trim() && nrm(e.value) === nrm(eskiAd)) kontrol(ad + ' (temizlendi)', e, ''); }
    if (o.desi) kontrol('Desi', '#volumetricWeight', o.desi);
    if (o.marka) ek('Marka', await sec('marka', o.marka)); dur(); if (o.kategori) ek('Kategori', await sec('kategori', o.kategori)); dur();
    if (aktif) { const e = $('#status'); if (e && !e.checked) e.click(); ek('Aktif', e && e.checked ? '' : 'açılamadı'); }
    await bekle(400); if ($('#name').value !== o.ad) R[0].h = 'sayfa eski adı geri yazdı';
    return R;
  }

  /* ——— arayüz ——— */
  const ISTEK = `Her ürün için TEK kod bloğunda, tam şu biçimde ver (birden çok ürün varsa hepsi aynı blokta, aralarına ===== satırı koy). Barkodu resmi kaynakla doğrula, emin olmadığın bilgiyi metne yazma, bloğun dışında ayrıca söyle.
KOD: stok kodu
BARKOD: doğruladığın barkod (bulamazsan -)
AD: ürün adı
MARKA: sitedeki marka adı
KATEGORİ: sitedeki kategori adı
DESİ: sayı
AÇIKLAMA:
başlık, kısa paragraflar, Başlıca Özellikler, Teknik Özellikler, Paket İçeriği (düz metin)`;
  let kok = null, G = null, acik = false, sonuc = null, taslak = null, imza = '', H = {}, uyariOk = false, mesaj = '', calis = false, aktif = false;
  chrome.storage.local.get(['urunMetin', 'urunAktif']).then(x => { H = x.urunMetin || {}; aktif = !!x.urunAktif; ciz(true); });
  chrome.storage.onChanged.addListener((c, y) => { if (y === 'local' && c.urunMetin) { H = c.urunMetin.newValue || {}; ciz(true); } });
  const sakla = () => chrome.storage.local.set({ urunMetin: H });
  async function kopyala(t) { try { await navigator.clipboard.writeText(t); return true; } catch (e) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } }
  function listeUrun() { const L = [...document.querySelectorAll('datatable-body-row')].map(r => { const a = r.querySelector('a[href*="products/edit"], datatable-body-cell a'), m = /SKU\s*:\s*(\S+)/i.exec(metin(r)); const k = r.querySelector('input[type=checkbox]'); return a && m ? { ad: metin(a).replace(/\s*SKU:.*$/i, ''), kod: m[1], sec: !!(k && k.checked) || r.classList.contains('active') } : null; }).filter(Boolean); const s = L.filter(x => x.sec); return { hepsi: L, sec: s }; }
  const CSSM = `:host{all:initial}*{box-sizing:border-box;font-family:'Segoe UI',system-ui,sans-serif}.k{position:fixed;right:96px;bottom:14px;z-index:2147482990;font-size:13px;color:#1A1A19}.p{display:flex;gap:6px;background:#1A1A19;border-radius:12px;padding:6px;box-shadow:0 6px 24px rgba(0,0,0,.28)}button{font-size:13px;font-weight:600;border:0;border-radius:8px;padding:7px 12px;cursor:pointer;background:#FFC20E;color:#1A1A19}button.i{background:#3A3A38;color:#fff}button.g{background:#ECECE8;color:#1A1A19}button:focus-visible,input:focus-visible,textarea:focus-visible{outline:2px solid #2F6FED;outline-offset:1px}button:disabled{opacity:.55;cursor:default}
.b{width:400px;max-width:92vw;max-height:82vh;overflow:auto;background:#fff;border:1px solid #DEDFDA;border-radius:14px;padding:14px 16px;box-shadow:0 10px 34px rgba(0,0,0,.24)}h3{margin:0;font-size:15px;flex:1}.u{display:flex;align-items:center;gap:8px;margin-bottom:8px}.x{background:none;font-size:18px;padding:0 6px;color:#55574F}textarea{width:100%;height:84px;border:1.5px dashed #B9BAB3;border-radius:10px;padding:9px;font-size:13px;resize:vertical}label{display:grid;grid-template-columns:74px 1fr;gap:8px;align-items:center;margin:5px 0;font-size:12.5px;color:#55574F}label input[type=text]{border:1px solid #CFD0CA;border-radius:8px;padding:6px 8px;font-size:13px;color:#1A1A19;width:100%}.o{border:1px solid #E3E4DF;border-radius:10px;background:#FAFAF8;padding:8px 11px;max-height:170px;overflow:auto;font-size:12.5px;line-height:1.45;margin:8px 0}.o ul{margin:2px 0 6px;padding-left:18px}.h{background:#FDECEA;color:#8C1D18;border-radius:9px;padding:8px 10px;margin:8px 0;font-size:12.5px}.m{color:#55574F;font-size:12.5px;margin:6px 0;line-height:1.45}.r{display:flex;gap:8px;padding:3px 0;font-size:13px}.r i{font-style:normal;font-weight:700;color:#1E7A43}.r.n i,.r.n{color:#B3261E}.d{display:flex;gap:8px;margin-top:10px;align-items:center;flex-wrap:wrap}.d label{display:flex;margin:0 0 0 auto;gap:6px;cursor:pointer}`;
  function ciz(zorla) {
    if (!canli()) { if (kok) kok.remove(); clearInterval(zt); return; }
    const no = urunNo(), l = liste(); if (!no && !l) { if (kok) { kok.remove(); kok = null; } imza = ''; return; }
    const u = no ? sayfa() : null, hz = u && u.kod ? H[kodN(u.kod)] : null, say = l ? listeUrun() : null, im = [no, l, u && u.kod, acik, !!hz, hz && hz.bitti, !!sonuc, !!taslak, mesaj, say && say.hepsi.length, say && say.sec.length, calis].join('|');
    if (!zorla && im === imza && kok && kok.isConnected) return; if (im.split('|')[0] !== imza.split('|')[0]) { acik = false; sonuc = null; taslak = null; uyariOk = false; mesaj = ''; } imza = im;
    if (!kok || !kok.isConnected) { kok = document.createElement('div'); kok.id = 'ensar-urun-doldur'; G = kok.attachShadow({ mode: 'open' }); document.documentElement.appendChild(kok); }
    if (hz && !taslak && !sonuc) taslak = Object.assign({}, hz);
    const kalan = Object.values(H).filter(x => !x.bitti).length;
    let h; if (!acik) h = l ? `<div class="p"><button class="i" id="lk" ${say.hepsi.length ? '' : 'disabled'}>${mesaj || (say.sec.length ? say.sec.length + ' seçili ürünü Claude’a kopyala' : 'İlk 10 ürünü Claude’a kopyala')}</button><button id="ac">Metinleri yapıştır${kalan ? ' (' + kalan + ' hazır)' : ''}</button></div>`
      : `<div class="p"><button class="i" id="sor">${mesaj || 'Claude’a kopyala'}</button><button id="ac">${hz ? (hz.bitti ? 'Dolduruldu ✓' : 'Metin hazır: doldur') : 'Ürünü doldur'}</button></div>`;
    else if (sonuc) { const k = sonuc.filter(x => x.h); h = `<div class="b"><div class="u"><h3>${k.length ? k.length + ' alana bak' : 'Hepsi dolduruldu'}</h3><button class="x" id="kap" aria-label="Kapat">×</button></div>${sonuc.map(x => `<div class="r ${x.h ? 'n' : ''}"><i>${x.h ? '✗' : '✓'}</i><span>${esc(x.ad)}${x.h ? ': ' + esc(x.h) : ''}</span></div>`).join('')}<div class="m">Görseli ekle, göz at, sonra <b>Kaydet</b>’e kendin bas.</div><div class="d"><button id="kap2">Tamam</button><button class="g" id="gor">Google Görseller’de ara</button></div></div>`; }
    else if (no && taslak) { const uy = uyum(taslak, u), bu = barkodUyar(taslak, u); h = `<div class="b"><div class="u"><h3>Ürünü doldur</h3><button class="x" id="kap" aria-label="Kapat">×</button></div>${uy || bu ? `<div class="h">${esc(uy || bu)}. Doğru ürün olduğundan eminsen yine de doldurabilirsin.</div>` : ''}
      <label>Ad<input type="text" id="ad" value="${esc(taslak.ad)}"></label><label>Desi<input type="text" id="desi" value="${esc(taslak.desi)}" placeholder="boşsa dokunulmaz"></label><label>Marka<input type="text" id="marka" value="${esc(taslak.marka)}" placeholder="boşsa dokunulmaz"></label><label>Kategori<input type="text" id="kat" value="${esc(taslak.kategori)}" placeholder="boşsa dokunulmaz"></label>
      <div class="o">${html(taslak)}</div><div class="d"><button id="dol" ${calis ? 'disabled' : ''}>${calis ? 'Dolduruluyor…' : uy || bu ? 'Yine de doldur' : 'Doldur'}</button><button class="g" id="bas">Başka metin</button><label><input type="checkbox" id="akt" ${aktif ? 'checked' : ''}> Aktif de yap</label></div></div>`; }
    else h = `<div class="b"><div class="u"><h3>${l ? 'Metinleri yapıştır' : 'Ürünü doldur'}</h3><button class="x" id="kap" aria-label="Kapat">×</button></div><div class="m">${l ? 'Claude’un cevabını buraya yapıştır. Her ürünü açtığında kendi metni hazır olur.' : 'Claude’un cevabını (ya da yalnız kod bloğunu) buraya yapıştır.'}</div><textarea id="yap" placeholder="Ctrl+V"></textarea>${mesaj ? `<div class="${/^✓/.test(mesaj) ? 'm' : 'h'}">${esc(mesaj)}</div>` : ''}${l && kalan ? `<div class="d"><button class="g" id="sil">Bekleyen ${kalan} metni sil</button></div>` : ''}</div>`;
    const odak = G.activeElement && G.activeElement.id; G.innerHTML = '<style>' + CSSM + '</style><div class="k">' + h + '</div>';
    const b = (i, f, t) => { const x = G.getElementById(i); if (x) x[t || 'onclick'] = f; }, kisa = m => { mesaj = m; ciz(true); setTimeout(() => { if (mesaj === m) { mesaj = ''; ciz(true); } }, 2500); };
    b('ac', () => { acik = true; mesaj = ''; ciz(true); const y = G.getElementById('yap'); if (y) y.focus(); }); const kap = () => { acik = false; sonuc = null; mesaj = ''; ciz(true); }; b('kap', kap); b('kap2', kap);
    b('sor', async () => { const x = sayfa(); kisa(await kopyala([x.ad, x.kod, x.barkod].filter(Boolean).join(' ') + '\n\n' + ISTEK) ? 'Kopyalandı ✓' : 'Kopyalanamadı'); });
    b('lk', async () => { const s = listeUrun(), L = s.sec.length ? s.sec : s.hepsi.slice(0, 10); kisa(await kopyala(L.map(x => x.ad + ' ' + x.kod).join('\n') + '\n\n' + ISTEK) ? L.length + ' ürün kopyalandı ✓' : 'Kopyalanamadı'); });
    b('sil', () => { for (const k in H) if (!H[k].bitti) delete H[k]; sakla(); }); b('bas', () => { taslak = null; if (hz) { delete H[kodN(u.kod)]; sakla(); } ciz(true); const y = G.getElementById('yap'); if (y) y.focus(); });
    b('gor', () => window.open('https://www.google.com/search?udm=2&q=' + encodeURIComponent(sayfa().kod || sayfa().ad), '_blank')); b('akt', e => { aktif = e.target.checked; chrome.storage.local.set({ urunAktif: aktif }); }, 'onchange');
    b('yap', e => { const L = coz(e.target.value); if (!e.target.value.trim()) return; if (!L.length) { mesaj = 'Metin anlaşılamadı: açıklamanın tamamını kopyala'; return ciz(true); } let n = 0; for (const o of L) if (o.kod) { H[kodN(o.kod)] = Object.assign({ z: Date.now() }, o); n++; } const es = Object.keys(H).sort((a, c) => (H[c].z || 0) - (H[a].z || 0)).slice(300); es.forEach(k => delete H[k]); if (n) sakla();
      if (no) { const bu = L.find(o => o.kod && kodN(o.kod) === kodN(u.kod)) || (L.length === 1 ? L[0] : null); if (bu) { taslak = Object.assign({}, bu); mesaj = ''; } else mesaj = n + ' ürünün metni saklandı ama bu ürün (' + u.kod + ') içinde yok'; } else mesaj = n ? '✓ ' + n + ' ürünün metni hazır. Ürünü açınca “Metin hazır: doldur” yazacak.' : 'Metinde KOD satırı yok: ürünü açıp orada yapıştır'; ciz(true); }, 'oninput');
    for (const [i, k] of [['ad', 'ad'], ['desi', 'desi'], ['marka', 'marka'], ['kat', 'kategori']]) b(i, e => { taslak[k] = i === 'desi' ? e.target.value.replace(',', '.').trim() : e.target.value.trim(); }, 'oninput');
    G.querySelector('.k').onkeydown = e => e.stopPropagation();
    b('dol', async () => { if (calis) return; if (taslak.desi && !/^\d+(\.\d+)?$/.test(taslak.desi)) { G.getElementById('desi').focus(); return; } calis = true; ciz(true); const n0 = urunNo(), kd = kodN(sayfa().kod); try { const r = await doldur(taslak, aktif); if (urunNo() !== n0) return; sonuc = r; if (H[kd]) { H[kd].bitti = Date.now(); sakla(); } } catch (e) { sonuc = [{ ad: 'Doldurma durdu', h: e.message }]; } finally { calis = false; ciz(true); } });
    if (odak && G.getElementById(odak) && odak === 'yap') G.getElementById(odak).focus();
  }
  const zt = setInterval(() => { try { ciz(false); } catch (e) {} }, 700);
})();
