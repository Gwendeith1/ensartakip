// Ensar Asistan uzantısı — sayfadaki betikten gelen bilgiyi bilgisayardaki programa (127.0.0.1) iletir.
// Program kapalıysa kayıt tarayıcıda tutulur (çift çıktı kilidi yine çalışır) ve program açılınca sırayla aktarılır.
const PORTLAR = [47321, 37321, 27321]; // program ilki doluysa sıradakini kullanır
let portSira = 0;
const FATURA_DURUM = /hazırlan|hazirlan|kargo|teslim|tamamlan|gönderil|gonderil|sevk/i, IPTAL_DURUM = /[iİ]ptal|[iİ]ade/i;
const al = async k => (await chrome.storage.local.get(k))[k];
const saat = z => { const d = new Date(z); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };

async function sunucu(yol, govde) {
  let hata;
  for (let d = 0; d < PORTLAR.length; d++) {
    const i = (portSira + d) % PORTLAR.length;
    try {
      const iptal = new AbortController(), zs = setTimeout(() => iptal.abort(), 2500);
      const r = await fetch('http://127.0.0.1:' + PORTLAR[i] + yol, Object.assign({ signal: iptal.signal }, govde ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(govde) } : {})).finally(() => clearTimeout(zs));
      if (r.status === 404 && (yol === '/liste' || yol === '/kargo')) throw new Error('eski program');
      if (r.status === 403 && yol === '/durum') { portSira = i; return { ok: true, eski: true }; } // eski program: açık ama okuma isteğine izin vermiyor
      if (!r.ok) throw new Error('durum ' + r.status);
      portSira = i; return await r.json();
    } catch (e) { hata = e; if (String(e.message).startsWith('durum') || e.message === 'eski program') throw e; }
  }
  throw hata || new Error('baglanti');
}
const ACIK = d => !/hazırlan|hazirlan|kargo|teslim|tamamlan|gönderil|gonderil|sevk|[iİ]ptal|[iİ]ade/i.test(d || '');
let simgeZ = null;
function simgeGuncelle() {
  clearTimeout(simgeZ);
  simgeZ = setTimeout(async () => {
    const hepsi = await chrome.storage.local.get(null);
    const n = Object.keys(hepsi).filter(k => k.startsWith('s:')).map(k => hepsi[k]).filter(s => (s.cikti || []).length && !s.fatura && !s.iptal && ACIK(s.durum)).length;
    try { await chrome.action.setBadgeBackgroundColor({ color: '#E8833A' }); await chrome.action.setBadgeText({ text: n ? String(n) : '' }); await chrome.action.setTitle({ title: 'Ensar Asistan – Sipariş Takibi' + (n ? ' · ' + n + ' sipariş fatura bekliyor' : '') }); } catch (e) {}
  }, 300);
}
async function sakla(s) { if (s && s.no) { await chrome.storage.local.set({ ['s:' + s.no]: s }); simgeGuncelle(); } }
// çok kaydı tek seferde yaz (liste sayfası: satır satır yazmak etiketleri geciktiriyordu)
async function toptanSakla(v) { const o = {}; for (const k in v) if (v[k] && v[k].no) o['s:' + v[k].no] = v[k]; if (Object.keys(o).length) { await chrome.storage.local.set(o); simgeGuncelle(); } }
chrome.runtime.onStartup && chrome.runtime.onStartup.addListener(simgeGuncelle);
chrome.runtime.onInstalled && chrome.runtime.onInstalled.addListener(simgeGuncelle);

// program kapalıyken programın yapacağını burada yap (aynı kurallar)
function yerelIsle(s, o) {
  const z = Date.now();
  s = s || { no: o.no, ilk: z, cikti: [], durumlar: [] };
  for (const k of ['ref', 'tarih', 'tutar', 'urun', 'url', 'musteri', 'telefon', 'alici', 'il']) if (o[k]) s[k] = o[k];
  s.son = z;
  if (o.tur === 'cikti') { s.cikti = (s.cikti || []).concat({ z, b: o.buton || '' }).slice(-20); }
  if (o.tur === 'fatura' && !s.fatura) { s.fatura = { z, el: true }; delete s.faturaSor; }
  if (o.durum && o.durum !== s.durum) {
    s.durumlar = (s.durumlar || []).concat({ z, d: o.durum }).slice(-20);
    if (FATURA_DURUM.test(o.durum) && !s.fatura) s.fatura = { z, d: o.durum, oto: true, ilkGorus: !s.durum };
    if (IPTAL_DURUM.test(o.durum)) s.iptal = z; else delete s.iptal;
    s.durum = o.durum;
  }
  return s;
}

