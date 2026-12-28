// Uzantı simgesine tıklayınca açılan pencere: yapılacak işler tek listede, satıra basınca siparişler açılır
const $ = id => document.getElementById(id);
const esc = t => String(t == null ? '' : t).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
const GUN = 86400000, bugunMu = z => new Date(z).toDateString() === new Date().toDateString();
const zaman = z => { if (!z) return ''; const d = new Date(z), s = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); return bugunMu(z) ? s : bugunMu(z + GUN) ? 'dün ' + s : d.getDate() + '.' + (d.getMonth() + 1) + ' ' + s; };
const ACIK = d => !/hazırlan|hazirlan|kargo|teslim|tamamlan|gönderil|gonderil|sevk|[iİ]ptal|[iİ]ade/i.test(d || '');
const OK = '<svg class="ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9.5 6 6 6-6 6"/></svg>';
// IdeaSoft'ta 3 gündür görülmemiş ve 10 gündür işlem yapılmamış siparişin durumu eskimiş olabilir: ayrı satırda gösterilir
const GORULDU = 3, ISLEM = 10;
let V = null, acik = '';
const yol = m => new Promise(r => chrome.runtime.sendMessage(m, x => { void chrome.runtime.lastError; r(x || null); }));
const sipAc = no => { yol({ sipAc: no }).then(r => { if (r && r.ok === false && r.hata) { $('uyari').hidden = false; $('uyari').textContent = r.hata; } else window.close(); }); };
const satir = (s, not) => `<button class="sat" data-no="${esc(s.no)}"><b>#${esc(s.no)}</b><span>${esc(s.musteri || s.alici || s.urun || '')}</span><small>${esc(not || '')}</small></button>`;

