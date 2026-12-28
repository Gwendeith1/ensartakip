// Ensar Asistan uzantısı — sayfadaki betikten gelen bilgiyi bilgisayardaki programa (127.0.0.1) iletir.
// Program kapalıysa kayıt tarayıcıda tutulur (çift çıktı kilidi yine çalışır) ve program açılınca sırayla aktarılır.
try { importScripts('n11-hesap.js'); } catch (e) {}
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
// Aras/DHL panelindeki '#23250 · takip no girilecek' çipine tıklayınca: siparişi IdeaSoft'ta aç (zaten açıksa o sekmeye geç)
async function siparisAc(no) {
  no = String(no || '').replace(/\D/g, ''); if (!no) return { ok: false };
  let url = '';
  try { const v = await sunucu('/siparis?no=' + no); if (v && v.url && /^https:\/\/[^/]+\.myideasoft\.com\//.test(v.url)) url = v.url; } catch (e) {}
  if (!url) { try { const k = await al('s:' + no); if (k && k.url && /\.myideasoft\.com\//.test(k.url)) url = k.url; } catch (e) {} }
  let host = url ? new URL(url).host : '';
  if (!host) { try { const t = await chrome.tabs.query({ url: 'https://*.myideasoft.com/*' }); if (t.length) host = new URL(t[0].url).host; } catch (e) {} }
  if (!host) { try { host = (await al('ideasoftHost')) || ''; } catch (e) {} }
  if (!host) return { ok: false, hata: 'IdeaSoft adresi bilinmiyor: IdeaSoft panelini bir kez aç' };
  try { await chrome.storage.local.set({ ideasoftHost: host }); } catch (e) {}
  const hedef = 'https://' + host + '/panel/orders/edit/' + no;
  try {
    const acik = (await chrome.tabs.query({ url: 'https://' + host + '/panel/orders/edit/*' })).find(t => new RegExp('/orders/edit/' + no + '(?:[/?#]|$)').test(t.url));
    if (acik) { await chrome.tabs.update(acik.id, { active: true }); try { await chrome.windows.update(acik.windowId, { focused: true }); } catch (e) {} return { ok: true, sekme: 'mevcut' }; }
  } catch (e) {}
  await chrome.tabs.create({ url: hedef, active: true });
  return { ok: true, sekme: 'yeni' };
}
// simge penceresi: tarayıcıdaki kopyalar eskiyebilir (7 Aralık'ın siparişi 'dünden' diye çıkıyordu) → açık görünenleri programdan tazele
async function pencereVeri() {
  const r = { ok: false }; try { const d = await sunucu('/durum'); r.ok = true; r.surum = d.surum || ''; } catch (e) {}
  const oku = async () => { const h = await chrome.storage.local.get(null); return { h, S: Object.keys(h).filter(k => k.startsWith('s:')).map(k => h[k]).filter(s => s && s.no) }; };
  let v = await oku();
  if (r.ok) {
    const L = v.S.filter(s => !s.iptal && !/teslim|tamamlan|[iİ]ptal|[iİ]ade/i.test(s.durum || '')).map(s => s.no), yeni = {};
    try { for (let i = 0; i < L.length && i < 1000; i += 200) Object.assign(yeni, await sunucu('/siparisler?no=' + L.slice(i, i + 200).join(','))); await toptanSakla(yeni); const sil = L.filter(no => !yeni[no]).map(no => 's:' + no); if (sil.length) r.programdaYok = sil.map(k => k.slice(2)); v = await oku(); } catch (e) {}
    try { r.kargo = await sunucu('/kargo-ozet'); delete r.kargo.gonderiler; } catch (e) {}
    try { const t = await sunucu('/trendyol', { tur: 'ozet' }); r.trendyol = t && t.say || null; } catch (e) {}
  }
  r.siparisler = v.S; r.kuyruk = (v.h.kuyruk || []).length; r.host = v.h.ideasoftHost || '';
  r.n11 = Object.keys(v.h).filter(k => k.startsWith('n11:') && v.h[k] && v.h[k].acik).map(k => ({ degisti: !!v.h[k].degisti }));
  return r;
}
const ACIK = d => !/hazırlan|hazirlan|kargo|teslim|tamamlan|gönderil|gonderil|sevk|[iİ]ptal|[iİ]ade/i.test(d || '');
let simgeZ = null;
function simgeGuncelle() {
  clearTimeout(simgeZ);
  simgeZ = setTimeout(async () => {
    const hepsi = await chrome.storage.local.get(null);
    const n = Object.keys(hepsi).filter(k => k.startsWith('s:')).map(k => hepsi[k]).filter(s => (s.cikti || []).length && !s.fatura && !s.iptal && ACIK(s.durum) && (Date.now() - (s.son || 0) < 3 * 864e5 || Date.now() - Math.max(s.durumZ || 0, ...s.cikti.map(c => c.z || 0)) < 10 * 864e5)).length; // penceredeki 'taze' kuralı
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
  if (o.tur === 'not') { if (o.not !== undefined) { if (o.not !== s.not) delete s.notOk; s.not = o.not; } if (o.notOk !== undefined) s.notOk = o.notOk ? z : 0; }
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
    if (m && m.n11 === 'kontrol') { cevap(await n11Kontrol(true)); return; }
    if (m && m.tinymce) { cevap(await tinymceYaz(m.tinymce, gonderen)); return; }
    if (m && m.urunResim) { cevap(await urunResim(m.urunResim)); return; }
    if (m && m.urunPaket) { try { cevap({ ok: true, veri: await (await fetch(chrome.runtime.getURL('urun-paket.json'))).json() }); } catch (e) { cevap({ ok: false }); } return; }
    if (m && m.topluUrun) { cevap(await topluUrun(m.topluUrun, gonderen)); return; }
    if (m && m.topluBitti) { await topluKapat(); cevap({ ok: true }); return; }
    if (m && m.isKayit) { cevap(await isKayit(m)); return; }
    if (m && m.sipAc) { cevap(await siparisAc(m.sipAc)); return; }
    if (m && m.pencere) { cevap(await pencereVeri()); return; }
    const yol = String(m && m.yol || '');
    if (!/^\/(durum|siparis|liste|arama|kargo|kargo-ozet|api-kod|siparis-url|sira|trendyol)(\?|$)/.test(yol)) return cevap({ ok: false });
    // sipariş adresi açılınca: program (API açıksa IdeaSoft'tan) kaydı hemen verir; kayıt oluşturmaz, kuyruğa girmez
    if (yol === '/siparis-url') { try { const v = await sunucu('/siparis-url', m.govde || {}); if (v && v.no) await sakla(v); cevap({ ok: !!(v && v.no), veri: v && v.no ? v : null }); if (v && v.apiDegisti) duyur('kargo', gonderen && gonderen.tab && gonderen.tab.id); } catch (e) { cevap({ ok: false, hata: 'baglanti' }); } return; }
    if (yol === '/trendyol') { try { cevap({ ok: true, veri: await sunucu('/trendyol', m.govde || {}) }); } catch (e) { cevap({ ok: false, hata: String(e.message || 'baglanti') }); } return; }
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
      if (v && o.tur === 'not') duyur('ideasoft', gonderen && gonderen.tab && gonderen.tab.id);
    } catch (e) {
      const s = yerelIsle(await al('s:' + no), o); await sakla(s);
      const q = (await al('kuyruk')) || [];
      if (o.tur === 'cikti' || q.length < 300) { q.push(Object.assign({}, o, { yz: Date.now() })); await chrome.storage.local.set({ kuyruk: q }); }
      cevap({ ok: true, veri: s, yerel: true, bekleyen: q.length });
    }
  })();
  return true;
});

// Ürün Doldur: TinyMCE'nin kendi setContent'i yalnız sayfanın kendi dünyasında çalışır (yalnız kullanıcı Doldur'a basınca)
async function tinymceYaz(o, g) {
  if (!g || !g.tab || !/^https:\/\/[^/]+\.myideasoft\.com\//.test(g.url || '')) return { ok: false };
  try {
    const r = await chrome.scripting.executeScript({ target: { tabId: g.tab.id }, world: 'MAIN', args: [String(o.id || ''), String(o.html || '')], func: (id, h) => {
      const T = window.tinymce; if (!T) return { ok: false }; const L = T.get ? [].concat(T.get() || []) : T.editors || [], e = L.find(x => x.iframeElement && x.iframeElement.id === id); if (!e) return { ok: false };
      e.undoManager.transact(() => e.setContent(h)); e.setDirty(true); (e.dispatch || e.fire).call(e, 'input'); (e.dispatch || e.fire).call(e, 'change'); e.save(); (e.dispatch || e.fire).call(e, 'blur'); return { ok: true };
    } });
    return (r && r[0] && r[0].result) || { ok: false };
  } catch (e) { return { ok: false, hata: e.message }; }
}
// "İşimi kaydet" (is-kaydi.js): olaylar sırayla tek yerde toplanır; bitince özetlenip programa yollanır
let iskSira = Promise.resolve();
function isKayit(m) { const p = iskSira.then(() => isKayit2(m)).catch(() => ({ ok: false })); iskSira = p; return p; }
const ekranYolla = g => sunucu('/is-ekran', g).catch(() => ({ ok: false }));
async function isKayit2(m) {
  const d = (await al('isk')) || {};
  if (m.isKayit === 'basla') {
    if (d.acik) return { ok: true }; const z = Date.now(); let ekran = false; if (m.ekran) ekran = !!(await ekranYolla({ is: 'basla', bas: z })).ok;
    await chrome.storage.local.set({ iskOlay: [], isk: { acik: true, z, ekran, ekranYok: !!m.ekran && !ekran } }); return { ok: true, ekran };
  }
  if (m.isKayit === 'olay') {
    if (!d.acik) return { ok: false }; const o = m.olay, L = (await al('iskOlay')) || []; if (L.length < 8000) { L.push(o); await chrome.storage.local.set({ iskOlay: L }); }
    if (d.ekran) { const g = { is: /^(tik|alan|sayfa|yapistir|dosya|birak|not)$/.test(o.t) ? 'kare' : 'durum', neden: (o.t + ' ' + (o.ad || '')).trim(), gizli: o.y === '(gizli sayfa)' }; if (o.t === 'git') g.panelde = false; else if (o.t === 'don' || o.t === 'tik') g.panelde = true; if (o.t === 'git') g.gizli = false; ekranYolla(g); }
    return { ok: true };
  }
  if (m.isKayit === 'bitir') {
    if (!d.acik) return { ok: false };
    const L = ((await al('iskOlay')) || []).sort((a, b) => a.z - b.z), kayit = { bas: d.z, bit: m.z || Date.now(), surum: chrome.runtime.getManifest().version, olay: L }, ozet = isOzet(kayit); kayit.ozet = ozet;
    let ok = false, kare = 0; try { const v = await sunucu('/is-kaydi', kayit); ok = !!(v && v.ok); kare = v && v.kare || 0; } catch (e) {}
    await chrome.storage.local.set({ isk: { acik: false }, iskSon: ok ? null : kayit, iskOlay: [] });
    return { ok, kayit, ozet, kare, ekran: !!d.ekran };
  }
  return { ok: false };
}
// Süreler: iki olay arası zaman, o an açık olan ürüne ve sonraki olayın adımına yazılır. 10 dk'dan uzun boşluk mola sayılır.
// Ürün anahtarı o.u: ürün sayfasının numarası ya da 'yeni' (kaydedince numara alırsa aynı ürün sayılır). Ürün sayfası dışı = 'liste'.
function isOzet(k) {
  const T = {}, U = new Map(); let once = k.bas, u = '', disari = 0, liste = 0, mola = 0;
  const ek = (ad, sn) => { T[ad] = (T[ad] || 0) + sn; };
  for (const o of k.olay.concat({ z: k.bit, t: 'son' })) {
    let sn = Math.max(0, (o.z - once) / 1000); once = o.z; if (sn > 600) { mola += sn; sn = 0; }
    if (u) { const x = U.get(u); x.sn += sn; if (o.t === 'don') x.disari += sn; } else liste += sn;
    if (o.t === 'don') { disari += sn; ek('Başka sekmede / programda', sn); }
    else ek(o.t === 'sayfa' ? 'Sayfanın açılması' : o.t === 'dosya' || o.t === 'birak' ? 'Görsel / dosya yükleme' : /^(git|not|son)$/.test(o.t) ? 'Bakma / düşünme' : (o.alan || o.ad || 'Diğer'), sn);
    if (o.u !== undefined && o.u !== u && o.t !== 'don' && o.t !== 'git') {
      if (u === 'yeni' && o.u && o.u !== 'yeni' && !U.has(o.u)) { U.set(o.u, U.get('yeni')); U.delete('yeni'); } // yeni ürün kaydedildi, numara aldı
      u = o.u; if (u && !U.has(u)) U.set(u, { sn: 0, disari: 0, ad: '', kaydet: 0 });
    }
    if (u && o.un) U.get(u).ad = o.un;
    if (u && o.t === 'tik' && /^(değişiklikleri )?kaydet/i.test(o.ad || '')) U.get(u).kaydet++;
  }
  const L = [...U].map(([no, x]) => ({ no, ad: x.ad, sn: Math.round(x.sn), disari: Math.round(x.disari), kaydet: x.kaydet })).filter(x => x.sn >= 3), top = L.reduce((a, x) => a + x.sn, 0);
  return { sn: Math.round((k.bit - k.bas) / 1000 - mola), mola: Math.round(mola), urun: L.length, ort: L.length ? Math.round(top / L.length) : 0, liste: Math.round(liste), disari: Math.round(disari), urunler: L, en: Object.entries(T).filter(x => x[1] >= 1).sort((a, b) => b[1] - a[1]).slice(0, 6) };
}
// açık unutulan kayıt: 45 dk hiç olay yoksa kendiliğinden biter
chrome.alarms && chrome.alarms.onAlarm.addListener(async a => { if (a.name !== 'aktar') return; const d = await al('isk'); if (!d || !d.acik) return; const L = (await al('iskOlay')) || [], son = L.length ? L[L.length - 1].z : d.z; if (Date.now() - son > 45 * 60000) isKayit({ isKayit: 'bitir', z: son }); });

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
const SEKMELER = [[['icerik.js', 'gelistirici.js'], ['https://*.myideasoft.com/*'], false], [['kargo.js', 'gelistirici.js'], ['*://*.araskargo.com.tr/*', '*://*.dhlecommerce.com.tr/*'], true],
  [['n11-hesap.js', 'n11.js', 'gelistirici.js'], ['https://ensarshop.com/urun/*', 'https://www.ensarshop.com/urun/*'], false], [['n11-hesap.js', 'n11so.js', 'gelistirici.js'], ['https://so.n11.com/*'], false], [['trendyol.js', 'gelistirici.js'], ['https://partner.trendyol.com/*'], false], [['n11-hesap.js', 'urun-ideasoft.js', 'is-kaydi.js', 'urun-doldur.js'], ['https://*.myideasoft.com/*'], false]];
async function yenidenTak() {
  for (const [dosya, url, hepsi] of SEKMELER) {
    let sekmeler = []; try { sekmeler = await chrome.tabs.query({ url }); } catch (e) {}
    for (const t of sekmeler) { try { await chrome.scripting.executeScript({ target: { tabId: t.id, allFrames: hepsi }, files: dosya }); } catch (e) {} }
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

// N11'de açılan ürünlerin site fiyatını izle: ürün sayfasını (çerezsiz) okur, fiyat N11'de açıldığı günden farklıysa işaretler ve bildirir.
// Hiçbir yere yazmaz; yalnızca okur. Yeni N11 fiyatı aynı komisyon ve kargoyla hesaplanır.
chrome.alarms && chrome.alarms.create('n11fiyat', { periodInMinutes: 180, delayInMinutes: 2 });
chrome.alarms && chrome.alarms.onAlarm.addListener(a => { if (a.name === 'n11fiyat') n11Kontrol(false); });
let n11Suruyor = null;
function n11Kontrol(elle) {
  if (n11Suruyor) return n11Suruyor;
  n11Suruyor = (async () => {
    const E = globalThis.ENSAR_N11; if (!E) return { ok: false };
    const hepsi = await chrome.storage.local.get(null);
    const L = Object.keys(hepsi).filter(k => k.startsWith('n11:') && hepsi[k] && hepsi[k].acik && hepsi[k].url);
    let degisen = [], hata = 0;
    for (const k of L) {
      const x = hepsi[k];
      try {
        const r = await fetch(x.url, { credentials: 'omit', cache: 'no-store' });
        const f = r.ok ? E.fiyatHtml(await r.text()) : NaN;
        if (!(f > 0)) throw new Error(r.ok ? 'fiyat okunamadı' : 'sayfa ' + r.status);
        x.site = f; x.kontrol = { z: Date.now(), ok: true };
        if (Math.abs(f - x.acik.site) >= 0.01) {
          const y = E.hesap(f, x.acik.kargo, x.acik.kom);
          const yeniMi = !x.degisti || x.degisti.yeni !== f;
          x.degisti = { z: yeniMi ? Date.now() : x.degisti.z, eski: x.acik.site, yeni: f, yeniN11: y && y.n11, bildirildi: yeniMi ? false : x.degisti.bildirildi };
          if (!x.degisti.bildirildi) degisen.push(x);
        } else delete x.degisti;
      } catch (e) { hata++; x.kontrol = { z: Date.now(), ok: false, hata: String(e.message || e) }; }
      await chrome.storage.local.set({ [k]: x });
      await new Promise(r => setTimeout(r, 800));
    }
    await chrome.storage.local.set({ n11SonKontrol: Date.now() });
    if (degisen.length) {
      for (const x of degisen) { x.degisti.bildirildi = true; await chrome.storage.local.set({ ['n11:' + E.kodN(x.kod)]: x }); }
      try {
        chrome.notifications.create('n11-' + Date.now(), { type: 'basic', iconUrl: 'ikon128.png', title: 'N11 fiyatı güncellenmeli · ' + degisen.length + ' ürün',
          message: degisen.slice(0, 3).map(x => (x.ad || x.kod).slice(0, 38) + ': site ' + E.tl(x.degisti.eski) + ' → ' + E.tl(x.degisti.yeni) + ' · yeni N11 ' + E.tam(x.degisti.yeniN11)).join('\n') + (degisen.length > 3 ? '\n… ve ' + (degisen.length - 3) + ' ürün' : ''),
          priority: 2, requireInteraction: true });
      } catch (e) {}
    }
    return { ok: true, sayi: L.length, degisen: degisen.length, hata };
  })().finally(() => { n11Suruyor = null; });
  return n11Suruyor;
}
chrome.notifications && chrome.notifications.onClicked.addListener(id => { if (String(id).startsWith('n11-')) { chrome.tabs.create({ url: chrome.runtime.getURL('n11-liste.html') }); chrome.notifications.clear(id); } });

/* ——— Ürün Doldur: resim ve toplu açma ——— */
const RESIM_HOST = /(^|\.)bosch-(professional|diy)\.com$/;
// yalnız Bosch'un kendi sitesinden; adres verilmemişse kodun kendi sayfasında, dosya adında bu kod geçen resim aranır (benzer ürünün resmi alınmaz)
async function urunResim(o) {
  try {
    let url = String(o.url || ''); const kod = String(o.kod || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!url && o.bosch && /^[A-Z0-9]{10}$/.test(kod)) { const h = await (await fetch('https://www.bosch-professional.com/tr/tr/searchfrontend/?q=' + kod)).text(); url = ([...h.matchAll(/https:\/\/www\.bosch-professional\.com\/[^"' (,]*ocsmedia[^"' ),?]*\/full\/[^"' ),?]*/g)].map(x => x[0]).find(x => x.toUpperCase().includes(kod))) || ''; }
    if (!url || !/^https:/.test(url) || !RESIM_HOST.test(new URL(url).hostname)) return { ok: false };
    const r = await fetch(url), b = await r.blob(); if (!r.ok || !/^image\/(png|jpeg|webp)$/.test(b.type) || b.size < 1500 || b.size > 12e6) return { ok: false };
    const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return { ok: true, veri: btoa(s), tur: b.type };
  } catch (e) { return { ok: false, hata: e.message }; }
}
// Doldurma ayrı pencerede ve önde açık sekmede yapılır (arka sekmede Chrome sayfayı yavaşlatır); biten sekme kullanıcının penceresine taşınır.
let TP = null; // {ana, pencere, bos, eski}
async function topluPencere(g) {
  if (TP) { try { await chrome.windows.get(TP.pencere); return TP; } catch (e) { TP = null; return null; } }
  const ana = g.tab.windowId, w = await chrome.windows.get(ana), eski = w.state;
  const y = await chrome.windows.create({ url: 'about:blank', focused: false, type: 'normal', left: w.left, top: w.top, width: w.width, height: w.height });
  // kullanıcının penceresi biraz kısalır: altta görünen şerit sayesinde arkadaki pencere 'görünür' kalır, dolmaya devam eder
  await chrome.windows.update(ana, { state: 'normal' }); await chrome.windows.update(ana, { left: Math.max(0, w.left), top: Math.max(0, w.top), width: Math.min(w.width, 4000), height: Math.max(500, w.height - 110), focused: true });
  return TP = { ana, pencere: y.id, eski };
}
async function topluUrun(o, g) {
  if (!g || !g.tab || !/^https:\/\/[^/]+\.myideasoft\.com$/.test(o.kok || '') || !/^\d+$/.test(o.no || '')) return { ok: false };
  try {
    for (const s of await chrome.tabs.query({ url: o.kok + '/*' })) if (new RegExp('/products/edit/' + o.no + '(\\D|$)').test(s.url || '')) return { ok: true, acik: true }; // sekmesi açık: üstüne ikinci kez açma
    const ilk = !TP, P = await topluPencere(g); if (!P) return { ok: false, dur: !ilk };
    const t = await chrome.tabs.create({ windowId: P.pencere, url: o.kok + '/panel/products/edit/' + o.no, active: true }); let v = null; const z = Date.now();
    while (Date.now() - z < 60000) { await new Promise(r => setTimeout(r, 400)); try { v = await Promise.race([chrome.tabs.sendMessage(t.id, { ensarDoldur: o.kod }), new Promise(r => setTimeout(() => r({ ok: false, hata: 'süre doldu' }), 100000))]); if (v) break; } catch (e) { try { await chrome.tabs.get(t.id); } catch (x) { return { ok: false, hata: 'sekme kapandı' }; } } }
    try { await chrome.tabs.move(t.id, { windowId: P.ana, index: -1 }); } catch (e) {}
    return v || { ok: false, hata: 'yanıt yok' };
  } catch (e) { return { ok: false, hata: e.message }; }
}
async function topluKapat() { const P = TP; TP = null; if (!P) return; try { const l = await chrome.tabs.query({ windowId: P.pencere }); if (l.length === 1) await chrome.windows.remove(P.pencere); } catch (e) {} if (P.eski === 'maximized') try { await chrome.windows.update(P.ana, { state: 'maximized' }); } catch (e) {} }