let aktariliyor = null;
function kuyrukAktar() {
  if (aktariliyor) return aktariliyor;
  aktariliyor = (async () => {
    const q = (await al('kuyruk')) || [];
    while (q.length) {
      const o = q[0];
      // program kapalıyken alınan çıktının gerçek saatini düğme adına ekle
      const gonderilen = Object.assign({}, o);
      if (o.tur === 'cikti' && o.yz) { const k = String(o.buton || '').toLocaleLowerCase('tr'); gonderilen.buton = (k.includes('kargo') ? 'Kargo bilgisi' : k.includes('detay') ? 'Sipariş detayı' : k.includes('fatura') ? 'Fatura çıktısı' : 'Çıktı') + ' · ' + saat(o.yz) + ' (program kapalıyken)'; }
      try { await sakla(await sunucu('/siparis', gonderilen)); q.shift(); await chrome.storage.local.set({ kuyruk: q }); }
      catch (e) { break; }
    }
    return q.length;
  })().finally(() => { aktariliyor = null; });
  return aktariliyor;
}

// bir sekmede kayıt değişince diğer sekmeler beklemeden tazelensin (Aras/DHL raporu ↔ IdeaSoft listesi)
const DUYUR_SON = {}, LISTE_DURUM = {};
function duyur(hedef, haric) { clearTimeout(DUYUR_SON[hedef]); DUYUR_SON[hedef] = setTimeout(() => duyur2(hedef, haric), 500); } // art arda gelenler birleşir, hiçbiri düşmez
async function duyur2(hedef, haric) {
  const url = hedef === 'ideasoft' ? ['https://*.myideasoft.com/*', 'https://127.0.0.1:8443/*'] : ['*://*.araskargo.com.tr/*', '*://*.dhlecommerce.com.tr/*'];
  let l = []; try { l = await chrome.tabs.query({ url }); } catch (e) {}
  for (const t of l) if (t.id !== haric) { try { chrome.tabs.sendMessage(t.id, { ensarTazele: hedef }, () => void chrome.runtime.lastError); } catch (e) {} }
}
chrome.runtime.onMessage.addListener((m, gonderen, cevap) => {
  (async () => {
    const yol = String(m && m.yol || '');
    if (!/^\/(durum|siparis|liste|arama|kargo|kargo-ozet|api-kod|siparis-url)(\?|$)/.test(yol)) return cevap({ ok: false });
    // sipariş adresi açılınca: program (API açıksa IdeaSoft'tan) kaydı hemen verir; kayıt oluşturmaz, kuyruğa girmez
    if (yol === '/siparis-url') { try { const v = await sunucu('/siparis-url', m.govde || {}); if (v && v.no) await sakla(v); cevap({ ok: !!(v && v.no), veri: v && v.no ? v : null }); if (v && v.apiDegisti) duyur('kargo', gonderen && gonderen.tab && gonderen.tab.id); } catch (e) { cevap({ ok: false, hata: 'baglanti' }); } return; }
    if (yol === '/api-kod') { try { const v = await sunucu('/api-kod', m.govde || {}); cevap({ ok: true, veri: v }); } catch (e) { cevap({ ok: false, hata: 'baglanti' }); } return; }
    if (yol === '/kargo') { try { const v = await sunucu('/kargo', m.govde || {}); cevap({ ok: true, veri: v }); duyur('ideasoft', gonderen && gonderen.tab && gonderen.tab.id); } catch (e) { cevap({ ok: false, hata: String(e.message || 'baglanti') }); } return; }
    if (yol === '/arama') { try { const v = await sunucu('/arama', m.govde || {}); await sakla(v); cevap({ ok: !!v, veri: v }); } catch (e) { cevap({ ok: false, hata: 'baglanti' }); } return; }
    if (yol === '/liste') {
      const satirlar = (m.govde && m.govde.satirlar || []).filter(x => x && x.no);
      try { await kuyrukAktar(); const v = await sunucu('/liste', { satirlar, uz: m.govde.uz || '', host: String(m.govde.host || (gonderen && gonderen.url ? new URL(gonderen.url).hostname : '')) }); if (!v || v.yok) return cevap({ ok: true, veri: {} }); cevap({ ok: true, veri: v }); if (satirlar.some(x => LISTE_DURUM[x.no] !== undefined && LISTE_DURUM[x.no] !== x.durum)) duyur('kargo'); satirlar.forEach(x => { LISTE_DURUM[x.no] = x.durum; }); toptanSakla(v).catch(() => {}); return; }
      catch (e) { /* program kapalı: yalnızca tarayıcıdaki kayıtlarla etiketle */ }
      const anahtarlar = satirlar.map(x => 's:' + String(x.no).replace(/\D/g, ''));
      const yerel = await chrome.storage.local.get(anahtarlar), sonuc = {};
      for (const k in yerel) sonuc[k.slice(2)] = yerel[k];
      return cevap({ ok: true, veri: sonuc });
    }
    if (!m.govde) { try { const v = await sunucu(yol); if (yol === '/durum') await kuyrukAktar(); cevap({ ok: true, veri: v, port: PORTLAR[portSira] }); } catch (e) { cevap({ ok: false, hata: 'baglanti' }); } return; }
    const o = m.govde, no = String(o.no || '').replace(/\D/g, '');
    if (!no) return cevap({ ok: false });
    o.no = no;
    try {
      const kalan = await kuyrukAktar();
      if (kalan) throw new Error('kuyruk dolu');
      const once = await al('s:' + no);
      const v = await sunucu(yol, o); await sakla(v);
      cevap({ ok: true, veri: v });
      // yalnızca gerçekten bir şey değiştiyse duyur (görüş tekrarları sekmeler arasında döngü kurmasın)
      if (v && ((o.tur && o.tur !== 'gorus') || !once || once.durum !== v.durum || once.takipGirili !== v.takipGirili)) duyur('kargo', gonderen && gonderen.tab && gonderen.tab.id);
    } catch (e) {
      const s = yerelIsle(await al('s:' + no), o); await sakla(s);
      const q = (await al('kuyruk')) || [];
      if (o.tur === 'cikti' || q.length < 300) { q.push(Object.assign({}, o, { yz: Date.now() })); await chrome.storage.local.set({ kuyruk: q }); }
      cevap({ ok: true, veri: s, yerel: true, bekleyen: q.length });
    }
  })();
  return true;
});

