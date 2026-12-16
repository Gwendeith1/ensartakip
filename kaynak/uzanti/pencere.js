// Uzantı simgesine tıklayınca açılan küçük pencere
const $ = id => document.getElementById(id);
const esc = t => String(t || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
const saat = z => { const d = new Date(z); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const gunSaat = z => { const d = new Date(z), b = new Date(); return (d.toDateString() === b.toDateString() ? '' : d.getDate() + '.' + (d.getMonth() + 1) + ' ') + saat(z); };
const ACIK = d => !/hazırlan|hazirlan|kargo|teslim|tamamlan|gönderil|gonderil|sevk|[iİ]ptal|[iİ]ade/i.test(d || '');
const ac = url => { if (url) chrome.tabs.create({ url }); };

async function ciz() {
  $('surum').textContent = 'Sipariş Takibi · uzantı ' + chrome.runtime.getManifest().version;
  // önce bağlantı (program açıksa bekleyen kayıtlar bu sırada aktarılır), sonra sayılar
  const d = await new Promise(r => chrome.runtime.sendMessage({ yol: '/durum' }, x => { void chrome.runtime.lastError; r(x || { ok: false }); }));
  const hepsi = await chrome.storage.local.get(null);
  const S = Object.keys(hepsi).filter(k => k.startsWith('s:')).map(k => hepsi[k]);
  const kuyruk = (hepsi.kuyruk || []).length;
  const bugun = new Date().toDateString();
  const bek = S.filter(s => (s.cikti || []).length && !s.fatura && !s.iptal && ACIK(s.durum)).sort((a, b) => a.cikti[0].z - b.cikti[0].z);
  $('sC').textContent = S.filter(s => (s.cikti || []).some(c => new Date(c.z).toDateString() === bugun)).length;
  $('sB').textContent = bek.length;
  const kargo = S.filter(s => s.fatura && !s.iptal && /hazırlan|hazirlan/i.test(s.durum || '') && new Date(s.fatura.z).toDateString() !== bugun);
  if (kargo.length) { $('kargoK').hidden = false; $('kargo').innerHTML = kargo.slice(0, 6).map(s => `<div class="sat" data-url="${esc(s.url)}"><div><b>#${esc(s.no)}</b> ${esc(s.musteri || s.urun || '')}${s.kargo ? '<br><small style="color:#22633b">🚚 takip ' + esc(s.kargo.takip) + '</small>' : ''}</div><span>fatura ${gunSaat(s.fatura.z)}</span></div>`).join('') + (kargo.length > 6 ? `<div class="bos">… ve ${kargo.length - 6} sipariş daha</div>` : ''); }
  $('sY').textContent = S.filter(s => !(s.cikti || []).length && !s.fatura && !s.iptal && ACIK(s.durum) && !/onay bekliyor/i.test(s.durum || '')).length;
  let son = null; S.forEach(s => { const c = s.cikti || []; if (c.length && (!son || c[c.length - 1].z > son.z)) son = { s, z: c[c.length - 1].z }; });
  $('sonK').hidden = !son;
  if (son) { $('son').innerHTML = `<div class="sat" data-url="${esc(son.s.url)}"><div><b>#${esc(son.s.no)}</b> ${esc(son.s.musteri || son.s.urun || '')}</div><span>⎙ ${gunSaat(son.z)}</span></div>`; }
  $('bek').innerHTML = bek.length ? bek.slice(0, 7).map(s => `<div class="sat" data-url="${esc(s.url)}"><div><b>#${esc(s.no)}</b> ${esc(s.musteri || s.urun || '')}</div><span>⎙ ${gunSaat(s.cikti[0].z)}</span></div>`).join('') + (bek.length > 7 ? `<div class="bos">… ve ${bek.length - 7} sipariş daha</div>` : '') : '<div class="bos">Faturası kesilmemiş sipariş yok 🎉</div>';
  document.querySelectorAll('[data-url]').forEach(x => x.onclick = () => ac(x.dataset.url));
  const N = Object.keys(hepsi).filter(k => k.startsWith('n11:') && hepsi[k] && hepsi[k].acik).map(k => hepsi[k]);
  if (N.length) {
    const uy = N.filter(x => x.degisti).length;
    $('n11K').hidden = false;
    $('n11').innerHTML = uy ? `<div class="sat"><div style="color:#B3261E"><b>${uy} ürünün</b> N11 fiyatı güncellenmeli</div><span>${N.length} ürün</span></div>` : `<div class="sat"><div>✓ ${N.length} ürünün fiyatı güncel</div></div>`;
    $('n11K').onclick = () => chrome.tabs.create({ url: chrome.runtime.getURL('n11-liste.html') });
  }

  if (d.ok) {
    const k = await new Promise(r => chrome.runtime.sendMessage({ yol: '/kargo-ozet' }, x => { void chrome.runtime.lastError; r(x || { ok: false }); }));
    const o = k.ok && k.veri, a = o && o.okuma && (o.okuma.aras || o.okuma.dhl), dh = o && o.okuma && o.okuma.dhl;
    if (a) {
      const n = x => (x || []).length;
      $('kesK').hidden = false;
      $('kes').innerHTML = [['Aras', o.okuma.aras], ['DHL', dh]].filter(x => x[1]).map(([ad, x]) => `<div class="bos" style="text-align:left;padding:2px 0">${ad} son okuma: ${gunSaat(x.z)} · ${x.n} gönderi</div>`).join('') +
        [[n(o.girilecek), '✓ takip no girilecek', '#22633b'], [n(o.teslimYap), '📬 teslim edildi yapılacak', '#1d4ed8'], [n(o.kontrol), '? kontrol et', '#a0501a'], [n(o.eksik), '✗ kargo kaydı yok', '#B3261E']]
          .filter(x => x[0]).map(x => `<div class="sat"><div style="color:${x[2]}"><b>${x[0]}</b> ${x[1]}</div></div>`).join('');
    }
  }
  const nk = $('nk');
  if (d.ok) {
    nk.className = 'nk on'; $('bd').textContent = 'Programa bağlı';
    $('ba').textContent = 'Ensar Asistan ' + (d.veri && d.veri.surum || '') + (d.port && d.port !== 47321 ? ' · yedek kapı ' + d.port : '') + (kuyruk ? ' · ' + kuyruk + ' kayıt aktarılıyor' : ' · her şey kaydedildi');
  } else {
    nk.className = 'nk off'; $('bd').textContent = 'Program kapalı';
    $('ba').innerHTML = (kuyruk ? `<b style="display:inline">${kuyruk} kayıt</b> tarayıcıda tutuluyor, program açılınca aktarılacak. ` : 'Kayıtlar tarayıcıda tutulur. ') + 'Çift çıktı kilidi yine çalışır.';
    $('ba').parentElement.parentElement.classList.add('uyari');
    $('ac').textContent = 'Programı aç';
  }
}
$('ac').onclick = () => chrome.tabs.create({ url: 'ensarasistan://ac/siparis' });
$('yenile').onclick = ciz;
ciz();
