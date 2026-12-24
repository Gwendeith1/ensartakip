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
      for (; i < S.length; i++) { const m = /^\s*(KOD|BARKOD|AD|MARKA|KATEGOR[İI]|DES[İI]|G[ÖO]RSEL|AÇIKLAMA)\s*:\s*(.*)$/.exec(S[i]); if (!m) { if (S[i].trim()) break; continue; } const k = m[1].replace(/İ/g, 'I'); if (k === 'AÇIKLAMA') { if (m[2].trim()) S[i] = m[2]; else i++; break; } o[{ KOD: 'kod', BARKOD: 'barkod', AD: 'ad', MARKA: 'marka', KATEGORI: 'kategori', DESI: 'desi', GÖRSEL: 'gorsel', GORSEL: 'gorsel' }[k]] = m[2].trim().replace(/^-$/, ''); }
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

  /* ——— marka ve kategori ——— */
  let KAT = [], MARKA = [], OGREN = {}; // KAT: 'Makina ve Aletler > Taş Motoru > Avuç Taşlama' (sayfadan okunur), OGREN: 'BOSCH GBH' → {kategori: {yol: kez}, marka: {ad: kez}}
  const MARKA_BOSCH = ['BOSCH Profesyonel', 'BOSCH Yeşil Seri', 'BOSCH Bahçe', 'BOSCH El Aletleri', 'BOSCH Expert', 'BOSCH Dijital', 'BOSCH'];
  // Bosch alt markası: stok kodunun başı seriyi belli eder. Belirsizse '' döner, metindeki marka kalır.
  function boschMarka(ad, kod) {
    if (!/\bbosch\b/i.test(ad)) return null; const k = kodN(kod);
    // 24.12'de sitedeki dağılım: BOSCH = aksesuar / sarf / yedek parça (EXPERT panç dahil), Expert = EX… makine, akü ve ölçüm cihazı, Dijital = mavi ya da yeşil bütün ölçüm aletleri (kullanıcının ekran görüntüsü)
    if (/(^|\s)(EX[A-Z]{2}\s?\d|D-TECT\s?18V)/.test(ad.toUpperCase()) && /expert/i.test(ad)) return ['BOSCH Expert', 'EXPERT makine serisi'];
    const aks = /pan[çc](?![a-zçğıöşü])|matkap ucu|freze ucu|vidalama ucu|bits ucu|testere (ucu|bıça[ğk]ı|disk)|bıça[ğk]ı|kesme (diski|taşı)|taşlama (diski|taşı)|elmas disk|zımpara (kağıdı|diski|bandı)|keski(?![a-zçğıöşü])|merkezleme|adaptör|başsız çivi|zımba teli|yedek|gözlü[ğk]|taşıma çanta|toz torbası/i.test(ad.toLocaleLowerCase('tr'));
    if (/^(2608|2609|1608M|1619P)/.test(k) || (/^2607/.test(k) && !/akü|şarj/i.test(ad)) || (aks && !/^06/.test(k))) return ['BOSCH', 'aksesuar / sarf / yedek parça'];
    if (/\bexpert\b/i.test(ad)) return ['BOSCH Expert', 'EXPERT serisi'];
    if (/(^|\s)(GLM|GLL|GCL|GRL|GTL|GIM|GAM|GDH|GMM|GMP|GMS|GOL|GTC|GIS|GIC|PLL|PLR|PMD)\s?\d/.test(ad) || /filio|zamo|quigo|truvo|universal(distance|level|detect|temp)|advanced(distance|level|detect)|nem ölç|gaz .{0,20}(ölç|tespit)|higrometre|lazer ?metre|lazer (terazi|hizalama)|hizalama lazer|çizgi lazer|mesafe ölç|termal kamera|denetim kamera|easylevel|duvar tarama|dedektör|dijital (su )?terazi|açı ölçer|multimetre|pensampermetre/i.test(ad.toLocaleLowerCase('tr'))) return ['BOSCH Dijital', 'ölçüm aleti'];
    if (/^06008|^F016/.test(k)) return ['BOSCH Bahçe', 'kod ' + k.slice(0, 5) + '…: bahçe serisi'];
    if (/^0603/.test(k)) return ['BOSCH Yeşil Seri', 'kod 0603…: yeşil seri'];
    if (/^06(01|02|11|15)/.test(k)) return ['BOSCH Profesyonel', 'kod ' + k.slice(0, 4) + '…: mavi seri'];
    if (/^1600A/.test(k) && /pense|tornavida|çekiç|anahtar|maket bıça|makas|lokma|bits tutucu|şerit metre|testere kolu/i.test(ad)) return ['BOSCH El Aletleri', 'el aleti'];
    if (/\bG[A-ZÇĞİÖŞÜ]{2}\s?\d/.test(ad)) return ['BOSCH Profesyonel', 'G ile başlayan model: mavi seri'];
    return null;
  }
  const onek = ad => { const m = /^([A-ZÇĞİÖŞÜ]{2,})\s+([A-ZÇĞİÖŞÜ]{2,5})(?=[\s\d-])/.exec(String(ad || '').replace(/\b(Professional|PRO|EXPERT)\b/gi, ' ').replace(/\s+/g, ' ').trim()); return m && !/^(TCT|SDS|HSS|ELMAS|LED|SET|YEDEK|UÇ|MAX|PLUS|AKÜ|MM|ADET|MİNİ|MINI)$/.test(m[2]) ? m[1] + ' ' + m[2] : ''; };
  const enCok = o => { const L = Object.entries(o || {}).sort((a, b) => b[1] - a[1]); return L.length && (L.length === 1 || L[0][1] > L[1][1]) ? L[0] : null; };
  const yolu = y => String(y || '').split(/\s*[>›/|]\s*/).map(x => x.trim()).filter(Boolean);
  // yazılan kategoriyi sitedeki gerçek yola çevir: {yol} | {aday: [...]}
  function katCoz(d) {
    const S = yolu(d).map(nrm); if (!S.length) return { yol: '' }; if (!KAT.length) return { yol: d };
    let en = 0, L = []; for (const y of KAT) { const Y = yolu(y).map(nrm); let k = 0; while (k < S.length && k < Y.length && S[S.length - 1 - k] === Y[Y.length - 1 - k]) k++; if (k && k >= en) { if (k > en) { en = k; L = []; } L.push(y); } }
    if (L.length === 1) return { yol: L[0] }; if (L.length) return { aday: L };
    const W = nrm(d).split(/[^a-z0-9çğıöşü]+/).filter(x => x.length > 2), P = KAT.map(y => { const w = nrm(yolu(y).pop()).split(/[^a-z0-9çğıöşü]+/); return { y, p: W.filter(x => w.some(z => z === x || (x.length > 4 && z.slice(0, 5) === x.slice(0, 5)))).length / Math.max(W.length, w.length) }; }).filter(x => x.p >= 0.34).sort((a, b) => b.p - a.p);
    return { aday: P.slice(0, 6).map(x => x.y) };
  }
  // öğrenilen kategori metindekinin üstüne yazmaz: yalnız boşluğu ya da belirsizliği doldurur
  // metin geldikten sonra marka / kategori kararını ver; nedenini sakla (önizlemede yazar)
  function karar(o, u) {
    const g = OGREN[onek(o.ad) || onek(u.ad)] || {}, om = enCok(g.marka), ok = enCok(g.kategori), b = boschMarka(o.ad + ' ' + u.ad, u.kod || o.kod); o.neden = {};
    if (om && om[1] >= 2) { o.marka = om[0]; o.neden.marka = 'önceki ' + om[1] + ' üründe bunu seçtin'; } else if (b) { if (nrm(o.marka) !== nrm(b[0])) o.marka = b[0]; o.neden.marka = b[1]; }
    const c = katCoz(o.kategori); if (ok && !c.yol && (!o.kategori || (c.aday || []).includes(ok[0]))) { o.kategori = ok[0]; o.neden.kategori = 'önceki ' + ok[1] + ' üründe bunu seçtin'; } else if (c.yol) o.kategori = c.yol; return o;
  }
  // "Kategori Ağacından Ekle" penceresi açıkken ağacı, marka listesi açıkken markaları okur (yalnız okur)
  function agacOku() {
    const a = $('.category-tree'); if (!a) return null; const yol = [], L = []; let kapali = 0;
    for (const li of a.querySelectorAll('li')) { let d = 0; for (let p = li.parentElement; p && p !== a; p = p.parentElement) if (p.tagName === 'UL') d++; const k = li.cloneNode(true); k.querySelectorAll('ul,li').forEach(x => x.remove()); const ad = (k.textContent || '').replace(/\s+/g, ' ').trim(); if (!ad || ad.length > 80) continue; yol.length = Math.max(0, d - 1); while (yol.length < d - 1) yol.push(''); yol[d - 1] = ad; L.push(yol.filter(Boolean).join(' > ')); if (li.classList.contains('closed')) kapali++; }
    return { L, kapali };
  }
  let sonAgac = '', bilgi = '', sonKat = null; // sonKat: en son Doldur'un seçtiği tam yol (etikette yalnız son ad görünüyor)
  function listeOku() {
    const a = agacOku(); if (a && a.L.length > 5) { const im = a.L.length + '|' + a.kapali; if (im !== sonAgac) { sonAgac = im; const yeni = a.L.filter(y => !KAT.includes(y)), kok = new Set(a.L), eski = a.kapali ? KAT.filter(y => !kok.has(y) && a.L.some(z => y.startsWith(z + ' > '))) : []; const T = []; for (const y of a.L) { T.push(y); for (const e of eski) if (yolu(e).slice(0, -1).join(' > ') === y) T.push(e); } const N = [...new Set(T.concat(eski))]; if (yeni.length || N.length !== KAT.length) { KAT = N; chrome.storage.local.set({ urunKat: KAT }); } const bos = a.kapali ? [...document.querySelectorAll('.category-tree li.closed')].filter(li => { const k = li.cloneNode(true); k.querySelectorAll('ul,li').forEach(x => x.remove()); const ad = k.textContent.replace(/\s+/g, ' ').trim(); return !KAT.some(y => y.includes(ad + ' > ')); }).length : 0; bilgi = '✓ ' + KAT.length + ' kategori okundu' + (bos ? ' · ' + bos + ' kapalı dal var: okuna basıp açarsan onları da alırım' : ' · hepsi tamam'); } } else if (!a) { sonAgac = ''; bilgi = ''; }
    const p = $('.ng-dropdown-panel'), s = p && !calis ? secici('marka') : null; if (s && s.n.classList.contains('ng-select-opened')) { const M = [...p.querySelectorAll('.ng-option:not(.ng-option-disabled)')].map(metin).filter(x => x && x.length < 50 && !/bulunamad|yükleniyor|loading|no items/i.test(x)), y = M.filter(x => !MARKA.includes(x)); if (y.length) { MARKA = MARKA.concat(y).slice(0, 400); chrome.storage.local.set({ urunMarka: MARKA }); } }
  }
  // kullanıcı Kaydet'e basınca son seçtiği marka / kategoriyi model önekiyle öğren (ör. BOSCH GBH)
  document.addEventListener('click', e => { try { const b = e.target.closest && e.target.closest('button'); if (!b || !/^kaydet$/i.test(metin(b)) || !urunNo() || b.closest('.modal-dialog')) return; const k = onek(sayfa().ad); if (!k) return; const no = urunNo(), O = OGREN[k] || (OGREN[k] = {}); O.gor = O.gor || {};
    const m = secici('marka'), mk = m && metin(m.n.querySelector('.ng-value-label')) || (m && (m.n.querySelector('input') || {}).value) || '', c = secici('kategori'), cip = c ? [...new Set([...c.kutu.querySelectorAll('div,span')].filter(x => !x.closest('ng-select') && !x.children.length).map(metin).filter(Boolean).map(t => { const r = katCoz(t); return !r.yol && sonKat && sonKat.no === no && (r.aday || []).includes(sonKat.yol) ? { yol: sonKat.yol } : r; }).filter(r => r.yol && KAT.includes(r.yol)).map(r => r.yol))] : [];
    const say = (ad, v) => { const o = O[ad] || (O[ad] = {}), once = (O.gor[no] || {})[ad]; if (once === v) return; if (once && o[once]) { if (!--o[once]) delete o[once]; } o[v] = (o[v] || 0) + 1; (O.gor[no] || (O.gor[no] = {}))[ad] = v; };
    if (mk && mk.length < 50) say('marka', mk); if (cip.length === 1) say('kategori', cip[0]); chrome.storage.local.set({ urunOgren: OGREN }); } catch (x) {} }, true);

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
    const s = secici(ad); if (!s) return 'kutu bulunamadı'; if (ad === 'marka' && nrm(metin(s.n.querySelector('.ng-value-label')) || (s.n.querySelector('input') || {}).value) === nrm(deger)) return ''; const d = nrm(deger), son = nrm(String(deger).split(/[>›/|]/).pop()); if (!d) return '';
    if (ad !== 'marka' && [...s.kutu.querySelectorAll('div,span')].some(e => !e.closest('ng-select') && !e.children.length && nrm(e.textContent) === son)) return ''; // kategori zaten ekli
    const inp = s.n.querySelector('input'); (s.n.querySelector('.ng-select-container') || s.n).dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true })); if (inp) { inp.focus(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(inp, String(deger).split(/[>›/|]/).pop().trim()); inp.dispatchEvent(new Event('input', { bubbles: true })); }
    const S = yolu(deger).map(nrm), gorulen = new Set();
    const uy = () => { let en = 0, L = []; for (const e of document.querySelectorAll('.ng-dropdown-panel .ng-option')) { if (e.classList.contains('ng-option-disabled')) continue; const t = nrm(metin(e)); if (t) gorulen.add(metin(e)); let p = 0; for (let i = 0; i < S.length; i++) if (t === S.slice(i).join(' ')) { p = S.length - i; break; } if (!p && S.length === 1 && t.endsWith(' ' + S[0]) && ad === 'kategori') p = 0.5; if (p && p >= en) { if (p > en) { en = p; L = []; } L.push(e); } } return L.length === 1 ? L[0] : null; };
    let ilk = null; const o = await varOlana(() => { const x = uy(); if (!x) { ilk = null; return null; } if (ilk && ilk.x === metin(x) && Date.now() - ilk.z > 350) return x; if (!ilk || ilk.x !== metin(x)) ilk = { x: metin(x), z: Date.now() }; return null; }, 4000); // liste yazdıkça süzülüyor: sonuç 0,35 sn sabit kalınca seç
    if (!o) { if (inp) { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(inp, ''); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.blur(); } document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); return 'elle seç' + (gorulen.size ? ' (listede: ' + [...gorulen].slice(0, 4).join(', ') + (gorulen.size > 4 ? '…' : '') + ')' : ' (liste boş geldi)'); }
    o.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); o.click(); await bekle(350); const y = secici(ad);
    if (inp && document.activeElement === inp) inp.blur(); document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    return y && (ad === 'marka' ? [nrm(metin(y.n.querySelector('.ng-value-label'))), nrm((y.n.querySelector('input') || {}).value)].includes(son) : nrm(metin(y.kutu) + ' ' + secili(y)).includes(son)) ? '' : 'seçildi ama doğrulanamadı: bak';
  }
  const editor = () => { const f = [...document.querySelectorAll('.tox-tinymce iframe, iframe.tox-edit-area__iframe')][0]; try { return f && f.contentDocument && f.contentDocument.body ? f : null; } catch (e) { return null; } };
  async function detayYaz(h) {
    const f = await varOlana(editor, 3000); if (!f) return 'editör bulunamadı';
    let v = null; try { v = await chrome.runtime.sendMessage({ tinymce: { id: f.id, html: h } }); } catch (e) {}
    const b = f.contentDocument.body; if (!v || !v.ok) { b.innerHTML = h; b.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste' })); b.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true })); b.dispatchEvent(new FocusEvent('blur')); }
    await bekle(250); const t = document.createElement('div'); t.innerHTML = h; const a = nrm(t.textContent).replace(/\s/g, ''), c = nrm(editor().contentDocument.body.textContent).replace(/\s/g, ''); return a === c ? '' : 'metin tam girmedi: bak';
  }
  // GÖRSEL: resmi arka.js indirir, sayfanın kendi 'Dosya Seç' kutusuna verilir (elle seçmekle aynı); ürünün resmi varsa dokunulmaz
  async function resimKoy(o) {
    const bos = () => document.querySelector('.file-upload-empty-container'), g = await varOlana(() => document.querySelector('div.files'), 3000); if (!g) return 'resim kutusu bulunamadı'; if (!bos()) return '';
    let v = null; try { v = await chrome.runtime.sendMessage({ urunResim: { url: o.gorsel || '', kod: o.kod, bosch: /bosch/i.test(o.ad) } }); } catch (e) {}
    if (!v || !v.ok) return 'emin olduğum resim yok, elle ekle'; const i = g.querySelector('input[type=file]'); if (!i) return 'dosya kutusu bulunamadı';
    const b = atob(v.veri), a = new Uint8Array(b.length); for (let k = 0; k < b.length; k++) a[k] = b.charCodeAt(k); const D = new DataTransfer(); D.items.add(new File([a], slug(o.ad) + (v.tur === 'image/webp' ? '.webp' : v.tur === 'image/jpeg' ? '.jpg' : '.png'), { type: v.tur })); i.files = D.files; i.dispatchEvent(new Event('change', { bubbles: true }));
    return await varOlana(() => !bos(), 20000) ? '' : 'resim yüklenmedi, elle ekle';
  }
  async function doldur(o, aktif, resim) {
    const R = [], no = urunNo(), eskiAd = $('#name') ? $('#name').value.trim() : '', ek = (ad, h) => R.push({ ad, h: h || '' }), dur = () => { if (urunNo() !== no) throw new Error('sayfa değişti'); };
    const kontrol = (ad, sel, v) => { const e = typeof sel === 'string' ? $(sel) : sel; if (!e) return ek(ad, 'alan bulunamadı'); if (e.value !== v) yaz(e, v); ek(ad, e.value === v ? '' : 'yazılamadı'); };
    kontrol('Ürün adı', '#name', o.ad); ek('Açıklama', await detayYaz(html(o))); dur();
    { const k = $('app-seo-analysis'); if (k) { const h = k.querySelector('input#name, input[type=text], input:not([type])'); if (h) kontrol('Hedef kelime', h, o.ad); else { const s = k.querySelector('summary'); if (s) { s.click(); const h2 = await varOlana(() => k.querySelector('input'), 1500); if (h2) kontrol('Hedef kelime', h2, o.ad); } } } }
    if (!$('#pageTitle')) { const d = $('a.seo-edit'); if (d) d.click(); await varOlana(() => $('#pageTitle'), 2500); } dur();
    kontrol('SEO başlığı', '#pageTitle', o.ad); { const s = $('#slug'); if (!s) ek('Uzantı', 'alan bulunamadı'); else if (slug(s.value) !== slug(o.ad)) kontrol('Uzantı', s, slug(o.ad)); }
    // eski addan kopya anahtar kelime / açıklama temizlenir (elle yaptığın gibi); elle yazılmış metne dokunulmaz
    for (const [ad, id] of [['Anahtar kelimeler', '#metaKeywords'], ['SEO açıklaması', '#metaDescription']]) { const e = $(id); if (e && e.value.trim() && nrm(e.value) === nrm(eskiAd)) kontrol(ad + ' (temizlendi)', e, ''); }
    if (o.desi) kontrol('Desi', '#volumetricWeight', o.desi);
    if (o.marka) ek('Marka', await sec('marka', o.marka)); dur(); if (o.kategori) { const h = await sec('kategori', o.kategori); ek('Kategori', h); if (!h) sonKat = { no, yol: o.kategori }; } dur();
    if (resim) { ek('Resim', await resimKoy(o)); dur(); }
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
GÖRSEL: üreticinin resmi sitesindeki ürün resminin doğrudan adresi (bu ürüne ait olduğundan emin değilsen -)
AÇIKLAMA:
başlık, kısa paragraflar, Başlıca Özellikler, Teknik Özellikler, Paket İçeriği (düz metin)`;
  function istek(bosch) {
    let t = ISTEK; const M = [...new Set((bosch ? MARKA_BOSCH : []).concat(MARKA.filter(m => bosch || !/^bosch/i.test(m))))].filter(m => !/kampanya/i.test(m));
    if (bosch) t += '\n\nBOSCH marka kuralı: ölçüm aletleri (lazer metre, hizalama lazeri, nem / ısı ölçer, dedektör, dijital terazi; mavi de yeşil de) = BOSCH Dijital; EXPERT serisi makine, akü ve cihaz (EX… modeller) = BOSCH Expert; aksesuar, sarf ve yedek parça (panç, uç, bıçak, disk, adaptör; EXPERT olanlar dahil) = BOSCH; mavi seri makine (0601/0611/0615…, G ile başlayan model) = BOSCH Profesyonel; yeşil ev serisi makine (0603…) = BOSCH Yeşil Seri; bahçe aletleri = BOSCH Bahçe; pense gibi el aletleri = BOSCH El Aletleri.';
    if (M.length && !bosch) t += '\n\nMARKA yalnız şunlardan biri olabilir: ' + M.slice(0, 200).join(', ');
    if (KAT.length) { const A = {}; KAT.filter(y => !/^(kampanya|size özel)/i.test(y)).forEach(y => { const p = yolu(y); if (p.length === 1) A[p[0]] = A[p[0]] || []; else (A[p[0]] = A[p[0]] || []).push(p.slice(1).join(' > ')); }); t += '\n\nKATEGORİ yalnız aşağıdakilerden biri olabilir, adını aynen ve tam yoluyla yaz (ör. ' + (KAT.find(y => y.includes(' > ')) || KAT[0]) + '). Uygunu yoksa - yaz.\n' + Object.entries(A).map(([k, v]) => k + ': ' + (v.join(', ') || '(alt kategori yok)')).join('\n'); }
    return t;
  }
  let kok = null, G = null, acik = false, sonuc = null, taslak = null, imza = '', H = {}, uyariOk = false, mesaj = '', calis = false, aktif = false;
  chrome.storage.local.get(['urunMetin', 'urunAktif', 'urunKat', 'urunMarka', 'urunOgren']).then(x => { H = x.urunMetin || {}; KAT = x.urunKat || []; MARKA = x.urunMarka || []; OGREN = x.urunOgren || {}; aktif = !!x.urunAktif; ciz(true); if (liste()) paketAl(); });
  // uzantıyla gelen hazır metinler (urun-paket.json): bir kez alınır, kullanıcının yapıştırdığı metnin üstüne yazmaz
  async function paketAl() { try { const v = await chrome.runtime.sendMessage({ urunPaket: true }), x = await chrome.storage.local.get(['urunPaketS', 'urunMetin']); if (!v || !v.ok || (x.urunPaketS || 0) >= v.veri.surum) return; const Y = x.urunMetin || {}; for (const o of v.veri.urunler) { const k = kodN(o.kod); if (!Y[k] || Y[k].paket) Y[k] = Object.assign({ z: Date.now(), paket: 1 }, Y[k] && Y[k].bitti ? { bitti: Y[k].bitti } : {}, o); } H = Y; await chrome.storage.local.set({ urunMetin: Y, urunPaketS: v.veri.surum }); ciz(true); } catch (e) {} }
  chrome.storage.onChanged.addListener((c, y) => { if (y !== 'local') return; if (c.urunKat) KAT = c.urunKat.newValue || []; if (c.urunMarka) MARKA = c.urunMarka.newValue || []; if (c.urunOgren) OGREN = c.urunOgren.newValue || {}; if (c.urunMetin) { H = c.urunMetin.newValue || {}; ciz(true); } });
  const sakla = () => chrome.storage.local.set({ urunMetin: H });
  async function kopyala(t) { try { await navigator.clipboard.writeText(t); return true; } catch (e) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } }
  function listeUrun() { const L = [...document.querySelectorAll('datatable-body-row')].map(r => { const a = r.querySelector('a[href*="products/edit"], datatable-body-cell a'), m = /SKU\s*:\s*(\S+)/i.exec(metin(r)); const k = r.querySelector('input[type=checkbox]'); return a && m ? { no: (/edit\/(\d+)/.exec(a.getAttribute('href') || '') || [])[1] || '', ad: metin(a).replace(/\s*SKU:.*$/i, ''), kod: m[1], pasif: /(^|\s)pasif(\s|$)/i.test(metin(r)), sec: !!(k && k.checked) || r.classList.contains('active') } : null; }).filter(Boolean); const s = L.filter(x => x.sec); return { hepsi: L, sec: s }; }
  const CSSM = `:host{all:initial}*{box-sizing:border-box;font-family:'Segoe UI',system-ui,sans-serif}.k{position:fixed;right:96px;bottom:14px;z-index:2147482990;font-size:13px;color:#1A1A19}.p{display:flex;gap:6px;background:#1A1A19;border-radius:12px;padding:6px;box-shadow:0 6px 24px rgba(0,0,0,.28)}button{font-size:13px;font-weight:600;border:0;border-radius:8px;padding:7px 12px;cursor:pointer;background:#FFC20E;color:#1A1A19}button.i{background:#3A3A38;color:#fff}button.g{background:#ECECE8;color:#1A1A19}button:focus-visible,input:focus-visible,textarea:focus-visible{outline:2px solid #2F6FED;outline-offset:1px}button:disabled{opacity:.55;cursor:default}
.b{width:400px;max-width:92vw;max-height:82vh;overflow:auto;background:#fff;border:1px solid #DEDFDA;border-radius:14px;padding:14px 16px;box-shadow:0 10px 34px rgba(0,0,0,.24)}h3{margin:0;font-size:15px;flex:1}.u{display:flex;align-items:center;gap:8px;margin-bottom:8px}.x{background:none;font-size:18px;padding:0 6px;color:#55574F}textarea{width:100%;height:84px;border:1.5px dashed #B9BAB3;border-radius:10px;padding:9px;font-size:13px;resize:vertical}label{display:grid;grid-template-columns:74px 1fr;gap:8px;align-items:center;margin:5px 0;font-size:12.5px;color:#55574F}label input[type=text]{border:1px solid #CFD0CA;border-radius:8px;padding:6px 8px;font-size:13px;color:#1A1A19;width:100%}.o{border:1px solid #E3E4DF;border-radius:10px;background:#FAFAF8;padding:8px 11px;max-height:170px;overflow:auto;font-size:12.5px;line-height:1.45;margin:8px 0}.o ul{margin:2px 0 6px;padding-left:18px}.h{background:#FDECEA;color:#8C1D18;border-radius:9px;padding:8px 10px;margin:8px 0;font-size:12.5px}.m{color:#55574F;font-size:12.5px;margin:6px 0;line-height:1.45}.y{margin:-1px 0 6px 82px;font-size:12px;color:#55574F}.y.n{color:#B3261E}button.ad{display:block;margin:3px 0 3px 82px;background:#F1F1EC;color:#1A1A19;font-weight:500;font-size:12.5px;text-align:left;padding:5px 9px}.r{display:flex;gap:8px;padding:3px 0;font-size:13px}.r i{font-style:normal;font-weight:700;color:#1E7A43}.r.n i,.r.n{color:#B3261E}.d{display:flex;gap:8px;margin-top:10px;align-items:center;flex-wrap:wrap}.d label{display:flex;margin:0 0 0 auto;gap:6px;cursor:pointer}`;
  function katNot(t) {
    if (!KAT.length) return '<div class="y">Kategori listeni henüz okumadım. KATEGORİ yanındaki ağaç simgesine bir kez bas, okuyup hatırlarım.</div>'; if (!t.kategori) return ''; const c = katCoz(t.kategori); if (c.yol) return t.neden && t.neden.kategori ? `<div class="y">${esc(t.neden.kategori)}</div>` : '';
    return `<div class="y n">Sitede “${esc(t.kategori)}” ${c.aday && c.aday.length ? 'tam tutmuyor. Hangisi?' : 'yok, listeden seç.'}</div>` + (c.aday || []).slice(0, 6).map(y => `<button class="ad" data-kat="${esc(y)}">${esc(y)}</button>`).join('');
  }
  function ciz(zorla) {
    if (!canli()) { if (kok) kok.remove(); clearInterval(zt); return; }
    const no = urunNo(), l = liste(); if (!no && !l) { if (kok) { kok.remove(); kok = null; } imza = ''; return; }
    const modal = !![...document.querySelectorAll('.modal-dialog')].find(m => m.getBoundingClientRect().height > 50); listeOku(); const u = no ? sayfa() : null, hz = u && u.kod ? H[kodN(u.kod)] : null, say = l ? listeUrun() : null, im = [no, l, u && u.kod, acik, !!hz, hz && hz.bitti, !!sonuc, !!taslak, mesaj, modal, bilgi, say && say.hepsi.length, say && say.sec.length, calis, toplu && toplu.n, l && acilacak().length].join('|');
    if (!zorla && im === imza && kok && kok.isConnected) return; if (im.split('|')[0] !== imza.split('|')[0]) { acik = false; sonuc = null; taslak = null; uyariOk = false; mesaj = ''; } imza = im;
    if (!kok || !kok.isConnected) { kok = document.createElement('div'); kok.id = 'ensar-urun-doldur'; G = kok.attachShadow({ mode: 'open' }); document.documentElement.appendChild(kok); }
    if (hz && !taslak && !sonuc) taslak = karar(Object.assign({}, hz), u);
    const kalan = Object.values(H).filter(x => !x.bitti).length;
    let h; if (modal) h = bilgi ? `<div class="p" style="color:#fff;padding:10px 14px;max-width:330px;line-height:1.4">${esc(bilgi)}</div>` : ''; // sayfanın kendi penceresinin düğmelerini kapatma
    else if (!acik) h = l ? `<div class="p"><button class="i" id="lk" ${say.hepsi.length ? '' : 'disabled'}>${mesaj || (say.sec.length ? say.sec.length + ' seçili ürünü Claude’a kopyala' : 'İlk 10 ürünü Claude’a kopyala')}</button><button id="ac">Metinleri yapıştır${kalan ? ' (' + kalan + ' hazır)' : ''}</button>${toplu ? `<button id="tdur">${toplu.n}/${toplu.say} dolduruluyor… Durdur</button>` : acilacak().length ? `<button id="tac">${acilacak().length} ürünü aç ve doldur</button>` : ''}</div>`
      : `<div class="p"><button class="i" id="sor">${mesaj || 'Claude’a kopyala'}</button><button id="ac">${hz ? (hz.bitti ? 'Dolduruldu ✓' : 'Metin hazır: doldur') : 'Ürünü doldur'}</button></div>`;
    else if (sonuc) { const k = sonuc.filter(x => x.h); h = `<div class="b"><div class="u"><h3>${k.length ? k.length + ' alana bak' : 'Hepsi dolduruldu'}</h3><button class="x" id="kap" aria-label="Kapat">×</button></div>${sonuc.map(x => `<div class="r ${x.h ? 'n' : ''}"><i>${x.h ? '✗' : '✓'}</i><span>${esc(x.ad)}${x.h ? ': ' + esc(x.h) : ''}</span></div>`).join('')}<div class="m">Göz at, sonra <b>Kaydet</b>’e kendin bas.</div><div class="d"><button id="kap2">Tamam</button><button class="g" id="gor">Google Görseller’de ara</button></div></div>`; }
    else if (no && taslak) { const uy = uyum(taslak, u), bu = barkodUyar(taslak, u); h = `<div class="b"><div class="u"><h3>Ürünü doldur</h3><button class="x" id="kap" aria-label="Kapat">×</button></div>${uy || bu ? `<div class="h">${esc(uy || bu)}. Doğru ürün olduğundan eminsen yine de doldurabilirsin.</div>` : ''}
      <label>Ad<input type="text" id="ad" value="${esc(taslak.ad)}"></label><label>Desi<input type="text" id="desi" value="${esc(taslak.desi)}" placeholder="boşsa dokunulmaz"></label><label>Marka<input type="text" id="marka" value="${esc(taslak.marka)}" placeholder="boşsa dokunulmaz"></label>${taslak.neden && taslak.neden.marka ? `<div class="y">${esc(taslak.neden.marka)}</div>` : ''}<label>Kategori<input type="text" id="kat" list="katl" value="${esc(taslak.kategori)}" placeholder="boşsa dokunulmaz"></label><datalist id="katl">${KAT.map(y => `<option value="${esc(y)}">`).join('')}</datalist>${katNot(taslak)}
      <div class="o">${html(taslak)}</div><div class="d"><button id="dol" ${calis ? 'disabled' : ''}>${calis ? 'Dolduruluyor…' : uy || bu ? 'Yine de doldur' : 'Doldur'}</button><button class="g" id="bas">Başka metin</button><label><input type="checkbox" id="akt" ${aktif ? 'checked' : ''}> Aktif de yap</label></div></div>`; }
    else h = `<div class="b"><div class="u"><h3>${l ? 'Metinleri yapıştır' : 'Ürünü doldur'}</h3><button class="x" id="kap" aria-label="Kapat">×</button></div><div class="m">${l ? 'Claude’un cevabını buraya yapıştır. Her ürünü açtığında kendi metni hazır olur.' : 'Claude’un cevabını (ya da yalnız kod bloğunu) buraya yapıştır.'}</div><textarea id="yap" placeholder="Ctrl+V"></textarea>${mesaj ? `<div class="${/^✓/.test(mesaj) ? 'm' : 'h'}">${esc(mesaj)}</div>` : ''}${l && kalan ? `<div class="d"><button class="g" id="sil">Bekleyen ${kalan} metni sil</button></div>` : ''}</div>`;
    const odak = G.activeElement && G.activeElement.id; G.innerHTML = '<style>' + CSSM + '</style><div class="k"' + (modal ? ' style="right:auto;left:56px"' : '') + '>' + h + '</div>';
    const b = (i, f, t) => { const x = G.getElementById(i); if (x) x[t || 'onclick'] = f; }, kisa = m => { mesaj = m; ciz(true); setTimeout(() => { if (mesaj === m) { mesaj = ''; ciz(true); } }, 2500); };
    b('ac', () => { acik = true; mesaj = ''; ciz(true); const y = G.getElementById('yap'); if (y) y.focus(); }); const kap = () => { acik = false; sonuc = null; mesaj = ''; ciz(true); }; b('kap', kap); b('kap2', kap);
    b('sor', async () => { const x = sayfa(); kisa(await kopyala([x.ad, x.kod, x.barkod].filter(Boolean).join(' ') + '\n\n' + istek(/bosch/i.test(x.ad))) ? 'Kopyalandı ✓' : 'Kopyalanamadı'); });
    b('lk', async () => { const s = listeUrun(), L = s.sec.length ? s.sec : s.hepsi.slice(0, 10); kisa(await kopyala(L.map(x => x.ad + ' ' + x.kod).join('\n') + '\n\n' + istek(L.every(x => /bosch/i.test(x.ad)))) ? L.length + ' ürün kopyalandı ✓' : 'Kopyalanamadı'); });
    b('tac', topluAc); b('tdur', () => { if (toplu) toplu.dur = true; });
    b('sil', () => { for (const k in H) if (!H[k].bitti) delete H[k]; sakla(); }); b('bas', () => { taslak = null; if (hz) { delete H[kodN(u.kod)]; sakla(); } ciz(true); const y = G.getElementById('yap'); if (y) y.focus(); });
    b('gor', () => window.open('https://www.google.com/search?udm=2&q=' + encodeURIComponent(sayfa().kod || sayfa().ad), '_blank')); b('akt', e => { aktif = e.target.checked; chrome.storage.local.set({ urunAktif: aktif }); }, 'onchange');
    b('yap', e => { const L = coz(e.target.value); if (!e.target.value.trim()) return; if (!L.length) { mesaj = 'Metin anlaşılamadı: açıklamanın tamamını kopyala'; return ciz(true); } let n = 0; for (const o of L) if (o.kod) { H[kodN(o.kod)] = Object.assign({ z: Date.now() }, o); n++; } const es = Object.keys(H).sort((a, c) => (H[c].z || 0) - (H[a].z || 0)).slice(300); es.forEach(k => delete H[k]); if (n) sakla();
      if (no) { const bu = L.find(o => o.kod && kodN(o.kod) === kodN(u.kod)) || (L.length === 1 ? L[0] : null); if (bu) { taslak = karar(Object.assign({}, bu), u); mesaj = ''; } else mesaj = n + ' ürünün metni saklandı ama bu ürün (' + u.kod + ') içinde yok'; } else mesaj = n ? '✓ ' + n + ' ürünün metni hazır. Ürünü açınca “Metin hazır: doldur” yazacak.' : 'Metinde KOD satırı yok: ürünü açıp orada yapıştır'; ciz(true); }, 'oninput');
    for (const [i, k] of [['ad', 'ad'], ['desi', 'desi'], ['marka', 'marka'], ['kat', 'kategori']]) b(i, e => { taslak[k] = i === 'desi' ? e.target.value.replace(',', '.').trim() : e.target.value.trim(); }, 'oninput');
    G.querySelectorAll('[data-kat]').forEach(x => x.onclick = () => { taslak.kategori = x.dataset.kat; ciz(true); });
    G.querySelector('.k').onkeydown = e => e.stopPropagation();
    b('dol', async () => { if (calis) return; if (taslak.kategori && KAT.length && !katCoz(taslak.kategori).yol && !taslak.katSoru) { taslak.katSoru = true; ciz(true); const x = G.getElementById('kat'); x.focus(); x.select(); return; } if (taslak.desi && !/^\d+(\.\d+)?$/.test(taslak.desi)) { G.getElementById('desi').focus(); return; } calis = true; ciz(true); const n0 = urunNo(), kd = kodN(sayfa().kod); try { const r = await doldur(taslak, aktif, true); if (urunNo() !== n0) return; sonuc = r; if (H[kd]) { H[kd].bitti = Date.now(); sakla(); } } catch (e) { sonuc = [{ ad: 'Doldurma durdu', h: e.message }]; } finally { calis = false; ciz(true); } });
    if (odak && G.getElementById(odak) && odak === 'yap') G.getElementById(odak).focus();
  }
  /* ——— toplu: liste sayfası sırayla açtırır, her sekme kendini doldurur; Kaydet yine kullanıcıda ——— */
  let toplu = null;
  const acilacak = () => { const s = listeUrun(), L = (s.sec.length ? s.sec : s.hepsi); return L.filter(x => { const h = H[kodN(x.kod)]; return h && !h.atla && (!h.bitti || x.pasif) && x.no && !/BİTT[İI]Ğ[İI]NDE/i.test(x.ad); }); };
  async function topluAc() {
    const L = acilacak(); if (toplu || !L.length) return; toplu = { n: 0, say: L.length, bak: 0, dur: false }; ciz(true);
    for (const x of L) { if (toplu.dur || !canli()) break; toplu.n++; ciz(true); let v = null; try { v = await chrome.runtime.sendMessage({ topluUrun: { no: x.no, kod: x.kod, kok: location.origin } }); } catch (e) {} if (v && v.acik) toplu.acik = (toplu.acik || 0) + 1; else if (!v || !v.ok) toplu.bak++; if (v && v.dur) break; }
    try { await chrome.runtime.sendMessage({ topluBitti: true }); } catch (e) {} const t = toplu; toplu = null; mesaj = (t.n - (t.acik || 0)) + ' sekme hazır' + (t.acik ? ', ' + t.acik + ' ürün zaten açıktı' : '') + (t.bak ? ', ' + t.bak + ' tanesine bak' : ''); ciz(true);
  }
  async function kendiniDoldur(kod) {
    const t0 = Date.now(); if (!await varOlana(() => $('#name') && $('#name').value && $('#sku') && $('#sku').value && $('#volumetricWeight') && secici('kategori') && secici('marka') && editor(), 45000)) return { ok: false, hata: 'sayfa açılmadı' }; await bekle(700);
    const X = await chrome.storage.local.get(['urunMetin', 'urunKat', 'urunMarka', 'urunOgren']); H = X.urunMetin || {}; KAT = X.urunKat || []; MARKA = X.urunMarka || []; OGREN = X.urunOgren || {};
    const u = sayfa(), k = kodN(u.kod); if (k !== kodN(kod) || !H[k]) return { ok: false, hata: 'kod tutmuyor: ' + u.kod }; if (calis) return { ok: false, hata: 'zaten dolduruluyor' };
    const o = karar(Object.assign({}, H[k]), u), bu = barkodUyar(o, u), n0 = urunNo(), ks = !o.paket && o.kategori && KAT.length && !katCoz(o.kategori).yol; if (ks) o.kategori = ''; calis = true; acik = true; taslak = o; ciz(true); let R;
    try { R = await doldur(o, !o.dikkat, true); if (o.dikkat) R.push({ ad: 'Aktif yapılmadı', h: o.dikkat }); } catch (e) { R = [{ ad: 'Doldurma durdu', h: e.message }]; } calis = false; if (urunNo() !== n0) return { ok: false, hata: 'sayfa değişti' };
    if (!o.kategori) R.push({ ad: 'Kategori', h: 'elle seç' }); if (!o.desi) R.push({ ad: 'Desi', h: 'elle yaz' }); if (bu) R.push({ ad: 'Barkod', h: bu }); sonuc = R; const kot = R.filter(x => x.h).length; acik = true; ciz(true); document.title = (kot ? '⚠ ' : '✓ ') + o.ad;
    const Y = (await chrome.storage.local.get('urunMetin')).urunMetin || {}; if (Y[k]) { Y[k].bitti = Date.now(); await chrome.storage.local.set({ urunMetin: Y }); }
    return { ok: !kot, kot, ms: Date.now() - t0 };
  }
  chrome.runtime.onMessage.addListener((m, g, cevap) => { if (!m || !m.ensarDoldur) return; kendiniDoldur(m.ensarDoldur).then(cevap, e => cevap({ ok: false, hata: String(e.message) })); return true; });
  const zt = setInterval(() => { try { ciz(false); } catch (e) {} }, 700);
})();
