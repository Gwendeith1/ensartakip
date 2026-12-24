// Ensar Asistan — geliştirici modu: programdaki "Geliştirici" düğmesi açıkken uzantının sayfada OKUDUĞU yerleri çerçeveyle gösterir.
// Sayfaya hiçbir şey yazmaz, hiçbir şeye tıklamaz; işaretler tıklamayı geçirir. Kapalıyken tek yaptığı ara sıra programa "açık mı" diye sormaktır.
// Okuyucular (icerik.js, kargo.js, n11so.js, urun-ideasoft.js, n11.js) globalThis.__ensarOkunan[ad] = { ad, ver: () => [{ad, deger, el | r | metin, tur, yok}] } bırakır.
(() => {
  if (window.__ensarGelistirici) return; window.__ensarGelistirici = true;
  const canli = () => { try { return !!(chrome.runtime && chrome.runtime.id); } catch (e) { return false; } };
  document.querySelectorAll('#ensar-gelistirici').forEach(e => e.remove());
  const esc = t => String(t == null ? '' : t).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  const temiz = t => String(t || '').replace(/\s+/g, ' ').trim(), kucuk = t => temiz(t).toLocaleLowerCase('tr');
  let acik = false, kok = null, ic = null, kapaliPanel = false, son = [], cizZ = null;
  // değeri sayfada yazdığı yerde bul: metin düğümünde geçen en kısa görünür parça (menü ve bizim kutular hariç)
  let dugumler = null, dugumZ = 0;
  function dugumAl() {
    if (dugumler && Date.now() - dugumZ < 400) return dugumler;
    dugumler = []; dugumZ = Date.now(); const y = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = y.nextNode()) && dugumler.length < 6000) { const v = n.nodeValue; if (v && v.trim().length > 1) { const p = n.parentElement; if (p && !/^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.tagName)) dugumler.push(n); } }
    return dugumler;
  }
  // bolum verilirse ('fatura bilgileri') yalnız o başlığın altında aranır: teslimat ile fatura aynı bilgiyi taşısa da karışmaz
  const BOLUM = ['teslimat bilgileri', 'fatura bilgileri', 'sipariş detayı', 'sepet detayı'];
  function bolumDugum(bolum) {
    const D = dugumAl(); if (!bolum) return D; const i = D.findIndex(n => kucuk(n.nodeValue) === bolum); if (i < 0) return D;
    let j = i + 1; while (j < D.length && j < i + 90 && !BOLUM.includes(kucuk(D[j].nodeValue))) j++; return D.slice(i + 1, j);
  }
  const dugumYer = n => { const rg = document.createRange(); rg.selectNodeContents(n); return () => rg.getBoundingClientRect(); };
  function metniBul(deger, kullanilan, bolum) {
    const a = kucuk(deger); if (a.length < 2) return null; let en = null, enP = 1e9;
    for (const n of bolumDugum(bolum)) {
      const v = kucuk(n.nodeValue); const i = v.indexOf(a); if (i < 0 || kullanilan.has(n)) continue;
      const rg = document.createRange(); rg.selectNodeContents(n); const r = rg.getBoundingClientRect(); if (!r.width || !r.height) continue;
      const p = v.length - a.length; if (p < enP) { enP = p; en = n; if (!p) break; }
    }
    if (!en) return null; kullanilan.add(en); const rg = document.createRange(); rg.selectNodeContents(en); return () => rg.getBoundingClientRect();
  }
  function topla() {
    const G = globalThis.__ensarOkunan || {}, kullanilan = new Set(); son = [];
    for (const k in G) {
      let l = []; try { l = G[k].ver() || []; } catch (e) { l = [{ ad: 'hata', deger: e.message, yok: true }]; }
      if (!l.length) continue;
      son.push({ ad: G[k].ad, l: l.slice(0, 160).map(x => {
        let r = null;
        if (x.el && x.el.isConnected) r = () => x.el.getBoundingClientRect(); else if (x.r) r = typeof x.r === 'function' ? x.r : () => x.r;
        else if (!x.yok && (x.metin || x.deger)) r = metniBul(x.metin || x.deger, kullanilan, x.bolum);
        let bosE = false; if (!r && !x.deger && x.etiket) { const n = bolumDugum(x.bolum).find(q => kucuk(q.nodeValue).replace(/\s*:$/, '') === x.etiket); if (n) { r = dugumYer(n); bosE = true; } } // boş alan: etiketi kesik çizgiyle göster
        return { ad: bosE ? x.ad + ': boş' : x.ad, deger: temiz(x.deger).slice(0, 90), tur: bosE ? 'sessiz' : x.tur || '', yok: !!x.yok || (x.deger === '' && !x.el), r };
      }) });
    }
  }
  function kur() {
    if (kok && kok.isConnected) return;
    kok = document.createElement('div'); kok.id = 'ensar-gelistirici'; kok.style.cssText = 'position:fixed;inset:0;z-index:2147483645;pointer-events:none';
    ic = kok.attachShadow({ mode: 'open' });
    ic.innerHTML = `<style>
      @media print{:host{display:none!important}}
      *{box-sizing:border-box}
      .k{position:fixed;border:2px solid #2F6FED;border-radius:5px;background:rgba(47,111,237,.07)}
      .k span{position:absolute;left:-2px;bottom:100%;font:600 11px/1.45 'Segoe UI',system-ui,sans-serif;background:#2F6FED;color:#fff;padding:0 6px;border-radius:4px 4px 0 0;white-space:nowrap;max-width:280px;overflow:hidden;text-overflow:ellipsis}
      .k.yan span{left:calc(100% + 2px);bottom:auto;top:50%;transform:translateY(-50%);border-radius:4px}
      .k.kimlik{border-color:#C98A00;background:rgba(255,194,14,.12)} .k.kimlik span{background:#FFC20E;color:#1c1c1a}
      .k.tamam{border-color:#1E8A4C;background:rgba(30,138,76,.07)} .k.tamam span{background:#1E8A4C}
      .k.uyari{border-color:#C0392B;background:rgba(192,57,43,.08)} .k.uyari span{background:#C0392B}
      .k.sessiz{border:1px dashed #8b8b86;background:none} .k.sessiz span{background:#6b6b66}
      .p{pointer-events:auto;position:fixed;right:14px;top:14px;width:320px;max-height:46vh;display:flex;flex-direction:column;background:#1B1B1A;color:#f3f3ef;border-radius:12px;box-shadow:0 14px 34px rgba(0,0,0,.4);font:13px/1.45 'Segoe UI',system-ui,sans-serif;overflow:hidden}
      .p header{display:flex;align-items:center;gap:8px;padding:9px 12px;cursor:pointer;font-weight:700} .p header i{width:9px;height:9px;border-radius:50%;background:#4ade80;flex:none} .p header em{margin-left:auto;font-style:normal;font-weight:500;color:#b7b7b0}
      .p div{overflow:auto;padding:0 12px 10px} .p h5{margin:8px 0 3px;font-size:12px;color:#FFD250}
      .p dl{display:grid;grid-template-columns:118px 1fr;gap:2px 8px;margin:0} .p dt{color:#b7b7b0} .p dd{margin:0;overflow-wrap:anywhere} .p dd.yok{color:#FFA79B}
      .p.kapali div{display:none}
    </style><section></section><aside class="p"><header title="Küçült / büyüt"><i></i>Geliştirici modu<em></em></header><div></div></aside>`;
    ic.querySelector('header').onclick = () => { kapaliPanel = !kapaliPanel; ic.querySelector('.p').classList.toggle('kapali', kapaliPanel); };
    document.documentElement.appendChild(kok);
  }
  function kutular() {
    if (!acik || !ic) return; const h = innerHeight, w = innerWidth; let s = '';
    for (const g of son) for (const x of g.l) {
      if (!x.r) continue; let r; try { r = x.r(); } catch (e) { continue; }
      if (!r || !r.width || !r.height || r.bottom < 0 || r.top > h || r.right < 0 || r.left > w) continue;
      s += `<div class="k ${x.tur}${r.width < 620 && r.height < 34 && w - r.right > 170 && !/^sütun/.test(x.ad) ? ' yan' : ''}" style="left:${r.left - 3}px;top:${r.top - 2}px;width:${r.width + 6}px;height:${r.height + 4}px"><span>${esc(x.ad)}</span></div>`;
    }
    ic.querySelector('section').innerHTML = s;
  }
  function panel() {
    const n = son.reduce((t, g) => t + g.l.filter(x => !x.yok).length, 0), y = son.reduce((t, g) => t + g.l.filter(x => x.yok).length, 0);
    ic.querySelector('header em').textContent = n + ' okundu' + (y ? ', ' + y + ' boş' : '');
    ic.querySelector('.p>div').innerHTML = son.length ? son.map(g => `<h5>${esc(g.ad)}</h5><dl>${g.l.slice(0, 40).map(x => `<dt>${esc(x.ad)}</dt><dd class="${x.yok ? 'yok' : ''}">${x.yok ? 'sayfada yok / boş' : esc(x.deger)}</dd>`).join('')}</dl>${g.l.length > 40 ? '<h5>ve ' + (g.l.length - 40) + ' satır daha</h5>' : ''}`).join('') : '<h5>Bu sayfada okunan bir alan yok</h5>';
  }
  const ciz = () => { if (!acik) return; kur(); if (!Object.keys(globalThis.__ensarOkunan || {}).length && window.top !== window) { kok.style.display = 'none'; return; } topla(); kok.style.display = window.top !== window && !son.length ? 'none' : ''; const p = ic.querySelector('.p>div'), y = p.scrollTop; panel(); p.scrollTop = y; kutular(); };
  function ayarla(b) { if (b === acik) return; acik = b; clearInterval(cizZ); if (b) { ciz(); cizZ = setInterval(() => { if (!document.hidden) ciz(); }, 600); } else if (kok) { kok.remove(); kok = null; ic = null; son = []; dugumler = null; } }
  let bekleyen = 0; const kaydir = () => { if (acik && !bekleyen) bekleyen = requestAnimationFrame(() => { bekleyen = 0; kutular(); }); };
  addEventListener('scroll', kaydir, true); addEventListener('resize', kaydir);
  function sor() {
    if (!canli()) { clearInterval(sorZ); ayarla(false); return; }
    if (document.hidden) return;
    try { chrome.runtime.sendMessage({ yol: '/durum' }, x => { void chrome.runtime.lastError; ayarla(!!(x && x.ok && x.veri && x.veri.gelistirici)); }); } catch (e) {}
  }
  // sayfa içi geçişte (adres değişince) eski işaretler hemen silinir, yenisi gelir gelmez çizilir
  let adres = location.href; setInterval(() => { if (location.href === adres) return; adres = location.href; dugumler = null; if (!acik) return; son = []; kutular(); [80, 250, 500].forEach(ms => setTimeout(() => { dugumler = null; ciz(); }, ms)); }, 120);
  const sorZ = setInterval(sor, 1500); document.addEventListener('visibilitychange', () => { if (!document.hidden) sor(); }); setTimeout(sor, 600);
})();
