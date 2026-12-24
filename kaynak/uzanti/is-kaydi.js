// "İşimi kaydet": kullanıcı BAŞLATINCA IdeaSoft panelinde nereye tıkladığını, hangi alana ne yazdığını ve adımların süresini not eder; DURDURUNCA biter.
// Amaç: ürün açarken vaktin nerede gittiğini görüp o adımları otomatikleştirmek. Sayfaya hiçbir şey yazmaz.
// Kaydedilmeyenler: şifre alanları; sipariş / üye / ayar sayfalarının içeriği; başka siteler ve programlar (yalnız "başka yerde N sn"). Tek tek tuş kaydı yok, alanın son hâli yazılır.
(() => {
  if (window.__ensarIsKaydi || window.top !== window) return; window.__ensarIsKaydi = true;
  const GIZLI = /order|member|customer|user|mail|message|sms|payment|bank|login|auth|setting|invoice|report/i; // müşteri bilgisi olabilecek sayfalar
  const canli = () => { try { return !!chrome.runtime.id; } catch (e) { return false; } };
  const yol = () => location.pathname, gizli = () => GIZLI.test(yol()), urunSayfa = () => /product/i.test(yol()) && !gizli();
  const kis = (t, n) => { t = String(t == null ? '' : t).replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n) + '…' : t; };
  const metin = e => (e && (e.innerText || e.textContent) || '').replace(/\s+/g, ' ').trim();
  const esc = t => String(t == null ? '' : t).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  let K = null; // {z}
  const yolla = (is, x) => new Promise(r => { if (!canli()) return r(null); try { chrome.runtime.sendMessage(Object.assign({ isKayit: is }, x), v => { void chrome.runtime.lastError; r(v || null); }); } catch (e) { r(null); } });
  const olay = (t, x) => { if (K) yolla('olay', { olay: Object.assign({ z: Date.now(), t, y: gizli() ? '(gizli sayfa)' : yol() }, x) }); };
  const sifre = e => e && (e.type === 'password' || /pass|şifre|sifre|parola|token|secret/i.test((e.name || '') + ' ' + (e.id || '') + ' ' + (e.autocomplete || '')));
  function etiket(e) {
    if (!e || !e.getAttribute) return '';
    const d = e.ownerDocument; let t = '';
    if (e.id) { try { t = metin(d.querySelector('label[for="' + CSS.escape(e.id) + '"]')); } catch (x) {} }
    if (!t && e.closest) t = metin(e.closest('label'));
    for (let p = e.parentElement, i = 0; !t && p && i < 4; i++, p = p.parentElement) { const l = [...p.querySelectorAll('label,.label,.form-label')].filter(x => !x.contains(e)); if (l.length === 1) t = metin(l[0]); else if (l.length > 1) break; }
    return kis(t || e.getAttribute('aria-label') || e.getAttribute('placeholder') || e.getAttribute('formcontrolname') || e.getAttribute('name') || e.id || '', 60);
  }
  const bolum = e => { for (let p = e && e.parentElement, i = 0; p && i < 12; i++, p = p.parentElement) { const h = p.querySelector(':scope > h1,:scope > h2,:scope > h3,:scope > h4,:scope > h5,:scope > .card-header,:scope > .title'); if (h && !h.contains(e)) return kis(metin(h), 50); } return ''; };
  function iz(e) { const p = []; for (let x = e, i = 0; x && x.tagName && i < 5; i++, x = x.parentElement) { let s = x.tagName.toLowerCase(); if (x.id) { p.unshift(s + '#' + x.id); break; } const c = [...(x.classList || [])].filter(k => !/^ng-|_ng|active|focus|hover/.test(k)).slice(0, 2); if (c.length) s += '.' + c.join('.'); p.unshift(s); } return kis(p.join(' > '), 220); }
  const deger = e => e.type === 'checkbox' || e.type === 'radio' ? (e.checked ? 'işaretli' : 'işaretsiz') : e.tagName === 'SELECT' ? metin(e.selectedOptions && e.selectedOptions[0]) : e.isContentEditable ? (e.innerText || '') : e.value;
  const alanMi = e => e && e.tagName && (/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) && !/^(button|submit|reset|hidden|file)$/.test(e.type) || e.isContentEditable);
  const bizim = e => { const h = document.getElementById('ensar-is-kaydi'); return h && (e === h || h.contains(e)) || e && e.closest && e.closest('[id^="ensar-"]'); };
  let A = null; // odaktaki alan
  function alanBasla(e) { if (!alanMi(e) || sifre(e) || gizli()) return; if (e.isContentEditable) while (e.parentElement && e.parentElement.isContentEditable) e = e.parentElement; if (A && A.e === e) return; alanBitir(); A = { e, z: Date.now(), v: deger(e), tus: 0, yap: 0 }; }
  function alanBitir() { const a = A; A = null; if (!a || !K) return; const v = deger(a.e); if (v === a.v) return; olay('alan', { ad: etiket(a.e), bolum: bolum(a.e), iz: iz(a.e), once: kis(a.v, 200), v: String(v || '').slice(0, 4000), n: String(v || '').length, sn: Math.round((Date.now() - a.z) / 100) / 10, tus: a.tus, yap: a.yap }); }
  function dinle(d) {
    if (d.__ensarIsD) return; d.__ensarIsD = true; const ek = (t, f) => d.addEventListener(t, e => { if (K && canli()) { try { f(e); } catch (x) {} } }, true);
    ek('focusin', e => { if (!bizim(e.target)) alanBasla(e.target); }); ek('focusout', () => alanBitir());
    ek('change', e => { const x = e.target; if (gizli() || sifre(x) || bizim(x)) return; if (x.type === 'file') return olay('dosya', { ad: etiket(x), iz: iz(x), n: x.files.length, v: [...x.files].slice(0, 10).map(f => kis(f.name, 60) + ' (' + Math.round(f.size / 1024) + ' KB)').join(', ') }); if (/^(checkbox|radio)$/.test(x.type) || x.tagName === 'SELECT') { if (A && A.e === x) A = null; olay('alan', { ad: etiket(x), bolum: bolum(x), iz: iz(x), v: kis(deger(x), 200), n: 1, sn: 0, tus: 0, yap: 0 }); } });
    ek('paste', e => { if (gizli() || sifre(e.target)) return; if (!A) alanBasla(e.target); if (A) A.yap++; const c = e.clipboardData; olay('yapistir', { ad: etiket(A ? A.e : e.target), n: c ? c.getData('text/plain').length : 0, html: !!(c && c.types.includes('text/html')), dosya: c ? c.files.length : 0 }); });
    ek('copy', e => { if (!gizli() && !sifre(e.target)) olay('kopyala', { ad: etiket(e.target), n: String(d.getSelection() || '').length }); });
    ek('drop', e => olay('birak', { n: e.dataTransfer ? e.dataTransfer.files.length : 0, iz: gizli() ? '' : iz(e.target) }));
    ek('keydown', e => { if (gizli() || sifre(e.target)) return; if (A) A.tus++; const k = e.key; if (k === 'Enter' || k === 'Tab' || k === 'Escape' || (e.ctrlKey && k.length === 1 && !e.altKey)) olay('tus', { v: (e.ctrlKey ? 'Ctrl+' : '') + (e.shiftKey ? 'Shift+' : '') + (k.length === 1 ? k.toUpperCase() : k), ad: etiket(e.target) }); });
    ek('click', e => { let x = e.composedPath ? e.composedPath()[0] : e.target; if (!x || !x.closest || bizim(e.target) || bizim(x)) return; if (gizli()) return olay('tik', { ad: '(gizli sayfa)' }); const b = x.closest('button,a,[role=button],[role=option],[role=tab],[role=menuitem],li,label,.ng-option,.ng-select,input,select,textarea,img') || x; olay('tik', { ad: kis(metin(b), 80) || etiket(b) || kis(b.getAttribute && (b.getAttribute('title') || b.getAttribute('alt')) || '', 60) || b.tagName.toLowerCase(), tag: b.tagName.toLowerCase(), alan: alanMi(b) ? etiket(b) : '', bolum: bolum(b), iz: iz(b) }); });
  }
  // zengin metin editörleri sayfa içi çerçevede olabiliyor
  function cerceveler() { for (const f of document.querySelectorAll('iframe')) { try { const d = f.contentDocument; if (d && d.documentElement) dinle(d); } catch (e) {} } }
  // sayfadan ayrılma / dönüş: nereye gidildiği DEĞİL, yalnız ne kadar sürdüğü
  let gitti = 0;
  const bak = () => setTimeout(() => { const var_ = document.visibilityState === 'visible' && document.hasFocus(); if (!K) { gitti = 0; return; } if (!var_ && !gitti) { gitti = Date.now(); olay('git', {}); } else if (var_ && gitti) { olay('don', { sn: Math.round((Date.now() - gitti) / 100) / 10 }); gitti = 0; } }, 120);
  window.addEventListener('blur', bak); window.addEventListener('focus', bak); document.addEventListener('visibilitychange', bak);
  let sonYol = '';
  // ——— düğme / şerit
  let kok = null, G = null, bitti = null;
  const CSSM = `:host{all:initial}*{box-sizing:border-box;font-family:'Segoe UI',system-ui,sans-serif}.k{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:2147483000;display:flex;align-items:center;gap:10px;background:#1A1A19;color:#fff;border-radius:12px;padding:8px 10px 8px 14px;font-size:13px;box-shadow:0 6px 24px rgba(0,0,0,.28)}
.n{width:10px;height:10px;border-radius:50%;background:#E5484D;flex:none}.a .n{animation:y 1.4s infinite}@keyframes y{50%{opacity:.25}}@media (prefers-reduced-motion:reduce){.a .n{animation:none}}button{font-size:13px;font-weight:600;border:0;border-radius:8px;padding:7px 12px;cursor:pointer;background:#FFC20E;color:#1A1A19}button.i{background:#3A3A38;color:#fff}button:focus-visible{outline:2px solid #fff;outline-offset:2px}.p{padding:7px 14px;cursor:pointer;opacity:.9}.p:hover{opacity:1}
.b{display:block;width:390px;max-width:94vw;padding:16px 18px;border-radius:14px}.b h3{margin:0 0 4px;font-size:15px}.b p{margin:0 0 10px;color:#C9C9C4;font-size:12.5px;line-height:1.45}.r{display:flex;justify-content:space-between;gap:12px;padding:5px 0;border-top:1px solid #333;font-size:12.5px}.r b{white-space:nowrap}.d{display:flex;gap:8px;margin-top:12px}`;
  const sure = s => s >= 60 ? Math.floor(s / 60) + ' dk ' + Math.round(s % 60) + ' sn' : Math.round(s) + ' sn';
  function ciz() {
    const goster = K || bitti || urunSayfa();
    if (!goster) { if (kok) { kok.remove(); kok = null; G = null; } return; }
    if (!kok || !kok.isConnected) { kok = document.createElement('div'); kok.id = 'ensar-is-kaydi'; G = kok.attachShadow({ mode: 'open' }); document.documentElement.appendChild(kok); }
    const h = bitti ? kartHtml() : K ? `<div class="k a"><span class="n"></span><span id="s">Kaydediliyor · ${sure((Date.now() - K.z) / 1000)}</span><button class="i" id="not">Not ekle</button><button id="dur">Bitir</button></div>` : `<button class="k p" id="bas" title="Bu panelde yaptığın tıklamaları ve doldurduğun alanları süreleriyle kaydeder"><span class="n"></span>İşimi kaydet</button>`;
    const tur = bitti ? 'b' : K ? 'k' : 'p';
    if (G.__t === tur) { const s = G.getElementById('s'); if (s && K) s.textContent = 'Kaydediliyor · ' + sure((Date.now() - K.z) / 1000); return; }
    G.__t = tur; G.innerHTML = '<style>' + CSSM + '</style>' + h; const b = (i, f) => { const x = G.getElementById(i); if (x) x.onclick = f; };
    b('bas', async () => { await yolla('basla', {}); });
    b('dur', bitir); b('not', () => { const s = G.getElementById('s'), i = document.createElement('input'); i.placeholder = 'Not yaz, Enter'; i.style.cssText = 'font-size:13px;padding:6px 9px;border-radius:7px;border:0;width:220px'; s.replaceWith(i); i.focus(); const son = () => { G.__t = ''; ciz(); }; i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { if (i.value.trim()) olay('not', { v: kis(i.value, 400) }); son(); } if (e.key === 'Escape') son(); }; });
    b('kop', async e => { try { await navigator.clipboard.writeText(JSON.stringify(bitti.kayit)); e.target.textContent = 'Kopyalandı'; } catch (x) { e.target.textContent = 'Kopyalanamadı'; } });
    b('tmm', () => { bitti = null; ciz(); });
  }
  function kartHtml() {
    const o = bitti.ozet; return `<div class="k b"><h3>Kayıt bitti: ${o.urun ? o.urun + ' ürün · ' : ''}${sure(o.sn)}</h3><p>${bitti.ok ? 'Bilgisayarındaki programa kaydedildi. Claude’a “kaydettim” yazman yeterli.' : 'Ensar Asistan’a kaydedilemedi (kapalı ya da eski sürüm). “Kopyala”ya basıp sohbete yapıştır.'}</p>${o.en.map(x => `<div class="r"><span>${esc(x[0])}</span><b>${sure(x[1])}</b></div>`).join('')}<div class="d"><button id="tmm">Tamam</button><button class="i" id="kop">Kopyala</button></div></div>`;
  }
  async function bitir() { alanBitir(); await new Promise(r => setTimeout(r, 150)); const v = await yolla('bitir', {}); if (v && v.kayit) bitti = v; if (G) G.__t = ''; ciz(); }
  function durumAl(d) { const acik = d && d.acik ? { z: d.z } : null; if (!!acik === !!K) return; K = acik; if (K) { bitti = null; sonYol = ''; cerceveler(); } else { A = null; gitti = 0; } tur(); }
  function tur() { if (!canli()) { if (kok) kok.remove(); clearInterval(zt); return; } if (K && yol() !== sonYol) { sonYol = yol(); olay('sayfa', { v: gizli() ? '(gizli sayfa)' : sonYol }); } if (K) cerceveler(); ciz(); }
  dinle(document);
  const zt = setInterval(tur, 700);
  chrome.storage.onChanged.addListener((c, yer) => { if (yer === 'local' && c.isk) durumAl(c.isk.newValue); });
  chrome.storage.local.get('isk').then(x => { durumAl(x.isk); tur(); });
})();