function isler() {
  const S = V.siparisler, M = {}; S.forEach(s => { M[s.no] = s; }); const yok = new Set(V.programdaYok || []), z = Date.now();
  // sipariş en son ne zaman görüldü/işlendi: eski kaydın durumu bilinmiyor demektir
  const islem = s => Math.max(s.durumZ || 0, s.ilk || 0, s.fatura ? s.fatura.z || 0 : 0, ...(s.cikti || []).map(c => c.z || 0)), taze = s => !yok.has(s.no) && (z - (s.son || 0) < GORULDU * GUN || z - islem(s) < ISLEM * GUN);
  const C = s => (s.cikti || []).length, K = V.kargo || {}, al = L => (L || []).map(no => M[no] || { no }), girS = new Set(K.girilecek || []);
  const kargosuz = S.filter(s => s.fatura && !s.iptal && /hazırlan|hazirlan/i.test(s.durum || '') && !bugunMu(s.fatura.z) && !girS.has(s.no));
  const gir = al(K.girilecek), eski = [...kargosuz, ...gir, ...S.filter(s => C(s) && !s.fatura && !s.iptal && ACIK(s.durum))].filter(s => s.ilk && !taze(s) && !yok.has(s.no)), T = V.trendyol || {};
  const L = [
    ['not', 'm', 'Notun var', S.filter(s => s.not && !s.notOk && !s.iptal && taze(s)), s => String(s.not).slice(0, 26)],
    ['yaz', 'm', 'Yazdırılmadı', S.filter(s => !C(s) && !s.fatura && !s.iptal && ACIK(s.durum) && !/onay bekliyor/i.test(s.durum || '') && taze(s)), s => zaman(s.ilk)],
    ['fat', 't', 'Fatura bekliyor', S.filter(s => C(s) && !s.fatura && !s.iptal && ACIK(s.durum) && taze(s)), s => 'çıktı ' + zaman(s.cikti[0].z)],
    ['kar', 'k', 'Kargoya verilmedi', kargosuz.filter(taze), s => 'fatura ' + zaman(s.fatura.z)],
    ['gir', 'y', 'Takip no girilecek', gir.filter(s => !s.ilk || taze(s)), s => s.kargo ? s.kargo.takip : ''],
    ['tes', 'y', 'Teslim Edildi yapılacak', al(K.teslimYap).filter(s => !girS.has(s.no)), s => s.kargo ? s.kargo.takip : ''],
    ['sor', 'k', 'Kargoda sorun var', al(K.sorunlu), s => s.kargo && s.kargo.sorun || ''],
    ['yan', 'k', 'Takip no başkasının', al(K.takipUyari), () => ''],
    ['vir', 't', 'Ziraat virmanı girilecek', al(K.virman).filter(s => s.fatura), s => s.tutar || ''],
    ['esk', '', 'Eskiden kalan, durumu belirsiz', eski, s => s.kargo ? 'takip ' + s.kargo.takip : s.fatura ? 'fatura ' + zaman(s.fatura.z) : 'çıktı ' + zaman(s.cikti[0].z)]
  ].filter(x => x[3].length);
  const D = [];
  if (T.gecikti || T.bugun) D.push(['k', T.gecikti ? T.gecikti + (T.bugun || 0) : T.bugun, 'Trendyol: ' + [T.gecikti && T.gecikti + ' gecikmiş', T.bugun && T.bugun + ' bugün gitmeli'].filter(Boolean).join(', '), 'https://partner.trendyol.com/orders/shipment-packages/processing']);
  if ((K.eslesmez || []).length) D.push(['t', K.eslesmez.length, 'Eşleşmeyen kargo, faturasına bak', 'ensarasistan://ac/siparis']);
  const n11 = V.n11.filter(x => x.degisti).length; if (n11) D.push(['t', n11, 'N11 fiyatı güncellenecek', chrome.runtime.getURL('n11-liste.html')]);
  return { L, D };
}
function ciz() {
  const q = $('ara').value.trim().toLocaleLowerCase('tr'), kap = $('liste'); if (!V) return;
  if (q) {
    const r = V.siparisler.filter(s => ('#' + s.no + ' ' + [s.musteri, s.alici, s.faturaAd, s.urun, s.ref].join(' ')).toLocaleLowerCase('tr').includes(q)).sort((a, b) => b.no - a.no).slice(0, 12);
    kap.innerHTML = r.map(s => satir(s, s.durum || '')).join('') || (/^#?\d{4,9}$/.test(q) ? `<button class="sat" data-no="${esc(q.replace('#', ''))}"><b>#${esc(q.replace('#', ''))}</b><span>IdeaSoft'ta aç</span></button>` : '<div class="bos">Bulunamadı</div>');
  } else {
    const { L, D } = isler();
    kap.innerHTML = D.map(([r, n, t, u]) => `<div class="gr ${r}"><button class="is" data-url="${esc(u)}"><b>${n}</b><span>${esc(t)}</span>${OK}</button></div>`).join('')
      + L.map(([k, r, t, l, f]) => `<div class="gr ${r} ${acik === k ? 'acik' : ''}"><button class="is" data-gr="${k}" aria-expanded="${acik === k}"><b>${l.length}</b><span>${t}</span>${OK}</button><div class="ic">${acik === k ? l.slice(0, 8).map(s => satir(s, f(s))).join('') + (k === 'esk' ? '<div class="daha">Günlerdir IdeaSoft\'ta görülmediler. Siparişi ya da listeyi açınca durumları tazelenir.</div>' : '') + (l.length > 8 ? `<div class="daha">${l.length - 8} sipariş daha, hepsi programda</div>` : '') : ''}</div></div>`).join('')
      || '<div class="bos">Bekleyen iş yok 🎉</div>';
  }
  kap.querySelectorAll('[data-no]').forEach(b => { b.onclick = () => sipAc(b.dataset.no); });
  kap.querySelectorAll('[data-url]').forEach(b => { b.onclick = () => chrome.tabs.create({ url: b.dataset.url }); });
  kap.querySelectorAll('[data-gr]').forEach(b => { b.onclick = () => { acik = acik === b.dataset.gr ? '' : b.dataset.gr; ciz(); const y = kap.querySelector(`[data-gr="${b.dataset.gr}"]`); if (y) y.focus(); }; });
}
async function yukle() {
  $('yenile').classList.add('don'); const v = await yol({ pencere: true }); $('yenile').classList.remove('don'); if (!v) { $('bd').textContent = 'Uzantı yanıt vermedi'; return; } V = v;
  $('bag').className = 'bag ' + (v.ok ? 'on' : 'off'); $('bd').textContent = v.ok ? 'Programa bağlı' : 'Program kapalı'; $('bag').title = 'Uzantı ' + chrome.runtime.getManifest().version + (v.surum ? ', program ' + v.surum : '');
  const uy = $('uyari'); uy.hidden = v.ok && !v.kuyruk; uy.textContent = v.ok ? v.kuyruk + ' kayıt programa aktarılıyor.' : (v.kuyruk ? v.kuyruk + ' kayıt tarayıcıda bekliyor, program açılınca aktarılır. ' : 'Sayılar son kayıttan. ') + 'Çift çıktı kilidi yine çalışır.';
  const c = v.siparisler.filter(s => (s.cikti || []).some(x => bugunMu(x.z))).length, f = v.siparisler.filter(s => s.fatura && bugunMu(s.fatura.z)).length;
  $('ozet').innerHTML = `<span>Bugün <b>${c}</b> çıktı</span><span><b>${f}</b> fatura</span>`; ciz();
}
$('ara').oninput = ciz; $('ara').onkeydown = e => { if (e.key === 'Enter') { const b = $('liste').querySelector('[data-no]'); if (b && $('ara').value.trim()) b.click(); } };
$('ac').onclick = () => chrome.tabs.create({ url: 'ensarasistan://ac/siparis' });
$('idea').onclick = () => { const s = V && V.siparisler.find(x => /^https:\/\/[^/]+\.myideasoft\.com\//.test(x.url || '')), h = V && V.host || (s && new URL(s.url).host); chrome.tabs.create({ url: h ? 'https://' + h + '/panel/orders' : 'https://www.myideasoft.com' }); };
$('yenile').onclick = yukle; yukle();