// ara ara bekleyenleri aktarmayı dene; 60 günden eski yerel kayıtları temizle
chrome.alarms && chrome.alarms.create('aktar', { periodInMinutes: 1 });
// Program uzantı klasörüne yeni dosyaları yazdıysa (diskteki manifest sürümü farklıysa) uzantı kendini yeniler
async function surumDenetle() {
  try {
    const disk = await (await fetch(chrome.runtime.getURL('manifest.json'), { cache: 'no-store' })).json();
    if (disk.version && disk.version !== chrome.runtime.getManifest().version) chrome.runtime.reload();
  } catch (e) {}
}
chrome.runtime.onStartup && chrome.runtime.onStartup.addListener(surumDenetle);
surumDenetle();
// Güncellemeden (yeniden yüklemeden) sonra açık sekmelerdeki eski betik kopar: yenisini kendimiz takalım, F5 gerekmesin
const SEKMELER = [['icerik.js', ['https://*.myideasoft.com/*'], false], ['kargo.js', ['*://*.araskargo.com.tr/*', '*://*.dhlecommerce.com.tr/*'], true]];
async function yenidenTak() {
  for (const [dosya, url, hepsi] of SEKMELER) {
    let sekmeler = []; try { sekmeler = await chrome.tabs.query({ url }); } catch (e) {}
    for (const t of sekmeler) { try { await chrome.scripting.executeScript({ target: { tabId: t.id, allFrames: hepsi }, files: [dosya] }); } catch (e) {} }
  }
}
chrome.runtime.onInstalled && chrome.runtime.onInstalled.addListener(d => { if (d.reason === 'update' || d.reason === 'install') yenidenTak(); });
// yedek: servis çalışanı her başladığında sürüm değişmişse de tak (onInstalled kaçarsa)
(async () => { try { const v = chrome.runtime.getManifest().version; if ((await al('takilanSurum')) !== v) { await chrome.storage.local.set({ takilanSurum: v }); await yenidenTak(); } } catch (e) {} })();
chrome.alarms && chrome.alarms.onAlarm.addListener(async a => {
  if (a.name !== 'aktar') return;
  await surumDenetle();
  await kuyrukAktar();
  if (Date.now() - ((await al('sonTemizlik')) || 0) < 6 * 3600000) return; // eski kayıt temizliği günde birkaç kez yeter
  await chrome.storage.local.set({ sonTemizlik: Date.now() });
  const hepsi = await chrome.storage.local.get(null), sinir = Date.now() - 60 * 86400000;
  const sil = Object.keys(hepsi).filter(k => k.startsWith('s:') && (hepsi[k].son || 0) < sinir);
  if (sil.length) await chrome.storage.local.remove(sil);
});
