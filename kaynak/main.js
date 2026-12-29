// Ensar Asistan - masaüstü programı (Electron ana süreç)
// Not: iç adlar (exe adı, userData klasörü 'Ensar Is Takip', kayıt klasörü, AUMID) bilerek eski hâlinde; değiştirilirse kullanıcının ayarları ve kayıtları kopar.
'use strict';
const { app, BrowserWindow, Tray, Menu, Notification, ipcMain, clipboard, nativeImage, shell, dialog, powerMonitor, globalShortcut, screen, net, desktopCapturer } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const http = require('http');

const AUMID = 'com.ensarmakina.istakip';
const UYGULAMA_ADI = 'Ensar Asistan';
app.setName('Ensar Is Takip');
if (process.platform === 'win32') app.setAppUserModelId(AUMID);

const TEST = process.env.ENSAR_TEST === '1';
if (!TEST && !app.requestSingleInstanceLock()) { app.quit(); process.exit(0); }

/* ---------------- ayarlar ---------------- */
const AYAR_YOL = () => path.join(app.getPath('userData'), 'ayar.json');
let ayar = { klasor: '', panoIzle: true, acilistaBaslat: true, acilistaGoster: true, chromeAc: true, gizlemeBildirildi: false, kisayolTus: 'Control+Shift+K', notTus: 'Control+Shift+Y', gorevTus: 'Control+Shift+G' };
function ayarYukle() {
  try { Object.assign(ayar, JSON.parse(fs.readFileSync(AYAR_YOL(), 'utf8'))); } catch (e) {}
  if (!ayar.klasor) ayar.klasor = TEST ? path.join(app.getPath('temp'), 'ensar-test') : path.join(app.getPath('documents'), 'Ensar Is Takip');
}
function ayarKaydet() { try { fs.mkdirSync(path.dirname(AYAR_YOL()), { recursive: true }); fs.writeFileSync(AYAR_YOL(), JSON.stringify(ayar, null, 2)); } catch (e) {} }
function klasor(alt) { const k = alt ? path.join(ayar.klasor, alt) : ayar.klasor; fs.mkdirSync(k, { recursive: true }); return k; }
function guvenliAd(ad) { return String(ad).replace(/[^a-zA-Z0-9._-]/g, ''); }
function bugun() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function atomikYaz(dosya, icerik) { const gecici = dosya + '.tmp'; fs.writeFileSync(gecici, icerik); fs.renameSync(gecici, dosya); }

/* ---------------- arayüz sürümü / güncelleme ---------------- */
const YERLESIK = path.join(__dirname, 'app', 'index.html');
const YAMA_YOL = () => path.join(app.getPath('userData'), 'arayuz', 'index.html');
function surumOku(html) { const m = /<meta\s+name="ensar-surum"\s+content="([\d.]+)"/.exec(html || ''); return m ? m[1] : '0'; }
function surumKarsilastir(a, b) { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; }
function arayuz() {
  const yerlesik = { yol: YERLESIK, surum: surumOku(fs.readFileSync(YERLESIK, 'utf8')) };
  try {
    const y = fs.readFileSync(YAMA_YOL(), 'utf8');
    const s = surumOku(y);
    if (surumKarsilastir(s, yerlesik.surum) > 0) return { yol: YAMA_YOL(), surum: s, yama: true };
  } catch (e) {}
  return yerlesik;
}
// Linkler: varsayılan tarayıcı yerine Chrome'da aç (IdeaSoft'ta uzantı Chrome'da kurulu). Chrome yoksa varsayılan tarayıcı.
function chromeYolu() {
  if (process.platform !== 'win32') return '';
  const e = process.env, adaylar = [e.LOCALAPPDATA, e.PROGRAMFILES, e['PROGRAMFILES(X86)'], e.ProgramW6432].filter(Boolean).map(k => path.join(k, 'Google', 'Chrome', 'Application', 'chrome.exe'));
  return adaylar.find(f => { try { return fs.existsSync(f); } catch (x) { return false; } }) || '';
}
function disAc(url) {
  url = String(url || '');
  if (!/^https?:\/\//i.test(url)) { if (/^mailto:/i.test(url)) shell.openExternal(url); return; }
  if (TEST) console.log('DIS-AC', url);
  const c = ayar.chromeAc !== false && chromeYolu();
  if (c) { try { require('child_process').spawn(c, [url], { detached: true, stdio: 'ignore' }).unref(); return; } catch (x) {} }
  shell.openExternal(url);
}
function hataGoster(m) { if (TEST) { console.log('HATA-KUTUSU', m); return; } dialog.showMessageBox(pencere, { type: 'error', title: UYGULAMA_ADI, message: m }); }
const YAMA_KLASOR = () => path.join(app.getPath('userData'), 'arayuz');
function arayuzDosya(ad) {
  const a = arayuz();
  if (a.yama) { const y = path.join(YAMA_KLASOR(), ad); if (fs.existsSync(y)) return y; }
  return path.join(__dirname, 'app', ad);
}
function paketOku(dosya) {
  const ham = fs.readFileSync(dosya, 'utf8');
  if (ham.trimStart().startsWith('{')) {
    const p = JSON.parse(ham);
    if (p.tur !== 'ensar-arayuz' || !p.dosyalar || !p.dosyalar['index.html']) throw new Error('gecersiz');
    return p.dosyalar;
  }
  return { 'index.html': ham };
}
async function yamaUygula(dosya, sessiz, otomatik) {
  if (TEST) console.log('YAMA-BASLA', dosya);
  let dosyalar;
  try { dosyalar = paketOku(dosya); } catch (e) { hataGoster('Güncelleme dosyası okunamadı ya da geçerli bir Ensar Asistan güncellemesi değil.'); return { ok: false }; }
  const html = dosyalar['index.html'];
  const yeni = surumOku(html);
  if (yeni === '0' || !html.includes('ensar_isler_v2') || !html.includes('<html')) { hataGoster('Bu dosya geçerli bir Ensar Asistan güncellemesi değil.'); return { ok: false }; }
  const mevcut = arayuz().surum;
  if (surumKarsilastir(yeni, mevcut) <= 0) {
    if (TEST) console.log('ZATEN-GUNCEL', mevcut, yeni);
    else if (!sessiz) dialog.showMessageBox(pencere, { type: 'info', title: UYGULAMA_ADI, message: `Program zaten güncel (sürüm ${mevcut}).`, detail: `Seçilen güncelleme: ${yeni}` });
    return { ok: false, guncel: true };
  }
  fs.mkdirSync(YAMA_KLASOR(), { recursive: true });
  for (const f of fs.readdirSync(YAMA_KLASOR())) { if (!dosyalar[f]) { try { fs.unlinkSync(path.join(YAMA_KLASOR(), f)); } catch (e) {} } }
  for (const [ad, icerik] of Object.entries(dosyalar)) atomikYaz(path.join(YAMA_KLASOR(), guvenliAd(ad)), icerik);
  if (!otomatik) { ayar.yenilik = { surum: yeni, notlar: [] }; ayarKaydet(); }
  if (hizliPencere && !hizliPencere.isDestroyed()) { hizliPencere.destroy(); hizliPencere = null; }
  if (notPencere && !notPencere.isDestroyed()) { notPencere.destroy(); notPencere = null; }
  if (gorevPencere && !gorevPencere.isDestroyed()) { gorevPencere.destroy(); gorevPencere = null; }
  uzantiYaz();
  if (pencere) { pencere.loadFile(YAMA_YOL()); pencereGoster(); }
  return { ok: true, surum: yeni };
}

/* ---------------- otomatik güncelleme ---------------- */
const GUNCELLEME_URL = process.env.ENSAR_GUNCELLEME_URL || 'https://raw.githubusercontent.com/Gwendeith1/ensartakip/main/guncelleme/guncelleme.json';
let gDurum = { durum: 'yok' }, gDosya = null, gKontrolde = false;
function gYay(o) { gDurum = Object.assign({}, gDurum, o); if (pencere && !pencere.isDestroyed()) pencere.webContents.send('guncelleme-durum', gDurum); tepsiMenu(); }
async function getir(url) {
  const r = await net.fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store', headers: { 'Cache-Control': 'no-cache' } });
  if (!r.ok) throw new Error('Sunucu yanıtı: ' + r.status);
  return r;
}
// sürüm bilgisi: önce GitHub API (önbelleksiz, yayından hemen sonra doğru), olmazsa raw (5 dk önbellekli; ?t= işaretini yok sayar)
const GUNCELLEME_API = 'https://api.github.com/repos/Gwendeith1/ensartakip/contents/guncelleme/guncelleme.json?ref=main';
async function guncellemeBilgi() {
  if (!process.env.ENSAR_GUNCELLEME_URL) {
    try {
      const r = await net.fetch(GUNCELLEME_API, { cache: 'no-store', headers: { 'Accept': 'application/vnd.github.raw+json', 'User-Agent': 'Ensar-Asistan', 'Cache-Control': 'no-cache' } });
      if (r.ok) { const b = await r.json(); if (b && b.surum) return b; }
    } catch (e) {}
  }
  return (await getir(GUNCELLEME_URL)).json();
}
async function indir(url, hedef, boyut, ilerle) {
  const r = await getir(url);
  const toplam = +r.headers.get('content-length') || boyut || 0;
  const okuyucu = r.body.getReader(); const parcalar = []; let alinan = 0, son = -1;
  for (;;) {
    const { done, value } = await okuyucu.read();
    if (done) break;
    parcalar.push(Buffer.from(value)); alinan += value.length;
    if (toplam) { const y = Math.min(99, Math.floor(alinan * 100 / toplam)); if (y !== son) { son = y; ilerle(y); } }
  }
  const tampon = Buffer.concat(parcalar);
  fs.writeFileSync(hedef, tampon);
  return tampon;
}
// "Yeni sürüm hazır" Windows bildirimi: "Şimdi güncelle" düğmesi doğrudan kurar (arayüz önce kayıtları yazar), gövdeye tıklamak ayrıntıyı açar
function guncellemeBildir() {
  if (gDurum.durum !== 'hazir' && gDurum.durum !== 'var') return;
  const tam = gDurum.tur === 'tam';
  bildir({ baslik: (gDurum.durum === 'var' ? 'Yeni sürüm var: ' : 'Yeni sürüm hazır: ') + (gDurum.surum || ''), metin: [(gDurum.notlar || []).slice(0, 2).map(n => '• ' + n.metin).join('\n'), tam ? 'Program kapanıp yeni sürümle açılır; kayıtların etkilenmez.' : 'Birkaç saniye sürer; kayıtların etkilenmez.'].filter(Boolean).join('\n'), gid: 'guncelleme', kalici: true, eylemler: ['guncelle'] });
}
// Denetim yalnızca sürüm bilgisini okur (küçük JSON). Yeni sürüm varsa "var" durumuna geçer ve sol menüde "Güncelle" düğmesi çıkar;
// indirme kullanıcı basınca (ya da Ayarlar'dan elle denetimde / bildirimdeki "Şimdi güncelle" ile) başlar.
let gBilgi = null;
// Zorunlu güncelleme: 60 sn geri sayım, bir kez 10 dk ertelenebilir. Arayüz kayıtları yazıp kurar; yanıt vermezse program kendisi kurar.
const ZR = { zaman: null, ertelendi: '' };
function zorunluBaslat(sn) {
  if (gDurum.durum !== 'hazir') return; clearTimeout(ZR.zaman);
  const kayitta = EK.acik; if (kayitta) sn = Math.max(sn, 600); // iş kaydı sürüyorsa yarıda kesme
  gYay({ zorunlu: Date.now() + sn * 1000, ertelenebilir: ZR.ertelendi !== gDurum.surum });
  if (sn <= 60) bildir({ baslik: 'Önemli güncelleme: ' + gDurum.surum, metin: sn + ' saniye içinde kendiliğinden yüklenecek. Kayıtların etkilenmez.', gid: 'guncelleme', eylemler: ['guncelle'] });
  ZR.zaman = setTimeout(() => {
    if (gDurum.durum !== 'hazir') return;
    if (sn > 60) return zorunluBaslat(60);
    if (pencere) pencere.webContents.send('guncelleme-zorla');
    ZR.zaman = setTimeout(() => { if (gDurum.durum === 'hazir') guncellemeUygula(); }, 8000);
  }, sn * 1000);
}
function zorunluErtele() { if (!gDurum.zorunlu || ZR.ertelendi === gDurum.surum) return false; ZR.ertelendi = gDurum.surum; zorunluBaslat(600); return true; }
async function guncellemeKontrol(elle) {
  if (gKontrolde) return gDurum;
  if (gDurum.durum === 'hazir' && gDurum.zorunlu) { if (Date.now() - gDurum.zorunlu > 60000) zorunluBaslat(60); return gDurum; }
  if (gDurum.durum === 'hazir') { if (elle || Date.now() - (gDurum.ertelendi || 0) > 4 * 3600e3) { gYay({ goster: Date.now() }); if (!elle) guncellemeBildir(); } return gDurum; }
  gKontrolde = true;
  const onceVar = gDurum.durum === 'var';
  if (!onceVar) gYay({ durum: 'kontrol', hata: '' });
  try {
    const bilgi = await guncellemeBilgi();
    const mevcut = arayuz().surum;
    if (!bilgi.surum || surumKarsilastir(bilgi.surum, mevcut) <= 0) { gBilgi = null; gYay({ durum: 'guncel', surum: mevcut, kontrol: Date.now() }); return gDurum; }
    const tam = surumKarsilastir(bilgi.programSurum || '0', app.getVersion()) > 0;
    const paket = tam ? bilgi.kurulum : bilgi.arayuz;
    if (global.ensarKurtar && global.ensarKurtar.bozuk(tam ? bilgi.programSurum : bilgi.surum)) { gBilgi = null; gYay({ durum: 'guncel', surum: mevcut, kontrol: Date.now() }); return gDurum; } // bu bilgisayarda açılamamıştı, düzeltilmişini bekle
    if (!paket || !paket.url) throw new Error('Güncelleme dosyası bulunamadı');
    gBilgi = bilgi;
    if (!elle) {
      const yeniSurum = !onceVar || gDurum.surum !== bilgi.surum;
      gYay({ durum: 'var', surum: bilgi.surum, tarih: bilgi.tarih || '', notlar: bilgi.notlar || [], tur: tam ? 'tam' : 'arayuz', boyut: paket.boyut || 0, yuzde: 0, kontrol: Date.now(), hata: '' });
      // zorunlu: guncelleme.json'daki 'zorunlu' sürümünden eskiyse düğme beklemeden indirir ve geri sayımla kurar
      if (bilgi.zorunlu && surumKarsilastir(mevcut, bilgi.zorunlu) < 0) { await guncellemeIndirIc(bilgi); zorunluBaslat(60); }
      else if (yeniSurum) guncellemeBildir();
      return gDurum;
    }
    await guncellemeIndirIc(bilgi);
  } catch (e) {
    gYay({ durum: onceVar && gBilgi ? 'var' : 'hata', hata: String(e && e.message || e), kontrol: Date.now() });
  } finally { gKontrolde = false; }
  return gDurum;
}
async function guncellemeIndirIc(bilgi) {
  const tam = surumKarsilastir(bilgi.programSurum || '0', app.getVersion()) > 0;
  const paket = tam ? bilgi.kurulum : bilgi.arayuz;
  gYay({ durum: 'indiriliyor', surum: bilgi.surum, tarih: bilgi.tarih || '', notlar: bilgi.notlar || [], tur: tam ? 'tam' : 'arayuz', boyut: paket.boyut || 0, yuzde: 0, kontrol: Date.now(), hata: '' });
  const hedef = path.join(app.getPath('temp'), 'ensar-guncelleme-' + bilgi.surum + (tam ? '.exe' : '.ensar'));
  const tampon = await indir(paket.url, hedef, paket.boyut, y => gYay({ yuzde: y }));
  const ozet = crypto.createHash('sha256').update(tampon).digest('hex');
  if (paket.sha256 && ozet !== String(paket.sha256).toLowerCase()) throw new Error('İndirilen dosya doğrulanamadı, daha sonra tekrar denenecek');
  gDosya = hedef;
  gYay({ durum: 'hazir', yuzde: 100, goster: 0 });
}
// sol menüdeki "Güncelle" düğmesi: bulunan sürümü indirir (bilgi yoksa baştan denetler)
async function guncellemeIndir() {
  if (gKontrolde) return gDurum;
  if (gDurum.durum !== 'var' || !gBilgi) return guncellemeKontrol(true);
  gKontrolde = true;
  try { await guncellemeIndirIc(gBilgi); }
  catch (e) { gYay({ durum: 'var', hata: String(e && e.message || e) }); }
  finally { gKontrolde = false; }
  return gDurum;
}
async function guncellemeUygula() {
  clearTimeout(ZR.zaman);
  if (gDurum.durum !== 'hazir' || !gDosya || !fs.existsSync(gDosya)) return { ok: false };
  ayar.yenilik = { surum: gDurum.surum, notlar: gDurum.notlar || [] }; ayarKaydet();
  if (gDurum.tur === 'arayuz') {
    const r = await yamaUygula(gDosya, true, true);
    if (r.ok) gYay({ durum: 'guncel', surum: gDurum.surum, goster: 0, zorunlu: 0 });
    return r;
  }
  gYay({ durum: 'kuruluyor' });
  require('child_process').spawn(gDosya, ['/S'], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  app.cikiliyor = app.kuruluyor = true; setTimeout(() => app.quit(), 400);
  return { ok: true };
}

/* ---------------- pencere & tepsi ---------------- */
let micaAcik = false, win11Mi = false;
let pencere = null, tepsi = null;
const DISARI = p => p.replace('app.asar' + path.sep, 'app.asar.unpacked' + path.sep);
const IKON = DISARI(path.join(__dirname, 'build', 'icon.png'));
function pencereOlustur(gizli) {
  // Windows 11 (derleme 22000+): yarı saydam "Mica" pencere zemini; ayarlardan kapatılabilir (yeniden açılışta etkili)
  const win11 = win11Mi = process.platform === 'win32' && Number(String(require('os').release()).split('.')[2] || 0) >= 22000;
  // Mica kaldırıldı (1.31.1): saydam zeminde Windows başlık çubuğu ve küçült/büyüt/kapat düğmeleri görünmez oldu, sol menü soldu
  micaAcik = false; if (ayar.mica !== undefined) { delete ayar.mica; ayarKaydet(); }
  pencere = new BrowserWindow(Object.assign({
    width: 1400, height: 900, minWidth: 920, minHeight: 600, show: false,
    title: UYGULAMA_ADI, icon: IKON, backgroundColor: '#F2F2F0', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, backgroundThrottling: false, spellcheck: false }
  }, micaAcik ? { backgroundMaterial: 'mica', backgroundColor: '#00000000' } : {}));
  pencere.removeMenu();
  pencere.loadFile(arayuz().yol);
  pencere.once('ready-to-show', () => { if (!gizli) { pencere.maximize(); pencere.show(); } });
  const buPencere = pencere; pencere.on('closed', () => { if (pencere === buPencere) pencere = null; }); // 'if (pencere)' kontrolleri yok olmuş pencereye mesaj yollamasın
  pencere.on('close', e => {
    if (app.cikiliyor) return;
    e.preventDefault(); pencere.hide();
    if (!ayar.gizlemeBildirildi) { ayar.gizlemeBildirildi = true; ayarKaydet(); bildir({ baslik: 'Ensar Asistan arka planda çalışıyor', metin: 'Bildirimler gelmeye devam edecek. Açmak için saatin yanındaki sarı E simgesine tıkla.' }); }
  });
  pencere.webContents.setWindowOpenHandler(({ url }) => { disAc(url); return { action: 'deny' }; });
  pencere.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); disAc(url); } });
  pencere.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'F5') { pencere.reload(); e.preventDefault(); }
    if (input.type === 'keyDown' && input.key === 'F12' && input.control && input.shift) pencere.webContents.openDevTools({ mode: 'detach' });
  });
}
function pencereGoster() {
  if (!pencere || pencere.isDestroyed()) { // pencere yok olmuşsa yeniden kur; program kapanıyorsa kapanıp baştan açılsın
    if (app.kuruluyor || !app.isReady()) return; // kurulum kendisi yeniden başlatır
    if (app.cikiliyor) { if (!TEST) { app.relaunch(); app.exit(0); } return; }
    pencereOlustur(false); return;
  }
  if (pencere.isMinimized()) pencere.restore();
  if (!pencere.isVisible()) { pencere.show(); if (!pencere.isMaximized()) pencere.maximize(); }
  pencere.focus();
}
function tepsiOlustur() {
  const ikon = nativeImage.createFromPath(DISARI(path.join(__dirname, 'build', process.platform === 'win32' ? 'icon.ico' : 'tray.png')));
  tepsi = new Tray(ikon.isEmpty() ? nativeImage.createFromPath(IKON).resize({ width: 16, height: 16 }) : ikon);
  tepsi.setToolTip(UYGULAMA_ADI);
  tepsiMenu();
  tepsi.on('click', pencereGoster);
  tepsi.on('double-click', pencereGoster);
}
function tepsiMenu() {
  if (!tepsi) return;
  tepsi.setToolTip(gDurum.durum === 'hazir' ? UYGULAMA_ADI + ' · yeni sürüm hazır (' + gDurum.surum + ')' : UYGULAMA_ADI);
  tepsi.setContextMenu(Menu.buildFromTemplate([
    ...(gDurum.durum === 'hazir' ? [{ label: '★ Güncellemeyi yükle (' + gDurum.surum + ')', click: () => { pencereGoster(); gYay({ goster: Date.now() }); } }, { type: 'separator' }] : []),
    { label: 'Ensar Asistan\'ı aç', click: pencereGoster },
    { label: 'Yeni görev', click: () => { pencereGoster(); if (pencere) pencere.webContents.send('yeni-gorev'); } },
    { label: 'Notlar', click: () => { pencereGoster(); if (pencere) pencere.webContents.send('sekme', 'notlar'); } },
    { label: 'Havaleler', click: () => { pencereGoster(); if (pencere) pencere.webContents.send('sekme', 'havale'); } },
    { type: 'separator' },
    { label: 'Kopyala', submenu: kisayolMenusu() },
    { label: 'Hızlı kopyala penceresi' + (ayar.kisayolTus ? '  (' + tusAd(ayar.kisayolTus) + ')' : ''), click: () => hizliGoster() },
    { label: 'Hızlı not' + (ayar.notTus ? '  (' + tusAd(ayar.notTus) + ')' : ''), click: () => notGoster() },
    { label: 'Hızlı görev' + (ayar.gorevTus ? '  (' + tusAd(ayar.gorevTus) + ')' : ''), click: () => gorevGoster() },
    { type: 'separator' },
    { label: 'Logo yanında sipariş paneli', type: 'checkbox', checked: ayar.logoPanel !== false, click: m => { ayar.logoPanel = m.checked; ayarKaydet(); lpGoster(); if (!logoIzleSurec) { logoIzleSon = 0; logoIzleBaslat(); } } },
    { label: "Logo'da kesilen faturaları izle", type: 'checkbox', checked: ayar.logoIzle !== false, click: m => { ayar.logoIzle = m.checked; ayarKaydet(); logoIzleBaslat(); } },
    { label: 'Kopyaladıklarımı kaydet (pano)', type: 'checkbox', checked: ayar.panoIzle, click: m => { ayar.panoIzle = m.checked; ayarKaydet(); if (pencere) pencere.webContents.send('pano-izle-degisti', ayar.panoIzle); } },
    { label: 'Windows açılışında başlat', type: 'checkbox', checked: ayar.acilistaBaslat, click: m => { ayar.acilistaBaslat = m.checked; ayarKaydet(); baslangicAyarla(); tepsiMenu(); } },
    { label: 'Linkleri Chrome\'da aç', type: 'checkbox', checked: ayar.chromeAc !== false, click: m => { ayar.chromeAc = m.checked; ayarKaydet(); } },
    { label: 'Açılışta pencereyi aç', type: 'checkbox', enabled: !!ayar.acilistaBaslat, checked: ayar.acilistaGoster !== false, click: m => { ayar.acilistaGoster = m.checked; ayarKaydet(); baslangicAyarla(); } },
    { label: 'Kayıt klasörünü aç', click: () => shell.openPath(klasor()) },
    { label: 'Güncellemeleri denetle', click: () => { pencereGoster(); guncellemeKontrol(true); } },
    { type: 'separator' },
    { label: 'Tamamen kapat', click: () => { app.cikiliyor = true; app.quit(); } }
  ]));
}
/* ---------------- kısayollar (kopyala-yapıştır) ---------------- */
let kisayolListesi = [], hizliPencere = null;
const IBAN_RE = /TR\s?\d{2}(?:\s?\d{4}){5}\s?\d{2}/i;
function tusAd(acc) { return String(acc || '').replace('Control', 'Ctrl').replace('Space', 'Boşluk').split('+').join(' + '); }
function kisayolKopyala(k, sadeceIban) {
  let t = String(k.metin || '').trim();
  if (sadeceIban) { const m = IBAN_RE.exec(t); if (m) t = m[0].replace(/\s/g, '').toUpperCase(); }
  clipboard.writeText(t); sonMetin = t;
  return t;
}
function kisayolMenusu() {
  if (!kisayolListesi.length) return [{ label: 'Henüz kısayol yok', enabled: false }];
  const m = [];
  let grup = null;
  for (const k of kisayolListesi) {
    if (k.grup !== grup) { if (m.length) m.push({ type: 'separator' }); grup = k.grup; m.push({ label: (k.grup || 'Diğer').toLocaleUpperCase('tr'), enabled: false }); }
    if (/\{[^{}\n]{1,30}\}/.test(k.metin)) { m.push({ label: k.baslik + '  ✎', click: () => hizliGoster(k.id) }); continue; }
    m.push({ label: k.baslik, click: () => { kisayolKopyala(k); bildir({ baslik: 'Kopyalandı', metin: k.baslik }); } });
    if (IBAN_RE.test(k.metin)) m.push({ label: '    ' + k.baslik + ' · sadece IBAN', click: () => { kisayolKopyala(k, true); bildir({ baslik: 'IBAN kopyalandı', metin: k.baslik }); } });
  }
  return m;
}
function hizliGoster(secId) {
  if (typeof secId !== 'string') secId = '';
  if (!hizliPencere || hizliPencere.isDestroyed()) {
    hizliPencere = new BrowserWindow({ width: 440, height: 560, frame: false, resizable: false, alwaysOnTop: true, skipTaskbar: true, show: false, backgroundColor: '#FFFFFF', icon: IKON,
      webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false } });
    hizliPencere.loadFile(arayuzDosya('hizli.html'));
    hizliPencere.on('blur', () => { if (!TEST && hizliPencere && !hizliPencere.isDestroyed()) hizliPencere.hide(); });
    hizliPencere.webContents.once('did-finish-load', () => hizliKonumla(true, secId));
    return;
  }
  hizliKonumla(true, secId);
}
function hizliKonumla(goster, secId) {
  const p = screen.getCursorScreenPoint(), d = screen.getDisplayNearestPoint(p).workArea;
  const x = Math.max(d.x, Math.min(p.x - 40, d.x + d.width - 440)), y = Math.max(d.y, Math.min(p.y - 20, d.y + d.height - 560));
  hizliPencere.setPosition(Math.round(x), Math.round(y));
  if (goster) { hizliPencere.show(); hizliPencere.focus(); if (secId) hizliPencere.webContents.send('hizli-sec', secId); else hizliPencere.webContents.send('hizli-yenile'); }
}
function tusKaydet() {
  globalShortcut.unregisterAll();
  const sonuc = { ok: true, kisayol: true, not: true };
  try { if (ayar.kisayolTus) sonuc.kisayol = globalShortcut.register(ayar.kisayolTus, () => hizliGoster()); } catch (e) { sonuc.kisayol = false; }
  try { if (ayar.notTus && ayar.notTus !== ayar.kisayolTus) sonuc.not = globalShortcut.register(ayar.notTus, () => notGoster()); else if (ayar.notTus) sonuc.not = false; } catch (e) { sonuc.not = false; }
  sonuc.gorev = true;
  try { if (ayar.gorevTus && ayar.gorevTus !== ayar.kisayolTus && ayar.gorevTus !== ayar.notTus) sonuc.gorev = globalShortcut.register(ayar.gorevTus, () => gorevGoster()); else if (ayar.gorevTus) sonuc.gorev = false; } catch (e) { sonuc.gorev = false; }
  sonuc.ok = sonuc.kisayol && sonuc.not && sonuc.gorev;
  return sonuc;
}

/* ---------------- hızlı görev penceresi ---------------- */
let gorevPencere = null;
function gorevGoster() {
  if (!gorevPencere || gorevPencere.isDestroyed()) {
    gorevPencere = new BrowserWindow({ width: 560, height: 210, frame: false, resizable: false, alwaysOnTop: true, skipTaskbar: true, show: false, backgroundColor: '#1E1E1E', icon: IKON,
      webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false } });
    gorevPencere.loadFile(arayuzDosya('gorev.html'));
    gorevPencere.on('blur', () => { if (!TEST && gorevPencere && !gorevPencere.isDestroyed()) gorevPencere.hide(); });
    gorevPencere.webContents.once('did-finish-load', () => gorevKonumla());
    return;
  }
  gorevKonumla();
}
function gorevKonumla() {
  const p = screen.getCursorScreenPoint(), d = screen.getDisplayNearestPoint(p).workArea;
  const [w] = gorevPencere.getSize();
  gorevPencere.setPosition(Math.round(d.x + (d.width - w) / 2), Math.round(d.y + d.height * 0.22));
  gorevPencere.show(); gorevPencere.focus(); gorevPencere.webContents.send('gorev-ac');
}

/* ---------------- sipariş takibi (tarayıcı uzantısı ↔ yerel sunucu) ---------------- */
const KE = require('./kargo-esle');
let LI = require('./app/logo-izle.js'); // arayüz paketiyle gelen sürüm varsa logoIzleBaslat'ta onu yükler
const SIP_PORTLAR = [47321, 37321, 27321]; // ilki doluysa (ör. Windows'un ayırdığı aralık) sıradakiler denenir
let sunucuDurum = { port: 0, hata: '' };
let siparisler = null, uzantiSon = 0, uzantiSurum = '';
/* ---------------- güncel sipariş süzgeci (2.0) ---------------- */
// Program yalnızca GÜNCEL siparişlerle çalışır. IdeaSoft'ta eski sayfalara bakınca / müşteri arayınca ekrana gelen 2022–2025 siparişleri
// eskiden "bugün gelmiş" gibi kaydoluyordu. Sınır: ayar.sipGun (varsayılan 30 gün). Programda zaten takip edilen sipariş yaşlanınca düşmez.
const SIP_GUN = () => { const n = +ayar.sipGun; return n >= 7 && n <= 365 ? n : 30; };
const eskiTarih = (tarih, ref) => { const t = KE.siparisTarihi(tarih, ref); return !!t && t.gun < KE.isoGun((ref || Date.now()) - SIP_GUN() * 86400000); };
// ilk görüldüğünde zaten eski olan ve üzerinde hiçbir iş (çıktı / elle ya da Logo'dan fatura / eşleşmiş kargo) olmayan kayıt
const eskiGiren = s => !!(s && s.no && eskiTarih(s.tarih, s.ilk) && !(s.cikti || []).length && !(s.fatura && (s.fatura.el || s.fatura.d === 'logo')) && !s.kargo && !s.etiket && !s.not && !s.arama);
const ARSIV_YOL = () => path.join(klasor(), 'siparisler-arsiv.json');
let arsivSon = { eski: [], kapali: 0 };
// eski girenler + 120 günden eski kapanmış siparişler ana dosyadan arşive taşınır (silinmez)
function sipArsivle(v) {
  const sinir = KE.isoGun(Date.now() - 120 * 86400000), tasi = {}; let kapali = 0; const eski = [];
  for (const k in v) { const s = v[k]; if (!s || !s.no) continue;
    if (eskiGiren(s)) { tasi[k] = s; eski.push(s.no); }
    else if ((s.iptal || /teslim|tamamlan|[iİ]ptal|[iİ]ade/i.test(s.durum || '')) && !(s.arama && !s.arama.bitti)) { const t = KE.siparisTarihi(s.tarih, s.ilk); if (t && t.gun < sinir) { tasi[k] = s; kapali++; } } }
  if (!Object.keys(tasi).length) return 0;
  let a = {}; try { a = JSON.parse(fs.readFileSync(ARSIV_YOL(), 'utf8')) || {}; } catch (e) { if (fs.existsSync(ARSIV_YOL())) return 0; } // arşiv okunamıyorsa üstüne yazma, taşıma da yapma
  try { atomikYaz(ARSIV_YOL(), JSON.stringify(Object.assign(a, tasi))); } catch (e) { return 0; }
  for (const k in tasi) delete v[k];
  arsivSon = { eski, kapali }; ayar.arsivEski = [...new Set([...(ayar.arsivEski || []), ...eski])].slice(-300); ayarKaydet();
  return Object.keys(tasi).length;
}
const SIP_YOL = () => path.join(klasor(), 'siparisler.json');
// siparişler: siparisler.json + her gün Yedekler\siparisler-YYYY-MM-DD.json; ana dosya bozulursa en yeni yedekten açılır
let sipYedektenAcildi = '';
function sipYukle() {
  if (siparisler) return siparisler;
  let ham = null;
  try { ham = fs.readFileSync(SIP_YOL(), 'utf8'); } catch (e) {}
  if (ham !== null) { try { const v = JSON.parse(ham); if (v && typeof v === 'object') { for (const k in v) { const s = v[k]; if (!s) continue;
          if (ODEME_YOK.test(s.durum || '') && !(s.cikti || []).length && !s.fatura) { delete v[k]; continue; }
          if (s.not && !s.notZ) { s.notZ = s.ilk || 1; if (s.iptal || s.kapaliGeldi || KARGO_GITTI.test(s.durum || '') || /[iİ]ptal|[iİ]ade/.test(s.durum || '')) s.notOk = Date.now(); } // 2.11 öncesi notlar: işi bitmiş siparişinki yeniden çıkmasın
          if (s.durum && BILINEN_DURUM.test(s.durum) && durumTemiz(s.durum) !== s.durum) s.durum = durumTemiz(s.durum);
          if (s.kargo && s.kargo.teslim && s.kargo.teslim.alan) s.kargo.teslim.alan = alanTemiz(s.kargo.teslim.alan);
          if (s.kapaliGeldi && !s.fatura && /hazırlan|hazirlan|kargo|teslim|tamamlan/i.test(s.durum || '')) s.fatura = { z: s.ilk || Date.now(), d: s.durum, oto: true, ilkGorus: true };
          if (s.faturaSor && !/kargo|teslim|tamamlan|gönderil|gonderil|sevk/i.test(s.durum || '')) delete s.faturaSor; if (!s.iptal && IPTAL_DURUM.test(s.durum || '')) s.iptal = Date.now();
          // eski sürüm: Hazırlanıyor'a hiç geçmeden Kargoya Verildi olanları "fatura kesildi" saymıştı → yeniden sor (son 14 gün)
          if (s.url && !IDEASOFT_HOST.test(hostAl(s.url))) { s.yabanci = true; }
          const f = s.fatura; if (f && f.oto && !f.ilkGorus && !HAZIR_DURUM.test(f.d || '') && !(s.durumlar || []).some(x => HAZIR_DURUM.test(x.d || '')) && Date.now() - f.z < 14 * 86400000) { s.faturaSor = f.z; delete s.fatura; } } yabanciTemizle(v); let tasinan = 0; try { tasinan = sipArsivle(v); } catch (e) {} try { mukerrerHesapla(v); } catch (e) {} siparisler = v; if (tasinan) sipKaydet(); return siparisler; } } catch (e) {} try { fs.copyFileSync(SIP_YOL(), SIP_YOL() + '.bozuk-' + Date.now()); } catch (e) {} }
  // dosya yok ya da bozuk: en yeni yedeği dene
  try {
    const y = fs.readdirSync(klasor('Yedekler')).filter(f => /^siparisler-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().reverse();
    for (const f of y) { try { const v = JSON.parse(fs.readFileSync(path.join(klasor('Yedekler'), f), 'utf8')); if (v && typeof v === 'object') { siparisler = v; sipYedektenAcildi = f; atomikYaz(SIP_YOL(), JSON.stringify(v)); return siparisler; } } catch (e) {} }
  } catch (e) {}
  return (siparisler = {});
}
let sipZaman = null, sipYedekZ = 0;
function sipKaydet() {
  clearTimeout(sipZaman);
  sipZaman = setTimeout(() => {
    const json = JSON.stringify(siparisler);
    try { atomikYaz(SIP_YOL(), json); } catch (e) {}
    if (Date.now() - sipYedekZ > 10 * 60000) { sipYedekZ = Date.now(); try { atomikYaz(path.join(klasor('Yedekler'), 'siparisler-' + bugun() + '.json'), json); } catch (e) {} } // yedek 10 dk'da bir yeter (her değişiklikte iki dosya yazılıyordu)
  }, 300);
}
// "müşteriyi arayacağım": siparişe not düşer, programda görev olarak açılır
function aramaKur(no, o) {
  const S = sipYukle(), s = S[String(no).replace(/\D/g, '')]; if (!s) return null;
  if (!o) { delete s.arama; sipKaydet(); sipYay(s); return s; }
  const saat = /^\d{2}:\d{2}$/.test(o.saat || '') ? o.saat : '14:00', gun = /^\d{4}-\d{2}-\d{2}$/.test(o.gun || '') ? o.gun : bugun();
  s.arama = { gid: (s.arama && s.arama.gid) || ('a' + Date.now().toString(36) + s.no), konu: String(o.konu || '').slice(0, 200), saat, gun, z: Date.now() };
  sipKaydet(); sipYay(s);
  if (pencere && !pencere.isDestroyed()) pencere.webContents.send('siparis-arama', s);
  return s;
}
const ODEME_YOK = /hatalı ödeme|hatali odeme|sonuçlanmamış|sonuclanmamis/i;
// listede komşu hücreler (sipariş notu, ödeme türü) durumla karışabiliyor: bilinen durum adını metnin içinden çek
const BILINEN_DURUM = /(onay bekliyor|onaylandı|hazırlanıyor|kargoya verildi|teslim edildi|[iİ]ptal edildi|tedarik sürecinde|[iİ]ade (?:edildi|talebi|sürecinde)|kısmi [iİ]ade|kişisel sipariş durumu \d+|hatalı ödeme|sonuçlanmamış ödeme)/i;
function durumTemiz(t) { const d = String(t || '').replace(/\s+/g, ' ').trim(); const m = BILINEN_DURUM.exec(d); return m ? m[1].replace(/^./, c => c.toLocaleUpperCase('tr')) : d.slice(0, 40); }
const FATURA_DURUM = /hazırlan|hazirlan|kargo|teslim|tamamlan|gönderil|gonderil|sevk/i, IPTAL_DURUM = /[iİ]ptal|[iİ]ade/i, HAZIR_DURUM = /hazırlan|hazirlan/i;
function sipYay(s) { if (pencere && !pencere.isDestroyed()) pencere.webContents.send('siparis-guncel', s); if (LP.pencere && !LP.pencere.isDestroyed() && LP.pencere.isVisible()) lpGonder(); }
// Siparişe bırakılan not: sipariş IdeaSoft'ta ya da Logo'da açılınca gösterilir. Metin değişince yeniden "yapılacak" olur; notOk = "Yaptım" denen an.
function notYaz(s, metin, yapildi) {
  if (metin !== undefined && metin !== null) { const t = String(metin).trim().slice(0, 500); if (!t) { delete s.not; delete s.notZ; delete s.notOk; } else if (t !== s.not) { s.not = t; s.notZ = Date.now(); delete s.notOk; } }
  if (yapildi !== undefined) { if (yapildi && s.not) s.notOk = Date.now(); else delete s.notOk; }
}
function sipIsle(o) {
  if (o && o.no && ODEME_YOK.test(o.durum || '') && !sipYukle()[String(o.no)] && o.tur !== 'cikti') return null;
  const no = String(o.no || '').replace(/\D/g, '').slice(0, 20); if (!no) return null;
  const S = sipYukle(), z = Date.now();
  // güncel olmayan sipariş: üzerinde bir iş yapılmadıkça (çıktı, fatura, Logo açıklaması, arama) kaydedilmez; uzantıya yalnızca geçici bilgi döner
  if (!S[no] && eskiTarih(o.tarih) && !/^(cikti|fatura|logoKopya|doldur|not)$/.test(o.tur || '')) { gelOlay('sipariş', '#' + no + ' güncel değil, atlandı', String(o.tarih || '')); return o.toplu ? null : { no, eski: true, tarih: String(o.tarih || '').slice(0, 30), durum: durumTemiz(o.durum), cikti: [], durumlar: [] }; }
  const s = S[no] || (S[no] = { no, ilk: z, cikti: [], durumlar: [] });
  const al = (k, n) => { if (o[k]) s[k] = String(o[k]).slice(0, n); };
  al('ref', 60); al('tarih', 30); al('tutar', 30); al('urun', 300); al('musteri', 80); al('telefon', 40); al('alici', 80); al('il', 40); al('hesap', 80); al('odeme', 40); al('kargoSecili', 40); al('kargoUcret', 20); al('kdvTutar', 20);
  // sayfadan okunan ek bilgiler (fatura/sevk alanları vb.): yeni alan eklenince kurulum gerekmesin diye genel nesne, boyut sınırlı
  if (o.ek && typeof o.ek === 'object') { try { const j = JSON.stringify(o.ek); if (j.length <= 8000) s.ek = Object.assign({}, s.ek || {}, JSON.parse(j)); } catch (e) {} }
  if (Array.isArray(o.kalemler) && o.kalemler.length) s.kalemler = o.kalemler.slice(0, 30).map(x => ({ ad: String(x.ad || '').slice(0, 120), adet: +x.adet || 1, stok: String(x.stok || '').slice(0, 40), barkod: String(x.barkod || '').slice(0, 20), tutar: String(x.tutar || '').slice(0, 20) }));
  // fatura ≠ teslimat: sipariş sayfası okununca her seferinde güncellenir (düzeltilince işaret kalkar)
  if (o.faturaAd !== undefined || o.teslimAdres !== undefined) { al('faturaAd', 120); al('faturaAdres', 300); al('teslimAdres', 300); if (o.faturaFark) s.faturaFark = String(o.faturaFark).slice(0, 20); else delete s.faturaFark; }
  if (o.vergiNo !== undefined) { if (o.vergiNo) s.vergiNo = String(o.vergiNo).replace(/\D/g, '').slice(0, 15); else delete s.vergiNo; if (o.vergiTc) s.vergiTc = String(o.vergiTc).slice(0, 4); else delete s.vergiTc; }
  if (s.kargoSecili) s.firmaSecili = FIRMA_KOD(s.kargoSecili);
  if (o.banka && typeof o.banka === 'object') s.banka = { ad: String(o.banka.ad || '').slice(0, 60), iban: String(o.banka.iban || '').replace(/\s/g, '').slice(0, 34) };
  let takipDegisti = false;
  if (o.takipGirili !== undefined) { const t = String(o.takipGirili || '').replace(/\s/g, '').slice(0, 30); if (/^[A-Za-z0-9-]{8,30}$/.test(t) && t !== s.takipGirili) { s.takipGirili = t; takipDegisti = true; } }
  if (o.firmaGirili && o.firmaGirili !== s.firmaGirili) { s.firmaGirili = String(o.firmaGirili).slice(0, 40); takipDegisti = true; }
  if (o.url && /^https?:\/\//i.test(o.url)) { s.url = String(o.url).slice(0, 500); if (/\/orders\/edit\//.test(o.url) && o.tur !== 'liste' && !o.toplu) lpSonGorulen(no); }
  s.son = z;
  if (o.uz) uzantiSurum = String(o.uz).slice(0, 20);
  if (o.tur === 'liste' && !s.kaynak) s.kaynak = 'liste';
  if (o.tur === 'uyariKapat') { uyariKapat(s); try { const oz = kargoOzet(); if (pencere && !pencere.isDestroyed()) pencere.webContents.send('kargo-guncel', oz); } catch (e) {} }
  if (o.tur === 'logoKopya') s.logoKopya = z;
  if (o.tur === 'not') notYaz(s, o.not, o.notOk);
  if (o.tur === 'fatura' && !s.fatura) { s.fatura = { z, el: true, d: 'eklenti' }; delete s.faturaSor; }
  if (o.tur === 'doldur' && o.sonuc && typeof o.sonuc === 'object') {
    const r = o.sonuc;
    s.doldur = { z, firmaOk: !!r.firmaOk, takipOk: !!r.takipOk, ok: !!(r.firmaOk && r.takipOk), takip: String(r.takip || '').replace(/\s/g, '').slice(0, 30), firma: String(r.firma || '').slice(0, 30) };
    karneEkle(s);
  }
  if (o.tur === 'cikti') { s.cikti.push({ z, b: String(o.buton || '').slice(0, 60) }); if (s.cikti.length > 20) s.cikti.shift(); }
  if (o.durum) {
    const d = durumTemiz(o.durum);
    // bayat okuma: sayfa bu durumu son bilinen değişiklikten ÖNCE görmüş (açık kalmış eski sekme) → yok say
    const gz = +o.gz || 0, sonDz = s.durumZ || ((s.durumlar || []).slice(-1)[0] || {}).z || 0;
    const bayat = d && d !== s.durum && gz && sonDz && gz < sonDz - 1000;
    if (bayat && (s.bayatLog = (s.bayatLog || 0) + 1) <= 3 && TEST) console.log('BAYAT', s.no, d, 'yok sayıldı');
    if (d && d !== s.durum && !bayat) {
      s.durumZ = gz && gz < z ? gz : z;
      s.durumlar.push({ z, d }); if (s.durumlar.length > 20) s.durumlar.shift();
      // Fatura işareti "Hazırlanıyor"dur. Onaylandı'dan doğrudan Kargoya Verildi/Teslim'e geçen siparişte fatura kesildiği varsayılmaz:
      // "fatura kesildi mi?" diye sorulur (kullanıcı 🧾 Faturayı kestim ile işaretler). İlk kez kapalı görülenler (takip öncesi) kesilmiş sayılır.
      if (FATURA_DURUM.test(d) && !s.fatura && !s.kapaliGeldi) {
        if (!s.durum || HAZIR_DURUM.test(d)) s.fatura = { z, d, oto: true, ilkGorus: !s.durum };
        else if (!s.faturaSor) s.faturaSor = z;
      }
      if (!/kargo|teslim|tamamlan|gönderil|gonderil|sevk/i.test(d)) delete s.faturaSor;
      if (IPTAL_DURUM.test(d)) s.iptal = z; else delete s.iptal;
      s.durum = d;
    }
  }
  if (!o.toplu && o.tur && o.tur !== 'gorus') gelOlay('sipariş', '#' + no + ': ' + ({ not: 'not yazıldı', cikti: 'çıktı alındı', fatura: 'fatura işaretlendi', doldur: 'Doldur kullanıldı', logoKopya: 'Logo açıklaması kopyalandı', takipDogru: 'numara doğru denildi', uyariKapat: 'uyarı kaldırıldı', havaleAc: 'havale açıldı', api: 'API ile okundu' }[o.tur] || o.tur), (o.buton || o.durum || '') + '');
  if (o.tur === 'gorus' && GEL.sonSayfa !== no + s.durum) { GEL.sonSayfa = no + s.durum; gelOlay('sipariş', '#' + no + ' sayfası okundu', [s.musteri, s.durum, s.tutar, s.tarih, s.kargo && 'kargo ' + s.kargo.takip].filter(Boolean).join(', ')); }
  havaleKontrol(s);
  if (o.tur === 'takipDogru') takipDogru(s);
  if (o.tur === 'havaleAc') { pencereGoster(); if (pencere && !pencere.isDestroyed()) pencere.webContents.send('havale-ac', s.no); }
  if (!o.toplu && (o.musteri || o.telefon || o.alici || !s.benzer)) mukerrerHesapla(sipYukle()); // toplu (liste) işlemde en sonda bir kez hesaplanır
  if (takipDegisti && s.doldur && s.takipGirili && s.doldur.kayit === undefined) { s.doldur.kayit = s.takipGirili === s.doldur.takip; karneEkle(s, true); }
  if (takipDegisti) uyariTemizle(s);
  if (takipDegisti && kargoYukle().G && Object.keys(kargolar.G).length) kargoUygula(); // girilen numara tahminle karşılaştırılsın
  if (!o.toplu) { sipKaydet(); sipYay(s); }
  return s;
}
// Havale/EFT siparişi: IdeaSoft'ta "Onay Bekliyor" görülürse programın Havaleler bölümüne düşer; kullanıcı "Geldi" diyene kadar bekliyor sayılır.
// İlk görüldüğünde zaten onaylanmış/ilerlemiş olan havale siparişleri ödenmiş sayılır (listeye düşmez).
const HAVALE_ODEME = /havale|eft/i;
function havaleKontrol(s) {
  if (!s || !HAVALE_ODEME.test(s.odeme || '')) return;
  if (!s.havale) {
    if (s.iptal) return;
    if (/onay bekliyor/i.test(s.durum || '')) { s.havale = { durum: 'bekliyor', z: Date.now() }; havaleYay(s); }
    else if (s.durum) s.havale = { durum: 'geldi', z: Date.now(), oto: true };
    return;
  }
  if (s.iptal && s.havale.durum === 'bekliyor') { s.havale.durum = 'iptal'; if (pencere && !pencere.isDestroyed()) pencere.webContents.send('siparis-havale', { no: s.no, iptal: true }); return; }
  // banka bilgisi sonradan (sipariş sayfası açılınca) geldiyse programdaki kayda da ekle
  if (s.havale.durum === 'bekliyor' && s.banka && !s.havale.banka) { s.havale.banka = true; havaleYay(s); }
}
function havaleYay(s) { if (pencere && !pencere.isDestroyed()) pencere.webContents.send('siparis-havale', { no: s.no, musteri: s.hesap || s.musteri || '', tutar: s.tutar || '', banka: s.banka || null, url: s.url || '' }); }
function yabanciTemizle(v) {
  const iyi = Object.values(v).map(s => s && hostAl(s.url || '')).find(h => h && IDEASOFT_HOST.test(h));
  for (const k in v) {
    const s = v[k]; if (!s || !s.yabanci) continue; delete s.yabanci;
    const gercek = (s.cikti || []).length || s.fatura || s.kargo || (s.durumlar || []).length > 1;
    if (!gercek) { delete v[k]; continue; } // yalnızca başka siteden gelmiş: sil
    // gerçek IdeaSoft kaydının üstüne yazılmış: adresi düzelt, durumu bir sonraki IdeaSoft okumasına bırak
    s.url = iyi ? 'https://' + iyi + '/panel/orders/edit/' + s.no : '';
    const sonIyi = [...(s.durumlar || [])].reverse().find(x => !/onay bekliyor/i.test(x.d || ''));
    if (/onay bekliyor/i.test(s.durum || '') && sonIyi) s.durum = sonIyi.d;
    if (s.ref && !/^NT/i.test(s.ref)) delete s.ref;
  }
}
// Aynı müşteriden yakın tarihli birden fazla sipariş (telefon ya da ad aynı, 3 gün içinde): iki paket mi, tek paket mi?
// yanıtlara aynı müşterinin diğer siparişlerinin özeti (kaydedilmez)
function benzerEkle(s) {
  if (!s || !s.benzer || !s.benzer.length) return s;
  const S = sipYukle();
  return Object.assign({}, s, { benzerDetay: s.benzer.filter(n => S[n] && !(s.benzerOk || []).includes(n)).map(n => { const b = S[n], c = b.cikti || []; return { no: n, durum: b.durum || '', cikti: c.length ? c[c.length - 1].z : 0, fatura: !!b.fatura, musteri: b.musteri || '' }; }) });
}
// Aynı müşteriden birden fazla AÇIK sipariş (henüz kargoya verilmemiş, 3 gün içinde): tek pakette mi, ayrı mı?
// Kural sıkı: telefon aynı VE adda ortak kelime var, ya da ad soyad birebir aynı. Çok siparişte görünen telefon (mağaza/sabit numara) sayılmaz.
function mukerrerHesapla(S) {
  const gun = s => { const t = KE.siparisTarihi(s.tarih); return t ? t.gun : KE.isoGun(s.ilk || Date.now()); };
  const sinir = KE.isoGun(Date.now() - 12 * 86400000);
  const ACIK = s => !s.iptal && !IPTAL_DURUM.test(s.durum || '') && !s.kapaliGeldi && !/kargo|teslim|tamamlan|gönderil|gonderil|sevk|onay bekliyor|hatalı ödeme|hatali odeme|sonuçlanmamış|sonuclanmamis/i.test(s.durum || '');
  const tumu = Object.values(S).filter(s => s && s.no && gun(s) >= KE.isoGun(Date.now() - 60 * 86400000));
  const telSay = {};
  const telAl = s => { const t = String(s.telefon || '').replace(/\D/g, '').slice(-10); return t.length === 10 ? t : ''; };
  tumu.forEach(s => { const t = telAl(s); if (t) telSay[t] = (telSay[t] || 0) + 1; });
  const L = tumu.filter(s => ACIK(s) && gun(s) >= sinir);
  const adK = s => KE.kelimeler(s.alici || s.musteri || '');
  const yeni = new Map();
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j];
    if (Math.abs((Date.parse(gun(a)) - Date.parse(gun(b))) / 86400000) > 3) continue;
    const ta = telAl(a), tb = telAl(b), ka = adK(a), kb = adK(b);
    const ortak = ka.filter(k => kb.includes(k)).length;
    const ayniTel = ta && ta === tb && telSay[ta] <= 4 && ortak >= 1;
    const ayniAd = ka.length >= 2 && ka.length === kb.length && ka.every(k => kb.includes(k));
    if (!ayniTel && !ayniAd) continue;
    (yeni.get(a) || yeni.set(a, new Set()).get(a)).add(b.no);
    (yeni.get(b) || yeni.set(b, new Set()).get(b)).add(a.no);
  }
  for (const s of Object.values(S)) {
    if (!s || !s.no) continue;
    const b = yeni.get(s); if (b) s.benzer = [...b].sort(); else delete s.benzer;
  }
}
// Eklenti başka sitelerdeki sipariş tablolarını IdeaSoft sanmasın: gönderen sayfanın adresi IdeaSoft değilse reddet
const IDEASOFT_HOST = /(^|\.)myideasoft\.com$|^127\.0\.0\.1$|^localhost$/i;
const hostAl = u => { try { return new URL(u).hostname; } catch (e) { return ''; } };
function ideasoftMu(o) {
  if (o.host) return IDEASOFT_HOST.test(o.host);
  const u = o.url || (Array.isArray(o.satirlar) && (o.satirlar.find(x => x && x.url) || {}).url) || '';
  return !u || IDEASOFT_HOST.test(hostAl(u));
}
function sipListeIsle(satirlar) {
  const S = sipYukle(), sonuc = {}, eskiler = {}; let yeniKapali = false;
  (Array.isArray(satirlar) ? satirlar : []).slice(0, 200).forEach(o => {
    const no = String(o && o.no || '').replace(/\D/g, ''); if (!no) return;
    const yeni = !S[no];
    if (yeni && o.durum && IPTAL_DURUM.test(o.durum)) return;
    if (ODEME_YOK.test(o.durum || '')) return; // hatalı / sonuçlanmamış ödeme: gerçek sipariş değil, kaydetme
    // listede zaten kargoya verilmiş görülen siparişler: son 10 günün olanlarını yalnızca kargo eşleştirmesi için tut (çıktı/fatura sayılmaz)
    if (yeni && o.durum && FATURA_DURUM.test(o.durum)) {
      const st = KE.siparisTarihi(o.tarih); if (!st || st.gun < KE.isoGun(Date.now() - 10 * 86400000)) return;
      S[no] = { no, ilk: Date.now(), cikti: [], durumlar: [], kapaliGeldi: true, kaynak: 'liste', fatura: { z: Date.now(), d: durumTemiz(o.durum), oto: true, ilkGorus: true } }; yeniKapali = true;
    }
    const r = sipIsle(Object.assign({}, o, { tur: 'liste', toplu: true, hesap: o.musteri })); if (r) sonuc[no] = r; else eskiler[no] = { no, eski: true }; // listedeki ad = hesap (üye) adı; güncel olmayan sipariş null döner
  });
  mukerrerHesapla(S);
  if (yeniKapali && Object.keys(kargoYukle().G).length) kargoUygula(); // yeni gelenler hemen eşleşsin (sonuc aynı nesneler)
  sipKaydet(); if (pencere && !pencere.isDestroyed()) pencere.webContents.send('siparis-toplu', sonuc);
  { const n = Object.keys(sonuc).length, e = Object.keys(eskiler).length; gelOlay('sipariş', 'IdeaSoft listesi okundu: ' + n + ' sipariş' + (e ? ', ' + e + ' eski atlandı' : ''), Object.keys(sonuc).slice(0, 25).map(x => '#' + x).join(' ')); }
  return Object.assign(eskiler, sonuc);
}
/* ---------------- kargo eşleştirme (Aras / DHL panelinden okunan gönderiler) ---------------- */
const KARGO_YOL = () => path.join(klasor(), 'kargolar.json');
let kargolar = null;
function kargoYukle() {
  if (kargolar) return kargolar;
  try { const v = JSON.parse(fs.readFileSync(KARGO_YOL(), 'utf8')); if (v && v.G) { for (const g of Object.values(v.G)) if (g && g.teslimAlan) g.teslimAlan = alanTemiz(g.teslimAlan); return (kargolar = v); } } catch (e) {}
  return (kargolar = { G: {}, okuma: {} });
}
let kargoZaman = null;
function kargoKaydet() { clearTimeout(kargoZaman); kargoZaman = setTimeout(() => { try { atomikYaz(KARGO_YOL(), JSON.stringify(kargolar)); } catch (e) {} }, 300); }
const KARGO_GITTI = /kargo|teslim|tamamlan|gönderil|gonderil|sevk/i;
// Aras raporunda 'teslim alan' sütununa yan sütundaki ücret karışabiliyor ("161,09 AD SOYAD")
const alanTemiz = t => String(t || '').replace(/^\s*(?:[\d.]+,\d{1,2}\s*(?:TL|₺)?\s*)+/i, '').trim();
function kargoBilgi(g, extra) {
  return Object.assign({ firma: g.firma, takip: g.takip, alici: g.alici, sehir: g.sehir || '', tarih: g.tarih, sorun: KE.kargoSorun(g), durumK: g.te ? 'Teslim edilemedi' + (g.te.neden && !/^teslim edil/i.test(g.te.neden) ? ': ' + g.te.neden : '') : (g.durum || ''), teslim: g.teslimTarih ? { tarih: g.teslimTarih, saat: g.teslimSaat || '', alan: alanTemiz(g.teslimAlan) } : null }, extra || {});
}
// Programın kullanılmaya başlandığı günden (ilk kayıt) 2 gün öncesine kadar olan siparişler takip edilir; daha eskileri listelere girmez
function takipBas(S) { let m = 0; for (const s of Object.values(S)) if (s && s.ilk && (!m || s.ilk < m)) m = s.ilk; return m ? KE.isoGun(m - 2 * 86400000) : ''; }
function sipGunu(s) { const st = KE.siparisTarihi(s.tarih); return st ? st.gun : KE.isoGun(s.ilk || Date.now()); }
// Eşleşmeyen gönderi (2.15): kargo bazen başka firmanın kolisini bizim hesaba yazıyor. Kullanıcı Logo'da faturaya bakıp işaretler:
// g.kim = {d:'bizim'|'degil', z}. Önceki işaret yalnız ipucudur (once), kendiliğinden karar verilmez.
const AD_ONBELLEK = new Map();
function kimBas() { if (!/^\d{4}-\d{2}-\d{2}$/.test(ayar.kimBas || '')) { ayar.kimBas = KE.isoGun(Date.now() - 7 * 86400000); ayarKaydet(); } return ayar.kimBas; }
function kargoKim(takip, d) {
  const g = kargoYukle().G[String(takip || '')]; if (!g || !/^(bizim|degil|)$/.test(d || '')) return false;
  if (d) g.kim = { d, z: Date.now() }; else delete g.kim;
  kargoKaydet(); kargoUygula(true);
  if (pencere && !pencere.isDestroyed()) pencere.webContents.send('kargo-guncel', kargoOzet());
  return true;
}
function kargoOzet() {
  const K = kargoYukle(), S = sipYukle(), simdi = Date.now(), bas = takipBas(S);
  const L = Object.values(S).filter(s => s && s.no && !(bas && sipGunu(s) < bas));
  const eslesen = L.filter(s => s.kargo && !s.iptal);
  const ok = s => s.kargo.onay || s.kargo.emin;
  const yok = s => !s.kargo && !s.iptal && !s.etiket && !/[iİ]ptal|[iİ]ade|onay bekliyor/i.test(s.durum || '') && KE.eksikMi(s, K.okuma.aras, simdi);
  const o = {
    okuma: K.okuma,
    gonderi: Object.keys(K.G).length,
    sorunlu: eslesen.filter(s => s.kargo.sorun && !s.iptal).map(s => s.no),
    takipUyari: L.filter(s => s.takipUyari && !s.iptal).map(s => s.no),
    ogren: { n: (K.ogren && K.ogren.n) || 0, dogru: (K.ogren && K.ogren.dogru) || 0, ad: Object.keys((K.ogren && K.ogren.ad) || {}).length },
    dogru: L.filter(s => s.dogrulama && s.dogrulama.dogru).length,
    yanlis: L.filter(s => s.dogrulama && !s.dogrulama.dogru).map(s => s.no),
    // okunan bütün gönderiler (son okuma aralığı önce), hangi siparişle eşleştiği
    gonderiler: (() => { const es = {}; eslesen.forEach(s => { es[s.kargo.takip] = s.no; }); const a = (K.okuma.aras || {}).bas || '';
      // web: siparişle eşleşmiş ya da son 30 günün bir web siparişinde adı geçiyor (ad puanı ≥1); değilse başka kanal (pazaryeri/toptan) → listede gösterilmez
      const W = Object.values(S).filter(s => s && s.no && (s.son || s.ilk || 0) > simdi - 35 * 86400000);
      // ad karşılaştırması pahalı (gönderi × sipariş): aynı ad için 2 dakika hatırla
      const adTara = g => { const k = g.alici || '', c = AD_ONBELLEK.get(k); if (c && c.n === W.length && simdi - c.z < 120000) return c;
        const r = { n: W.length, z: simdi, web: false, aday: '' };
        for (const s of W) { let p = 0; for (const x of [s.alici, s.musteri, s.hesap, s.faturaAd]) if (x) p = Math.max(p, KE.adPuan(x, k)); if (p >= 1) r.web = true; if (p >= 3 && !s.iptal) { r.aday = s.no; break; } }
        if (AD_ONBELLEK.size > 1500) AD_ONBELLEK.clear(); AD_ONBELLEK.set(k, r); return r; };
      const T = Object.values(tyYukle().sip || {}), isaretli = Object.values(K.G).filter(g => g.kim && g.alici);
      const ek = g => { if (es[g.takip]) return null; const r = {};
        const a = adTara(g).aday; if (a) r.aday = a;
        const t = T.find(x => x.alici && x.tarih && KE.isoGun(x.tarih) <= g.tarih && KE.isGunuFark(KE.isoGun(x.tarih), g.tarih) <= 10 && KE.adPuan(x.alici, g.alici) >= 3); if (t) r.kanal = 'Trendyol #' + t.no;
        if (!g.kim) { const o = isaretli.filter(x => x.takip !== g.takip && KE.adAnahtar(x.alici) === KE.adAnahtar(g.alici)).sort((x, y) => y.kim.z - x.kim.z)[0]; if (o) r.once = o.kim.d; }
        return r; };
      const web = g => !!es[g.takip] || adTara(g).web;
      return Object.values(K.G).filter(g => !a || g.tarih >= KE.isGunuEkle(a, -3)).sort((x, y) => (y.tarih + y.takip).localeCompare(x.tarih + x.takip)).slice(0, 400).map(g => Object.assign({}, g, { no: es[g.takip] || '', web: web(g) }, ek(g))); })(),
    kimBas: kimBas(),
    bizimDegil: Object.values(K.G).filter(g => g.kim && g.kim.d === 'degil').sort((x, y) => y.tarih.localeCompare(x.tarih)),
    girilecek: eslesen.filter(s => ok(s) && !KARGO_GITTI.test(s.durum || '') && s.etiket !== 'iptal').map(s => s.no),
    teslimYap: eslesen.filter(s => ok(s) && s.kargo.teslim && !/teslim|tamamlan/i.test(s.durum || '')).map(s => s.no),
    kontrol: eslesen.filter(s => !ok(s)).map(s => s.no),
    tamam: eslesen.filter(s => ok(s) && KARGO_GITTI.test(s.durum || '') && !(s.kargo.teslim && !/teslim|tamamlan/i.test(s.durum || ''))).map(s => s.no),
    // okunan aralıkta Aras'ta adı geçmeyenler: henüz kargoya verilmemiş görünenler / IdeaSoft'ta kargoya verilmiş ama Aras'ta yok (DHL ya da hata)
    eksik: L.filter(s => yok(s) && !KARGO_GITTI.test(s.durum || '')).map(s => s.no),
    arasYok: L.filter(s => yok(s) && KARGO_GITTI.test(s.durum || '')).map(s => s.no),
    // 3+ iş günüdür yolda (teslim yok, sorun yok); guncel: gönderi son okumada da görüldü (durumu taze)
    yoldaHam: (() => { const bg = KE.isoGun(simdi), r = [];
      for (const s of eslesen) { const k = s.kargo; if (!k.tarih || k.teslim || k.sorun || /teslim|tamamlan/i.test(s.durum || '') || s.etiket === 'iptal') continue;
        const gun = KE.isGunuFark(k.tarih, bg); if (gun < 3) continue;
        const g = K.G[k.takip], o = K.okuma[k.firma || 'aras']; r.push({ no: s.no, gun, guncel: !!(g && o && g.son >= o.z - 120000) }); }
      return r.sort((a, b) => b.gun - a.gun); })(),
    teslimEdilmeyen: K.okuma.arasTE || null,
    virman: virmanListe().bekleyen.map(x => x.no),
    desi: desiUyarilari().uyarilar.map(x => ({ no: x.no, takip: x.takip, neden: x.neden, desi: x.desi, ucret: x.ucret }))
  };
  o.eslesmez = o.gonderiler.filter(g => !g.no && !g.kim && !g.kanal && g.tarih >= o.kimBas).map(g => g.takip);
  o.yolda = o.yoldaHam.filter(y => y.guncel); o.yoldaBilinmez = o.yoldaHam.filter(y => !y.guncel).length; delete o.yoldaHam;
  return o;
}
// ---- Logo kontrol: Logo Asistan'daki Satış Faturaları / Cari Liste tablolarını okuyup IdeaSoft siparişleriyle karşılaştırır (yalnızca okur) ----
async function logoOkuCalistir(yenile) {
    if (TEST && process.env.ENSAR_LOGO_DOSYA) { try { return JSON.parse(fs.readFileSync(process.env.ENSAR_LOGO_DOSYA, 'utf8')); } catch (e) { return { hata: String(e) }; } }
    if (process.platform !== 'win32') return { hata: 'Yalnızca Windows\'ta çalışır' };
    // betik arayüz dosyalarıyla gelir (küçük güncellemeyle değişebilsin); yoksa yerleşik yedeği
    let ps = '';
    try { ps = fs.readFileSync(arayuzDosya('logo-oku.ps1'), 'utf8'); } catch (e) {}
    if (!ps) ps = `
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
$A = [System.Windows.Automation.AutomationElement]
$kok = $A::RootElement
$w = $null
foreach ($x in $kok.FindAll([System.Windows.Automation.TreeScope]::Children, [System.Windows.Automation.Condition]::TrueCondition)) { try { if ($x.Current.Name -like '*Logo Asistan*') { $w = $x; break } } catch {} }
if (-not $w) { '{"hata":"Logo Asistan penceresi bulunamadı"}'; exit }
$gez = [System.Windows.Automation.TreeWalker]::RawViewWalker
$VP = [System.Windows.Automation.ValuePattern]::Pattern
$out = New-Object System.Collections.ArrayList
$sw = [Diagnostics.Stopwatch]::StartNew()
function Gez($e, $d) {
  if ($out.Count -ge 8000 -or $d -gt 18 -or $sw.ElapsedMilliseconds -gt 60000) { return }
  $t = ''; $n = ''; $k = ''; $v = ''; $y = 0; $x = 0
  try { $c = $e.Current; $t = ($c.ControlType.ProgrammaticName -replace 'ControlType\\.', ''); $n = $c.Name; $k = $c.ClassName
    $r = $c.BoundingRectangle; if (-not $r.IsEmpty -and -not [double]::IsInfinity($r.Y)) { $y = [int]$r.Y; $x = [int]$r.X } } catch {}
  try { $p = $null; if ($e.TryGetCurrentPattern($VP, [ref]$p)) { $v = $p.Current.Value } } catch {}
  [void]$out.Add([ordered]@{ d = $d; t = $t; n = $n; v = $v; k = $k; y = $y; x = $x })
  $ch = $null; try { $ch = $gez.GetFirstChild($e) } catch {}
  while ($ch -ne $null) { Gez $ch ($d + 1); try { $ch = $gez.GetNextSibling($ch) } catch { $ch = $null } }
}
Gez $w 0
[ordered]@{ pencere = $w.Current.Name; sure = $sw.ElapsedMilliseconds; dugum = $out } | ConvertTo-Json -Depth 4 -Compress
`;
    const gecici = path.join(app.getPath('temp'), 'ensar-logo-oku.ps1');
    fs.writeFileSync(gecici, '﻿' + ps, 'utf8');
    const sonuc = await new Promise(r => require('child_process').execFile('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', gecici].concat(yenile ? ['yenile'] : []), { windowsHide: true, maxBuffer: 64 * 1024 * 1024, timeout: 90000, encoding: 'utf8' }, (err, out, hata) => r({ err, out: String(out || ''), hata: String(hata || '') })));
    let v; try { v = JSON.parse(sonuc.out.trim().replace(/^﻿/, '')); } catch (e) { return { hata: 'Okunamadı: ' + (sonuc.hata || (sonuc.err && sonuc.err.message) || sonuc.out).slice(0, 400) }; }
    try { fs.writeFileSync(path.join(klasor('Raporlar'), 'logo-okuma.json'), JSON.stringify(v, null, 1)); } catch (e) {}
    return v;
}
const tlSayi = t => { const m = String(t == null ? '' : t).replace(/[^\d,.-]/g, ''); if (!m) return null; const n = parseFloat(m.replace(/\./g, '').replace(',', '.')); return isNaN(n) ? null : n; };
const tlYaz = n => n == null ? '?' : n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';
// Logo'nun farklı listeleri aynı sütunu farklı yazıyor ("TARİH"/"TARIH", "AÇIKLAMA"/"ACIKLAMA", "ÖZELKOD 1"/"OZELKOD1"): hepsini tek ada indir
const LOGO_SUTUN = { TARIH: 'TARİH', ACIKLAMA: 'AÇIKLAMA', OZELKOD1: 'ÖZELKOD 1', OZELKOD: 'ÖZELKOD', FATURATIPI: 'FATURA TIPI', CARIKODU: 'CARİ KODU', CARIUNVANI: 'CARİ ÜNVANI', BELGENO: 'BELGE NO', TOPLAMTUTAR: 'TOPLAM TUTAR', BAKIYE: 'BAKIYE' };
const logoSutunNorm = k => String(k || '').replace(/[İIı]/g, 'I').replace(/[Çç]/g, 'C').replace(/[Ğğ]/g, 'G').replace(/[Öö]/g, 'O').replace(/[Şş]/g, 'S').replace(/[Üü]/g, 'U').toUpperCase().replace(/[^A-Z0-9]/g, '');
const logoSutun = k => LOGO_SUTUN[logoSutunNorm(k)] || k;
function logoTablolar(v) {
  const fatura = [], cari = [];
  for (const t of (v.tablolar || [])) {
    const K = (t.sutun || []).map(logoSutun);
    const nesne = satir => { const a = String(satir).replace(/;$/, '').split(';'); const o = {}; // satır değeri sonda ';' ile biter
      // bir değerin içinde ';' varsa (adres gibi) sütunlar kayar: o zaman sondaki sütunları sondan say
      const fazla = a.length - K.length;
      K.forEach((k, i) => { if (!k) return; o[k] = ((fazla > 0 && i > K.length / 2 ? a[i + fazla] : a[i]) || '').trim(); });
      return o; };
    if (K.includes('BELGE NO') && K.includes('TOPLAM TUTAR')) t.satir.forEach(x => fatura.push(nesne(x)));
    else if (K.includes('CARİ KODU') && K.includes('BAKIYE')) t.satir.forEach(x => cari.push(nesne(x)));
  }
  return { fatura, cari };
}
const trTarihIso = t => { const m = /(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(t || ''); return m ? m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0') : ''; };
function oncekiIsGunu(iso) { const d = new Date(iso + 'T12:00'); do { d.setDate(d.getDate() - 1); } while (d.getDay() === 0); return KE.isoGun(d.getTime()); }
let logoCalisiyor = false;
async function logoKontrol(elle) {
  if (logoCalisiyor) return { hata: 'Kontrol zaten sürüyor' };
  logoCalisiyor = true;
  try {
    const v = await logoOkuCalistir(true);
    if (!v || v.hata) return { hata: (v && v.hata) || 'Okunamadı' };
    const { fatura: hamFatura, cari } = logoTablolar(v);
    // Satış Faturaları sunucu kipli: Logo yalnız ekrana gelen satırların değerini verir, ötekiler boş döner (28.12: 3186 satırın 23'ü)
    const fatura = hamFatura.filter(f => Object.values(f).some(x => x)), okunmayan = hamFatura.length - fatura.length;
    if (!fatura.length) return { hata: "Logo Asistan'da Satış Faturaları listesi bulunamadı. Satış Faturaları sekmesi açık olmalı." };
    const bugun = KE.isoGun(Date.now()), dun = oncekiIsGunu(bugun);
    const gunler = elle ? [dun, bugun] : [dun];
    const S = sipYukle();
    const webMi = f => !/trendyol|hepsiburada|n11|pazarama|amazon/i.test(f['AÇIKLAMA'] || '') && (/web|shop/i.test(f['ÖZELKOD 1'] || '') || /web|shop/i.test(f['ÖZELKOD'] || '') || /^\s*shop/i.test(f['AÇIKLAMA'] || ''));
    // entegrasyonun açtığı taslaklar (açıklaması henüz "SHOP - …" değil, fatura tipi boş) kesilmiş fatura değil: tutar/bakiye karşılaştırılmaz
    const kesildi = f => /^\s*shop\s*-/i.test(f['AÇIKLAMA'] || '') || !!String(f['FATURA TIPI'] || '').trim();
    const webGun = fatura.filter(f => gunler.includes(trTarihIso(f['TARİH'])) && webMi(f) && !/iade/i.test(f['FATURA TIPI'] || ''));
    const web = webGun.filter(kesildi), taslak = webGun.length - web.length;
    const cariM = {}; cari.forEach(c => { if (c['CARİ KODU']) cariM[c['CARİ KODU']] = c; });
    const nolar = new Set();
    const satirlar = web.map(f => {
      const no = ((f['AÇIKLAMA'] || '').match(/(\d{5,6})\s*$/) || [])[1] || ((f['BELGE NO'] || '').match(/(\d{5,6})/) || [])[1] || '';
      if (no) nolar.add(no);
      const s = no ? S[no] : null, toplam = tlSayi(f['TOPLAM TUTAR']), site = s ? tlSayi(s.tutar) : null;
      const c = cariM[f['CARİ KODU']], bakiye = c ? tlSayi(c['BAKIYE']) : null;
      const sorun = [];
      if (!no) sorun.push('Açıklamada sipariş numarası yok');
      else if (!s) sorun.push("Bu sipariş Ensar Asistan'da yok");
      if (site != null && toplam != null && Math.abs(site - toplam) > 0.05) sorun.push('Fatura ' + tlYaz(toplam) + ' ≠ site ' + tlYaz(site));
      if (bakiye != null && Math.abs(bakiye) > 0.05) sorun.push('Cari bakiye ' + tlYaz(bakiye));
      return { no, cari: f['CARİ KODU'] || '', unvan: f['CARİ ÜNVANI'] || '', tarih: trTarihIso(f['TARİH']), belge: f['BELGE NO'] || '', aciklama: f['AÇIKLAMA'] || '', toplam, site, bakiye, bakiyeOkundu: !!c, sorun };
    });
    const tarihler = fatura.map(f => trTarihIso(f['TARİH'])).filter(Boolean).sort(), sonLogo = tarihler[tarihler.length - 1] || '', ilkLogo = tarihler[0] || '';
    // listenin herhangi bir gününde faturası olan sipariş "faturasız" sayılmaz (fatura ertesi gün kesilmiş olabilir)
    const tumNo = new Set(nolar);
    fatura.forEach(f => { if (!webMi(f)) return; const n = ((f['AÇIKLAMA'] || '').match(/(\d{5,6})\s*$/) || [])[1] || ((f['BELGE NO'] || '').match(/(\d{5,6})/) || [])[1]; if (n) tumNo.add(n); });
    // listede kontrol edilen günün hiç faturası yoksa (tarih aralığı/yanlış liste) herkesi 'faturasız' sayma: yalnızca uyar
    // Liste süzülmüşse (ör. yalnızca gönderilmemiş faturalar) çoğu kesilmiş fatura görünmez: programda o gün faturalı sipariş sayısının yarısından azı listede varsa faturasız sayma
    const progFaturali = Object.values(S).filter(s => s && s.no && s.fatura && !s.iptal && gunler.includes(KE.isoGun(s.fatura.z))).length;
    const listedeGun = webGun.length;
    const suzulmus = !okunmayan && progFaturali >= 4 && listedeGun < progFaturali / 2;
    const gunSatir = suzulmus ? 0 : web.length;
    const faturasiz = !gunSatir || okunmayan ? [] : Object.values(S).filter(s => s && s.no && s.fatura && !s.fatura.ilkGorus && !s.fatura.el && !s.iptal && gunler.includes(KE.isoGun(s.fatura.z)) && (!ilkLogo || KE.isoGun(s.fatura.z) >= ilkLogo) && !tumNo.has(s.no)).map(s => ({ no: s.no, musteri: s.hesap || s.musteri || '', tutar: s.tutar || '' }));
    const uyari = [];
    if (sonLogo && sonLogo < gunler[gunler.length - 1]) uyari.push("Logo'daki Satış Faturaları listesi " + sonLogo + " tarihine kadar; Bitiş Tarihi'ni güncelleyip yenile.");
    if (suzulmus) uyari.push("Logo'daki Satış Faturaları listesi süzülmüş görünüyor (" + gunler.join(', ') + ' için programda ' + progFaturali + ' faturalı sipariş var, listede ' + listedeGun + '): faturasız sipariş kontrolü yapılmadı. Listeyi filtresiz (tüm faturalar) açıp yenile.');
    else if (!gunSatir && !okunmayan) uyari.push("Logo'daki listede " + gunler.join(', ') + ' tarihli kesilmiş fatura görünmüyor: faturasız sipariş kontrolü yapılmadı. Satış Faturaları listesinin (tüm faturalar) tarih aralığını kontrol edip yenile.');
    if (okunmayan) uyari.unshift('Logo ' + hamFatura.length + ' satırın yalnızca ' + fatura.length + " tanesini verdi (ekranda görünenler). Hepsine bakabilmem için Satış Faturaları'nda AÇIKLAMA sütununu SHOP ile süz, sonra Şimdi kontrol et'e bas.");
    if (taslak) uyari.push(taslak + ' web siparişi Logo\'da henüz taslak (açıklama girilmemiş, fatura tipi boş): bunların tutarı ve bakiyesi kontrol edilmedi.');
    if (!cari.length) uyari.push("Cari Liste okunamadı: bakiyeler kontrol edilmedi (Cari Liste sekmesi açık ve dolu olmalı).");
    else if (satirlar.some(x => !x.bakiyeOkundu)) uyari.push("Bazı cariler Cari Liste'de görünmüyor: onların bakiyesi kontrol edilmedi.");
    const r = { z: Date.now(), elle: !!elle, gunler, satirlar, faturasiz, sorunSay: satirlar.filter(x => x.sorun.length).length + faturasiz.length, faturaOkunan: fatura.length, cariOkunan: cari.length, uyari, sure: v.sure || 0, yenilenen: v.yenilenen || 0 };
    try { fs.writeFileSync(path.join(klasor(), 'logo-kontrol.json'), JSON.stringify(r, null, 1)); } catch (e) {}
    if (pencere && !pencere.isDestroyed()) pencere.webContents.send('logo-kontrol', r);
    if (!elle) {
      if (r.sorunSay) bildir({ baslik: 'Logo kontrol: ' + r.sorunSay + ' sorun', metin: satirlar.filter(x => x.sorun.length).slice(0, 3).map(x => (x.unvan || x.cari) + ' (' + x.cari + '): ' + x.sorun[0]).concat(faturasiz.slice(0, 2).map(x => '#' + x.no + ' ' + x.musteri + ": Logo'da fatura yok")).join('\n'), gid: 'logo', kalici: true });
      else if (!satirlar.length) bildir({ baslik: 'Logo kontrol yapılamadı', metin: okunmayan ? "Logo faturaların yalnız ekranda görünen " + fatura.length + " satırını verdi, içlerinde dünün site faturası yok. Satış Faturaları'nda AÇIKLAMA sütununu SHOP ile süzersen bakabilirim." : 'Listede önceki iş gününün site faturası yok. Satış Faturaları tarih aralığını kontrol et.', gid: 'logo' });
      else bildir({ baslik: 'Logo kontrol tamam', metin: satirlar.length + ' WEB faturası kontrol edildi, sorun yok.', gid: 'logo' });
    }
    return r;
  } finally { logoCalisiyor = false; }
}
// her iş günü 08:30'dan sonra, Logo Asistan açıksa günde bir kez; açık değilse 12:00'ye kadar yeniden dener
let logoSonDeneme = 0;
// ---- Logo izleme: sipariş fişi faturaya çevrilince programda çıktı + fatura işaretlenir (logo-izle.js) ----
// Hafif: yalnızca Logo Asistan süreçlerinin pencere başlıklarına bakar (Win32 EnumWindows, saniyede bir); Logo'ya dokunmaz, tıklamaz.
const LOGO_IZLE_PS = `
param([int]$ana = 0)
$ErrorActionPreference = 'Continue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
try {
Add-Type -TypeDefinition @"
using System; using System.Text; using System.Collections.Generic; using System.Runtime.InteropServices;
public static class EnsarPencere2 {
  public delegate bool Gez(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(Gez f, IntPtr l);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
  public static List<string> Hepsi() {
    var l = new List<string>();
    EnumWindows((h, x) => { if (!IsWindowVisible(h)) return true; uint p; GetWindowThreadProcessId(h, out p);
      var sb = new StringBuilder(1024); GetWindowText(h, sb, 1024); var t = sb.ToString(); if (t.Length > 0) l.Add(p.ToString() + "|" + t); return true; }, IntPtr.Zero);
    return l;
  }
}
"@
} catch { [Console]::Out.WriteLine((ConvertTo-Json -Compress -InputObject @{ hata = 'Add-Type: ' + $_.Exception.Message })); exit 1 }
$son = ''; $nabiz = [DateTime]::MinValue
while ($true) {
  if ($ana -gt 0 -and -not (Get-Process -Id $ana -ErrorAction SilentlyContinue)) { exit }
  $pid2 = @{}
  foreach ($p in (Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.ProcessName -like '*logo*' })) { $pid2[[string]$p.Id] = 1 }
  $hepsi = @()
  try { $hepsi = @([EnsarPencere2]::Hepsi()) } catch { [Console]::Out.WriteLine((ConvertTo-Json -Compress -InputObject @{ hata = 'Enum: ' + $_.Exception.Message })); Start-Sleep -Seconds 5; continue }
  $w = New-Object System.Collections.ArrayList
  foreach ($x in $hepsi) { $i = $x.IndexOf('|'); $pp = $x.Substring(0, $i); $t = $x.Substring($i + 1)
    if ($pid2.ContainsKey($pp) -or $t -match 'Logo Asistan|S[İI]PAR[İI][SŞ] *-|Fatura Tipi|rsaliye') { [void]$w.Add($t) } }
  $j = ConvertTo-Json -Compress -InputObject @{ w = @($w) }
  $simdi = [DateTime]::Now
  if ($j -ne $son -or ($simdi - $nabiz).TotalSeconds -gt 60) {
    $o = ConvertTo-Json -Compress -InputObject @{ w = @($w); p = $pid2.Count; n = $hepsi.Count }
    [Console]::Out.WriteLine($o); [Console]::Out.Flush(); $son = $j; $nabiz = $simdi }
  Start-Sleep -Milliseconds 700
}
`;
let logoIzleSurec = null, logoIzleSon = 0;
const LIZ = {}; // durum makinesi
let logoIzleOnceki = '';
function logoIzleLog(satir) {
  try { const d = path.join(klasor('Raporlar'), 'logo-izle.log'); try { if (fs.statSync(d).size > 300000) fs.renameSync(d, d + '.eski'); } catch (e) {} fs.appendFileSync(d, new Date().toLocaleString('tr-TR') + '  ' + satir + '\n'); } catch (e) {}
}
function logoIzleDur() { if (logoIzleSurec) { try { logoIzleSurec.kill(); } catch (e) {} logoIzleSurec = null; } }
function logoIzleBaslat() {
  logoIzleDur();
  try { const y = arayuzDosya('logo-izle.js'); if (y && !y.startsWith(path.join(__dirname, 'app'))) { delete require.cache[require.resolve(y)]; LI = require(y); } } catch (e) { logoIzleLog('logo-izle.js yüklenemedi: ' + e.message); }
  if (process.platform !== 'win32' || TEST || (ayar.logoIzle === false && ayar.logoPanel === false) || app.cikiliyor) return;
  if (Date.now() - logoIzleSon < 60000) { setTimeout(logoIzleBaslat, 60000); return; } // çökmeye karşı en fazla dakikada bir
  logoIzleSon = Date.now();
  try {
    const gecici = path.join(app.getPath('temp'), 'ensar-logo-izle.ps1');
    let ps = ''; try { ps = fs.readFileSync(arayuzDosya('logo-izle.ps1'), 'utf8'); } catch (e) {}
    fs.writeFileSync(gecici, '﻿' + (ps || LOGO_IZLE_PS), 'utf8');
    const cp = require('child_process').spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', gecici, String(process.pid)], { windowsHide: true });
    logoIzleSurec = cp; let tampon = '';
    cp.stdout.setEncoding('utf8');
    cp.stdout.on('data', v => { tampon += v; let i; while ((i = tampon.indexOf('\n')) >= 0) { const satir = tampon.slice(0, i).trim(); tampon = tampon.slice(i + 1); if (satir) logoIzleSatir(satir); } });
    let hata = ''; cp.stderr.setEncoding('utf8'); cp.stderr.on('data', v => { hata = (hata + v).slice(-600); });
    cp.on('exit', k => { if (logoIzleSurec === cp) { logoIzleSurec = null; logoIzleLog('izleyici kapandı (' + k + ') ' + hata.replace(/\s+/g, ' ').slice(0, 300)); if (!app.cikiliyor && (ayar.logoIzle !== false || ayar.logoPanel !== false)) setTimeout(logoIzleBaslat, 60000); } });
    logoIzleLog('izleyici başladı');
  } catch (e) { logoIzleLog('başlatılamadı: ' + e.message); }
}
function logoIzleSatir(satir) {
  let v; try { v = JSON.parse(satir.replace(/^﻿/, '')); } catch (e) { return; }
  if (v.hata) { logoIzleLog('hata: ' + v.hata); return; }
  if (v.neden) { LIZ.sonSekme = { ad: String(v.sekme || ''), z: Date.now() }; logoIzleLog('sekme (' + v.neden + '): ' + (v.sekme || '-') + (v.sekmeHata ? ' HATA ' + v.sekmeHata : '') + ' · ' + (v.sekmeler || []).slice(0, 12).join(' | ') + ' · ' + (v.dugum || 0) + ' düğüm ' + (v.sure || 0) + ' ms'); return; }
  if (v.on !== undefined && !(Date.now() - (LP.nobetZ || 0) < 4000)) lpEkran(v.on); // hızlı nöbet çalışırken yavaş izleyicinin eski bilgisi kutuları geri getirmesin
  if (v.n !== undefined && (LIZ.nabiz = (LIZ.nabiz || 0) + 1) <= 6) logoIzleLog('nabız: logo süreci ' + v.p + ', pencere ' + v.n + ', izlenen ' + (Array.isArray(v.w) ? v.w.length : 0));
  const w = Array.isArray(v.w) ? v.w : (v.w ? [v.w] : []);
  LIZ.sonW = w; lzKanca(w);
  const g = LI.cozumle(w), ozet = (g.fis ? g.fis.cari + ' ' + g.fis.ad : '-') + (g.diyalog ? ' +FATURA TİPİ' : '');
  // teşhis: ilk 40 değişimde başlıkları aynen yaz (Logo başlık biçimi farklıysa kalıbı buradan düzeltiriz)
  if (ozet !== logoIzleOnceki) { logoIzleOnceki = ozet; logoIzleLog('ekran: ' + ozet + ((LIZ.ham = (LIZ.ham || 0) + 1) <= 40 ? '   [' + w.map(x => String(x).slice(0, 90)).join(' | ') + ']' : '')); }
  const f = LI.adim(LIZ, g, Date.now());
  if (f && ayar.logoIzle !== false) logoFaturaIsle(f);
}
// Logo'ya dair yeni kurallar logo-izle.js'teki kanca() içinde (arayüz paketiyle güncellenir, kurulum gerekmez).
// kanca yalnız bu API ile çalışır: Logo'ya YAZMAZ; okuyucu komutları salt okur.
const LZ_API = {
  siparisler: () => sipYukle(),
  isaretle: (no, alanlar) => { const s = sipYukle()[String(no)]; if (!s || !alanlar || typeof alanlar !== 'object') return null; Object.assign(s, alanlar); sipKaydet(); sipYay(s); return s; },
  oku: (komut, cb) => { if ((process.platform !== 'win32' || TEST) && !global.ensarSahteOkuyucu) { cb && cb({ hata: 'yalnız Windows' }); return false; } return lpFisKomut(komut, cb); },
  log: t => logoIzleLog(String(t).slice(0, 1500)),
  bildir: (baslik, metin) => bildir({ baslik: String(baslik).slice(0, 120), metin: String(metin).slice(0, 400), gid: 'logo-kanca' }),
  ayar: () => ayar,
  // Logo'da açık Cari Kart'ın okunan alanları (logo-izle.js kanca) → panel karşılaştırır; null = kapandı
  cariBildir: a => { LP.cari = a ? Object.assign({}, a, { z: Date.now() }) : null; if (!a) gelLogo('cari', []); const imz = a ? JSON.stringify([a.kod, a.unvan, a.tck, a.vergiNo, a.gsm, a.adres]) : ''; if (a && imz !== LP.cariImza) gelOlay('Logo', 'Cari Kart okundu: ' + (a.unvan || a.kod || '?'), 'Kod ' + (a.kod || '-') + ' · Tck No ' + (a.tck || '-') + ' · Vergi No ' + (a.vergiNo || '-')); LP.cariImza = imz; lpGonder(); },
  gel: () => gelAcik(), isaret: (grup, kutular) => gelLogo(grup, kutular)
};
function lzKanca(w) { try { if (LI.kanca) LI.kanca(LZ_API, w || [], Date.now()); } catch (e) { if ((LIZ.kancaHata = (LIZ.kancaHata || 0) + 1) <= 5) logoIzleLog('kanca hata: ' + e.message); } }
setInterval(() => { if (LIZ.sonW && LIZ.sonW.length) lzKanca(LIZ.sonW); }, 700);
function logoFaturaIsle(f) {
  const S = sipYukle(), z = Date.now();
  if (!f.cari && LIZ.sonSekme && z - LIZ.sonSekme.z < 90000) { const k = LI.sekmeCoz && LI.sekmeCoz(LIZ.sonSekme.ad); if (k) f = Object.assign({}, f, k); }
  const b = LI.siparisBul(f, S, z);
  gelOlay('Logo', 'Fatura kesildi → ' + (b.no ? '#' + b.no : 'sipariş bulunamadı'), (f.ad || '') + ' · ' + b.neden);
  logoIzleLog('faturalandı: ' + f.cari + ' ' + f.ad + ' → ' + (b.no ? '#' + b.no : 'sipariş yok') + ' (' + b.neden + ')');
  if (!b.no || !S[b.no]) { bildir({ baslik: "Logo'da fatura kesildi", metin: f.ad + ' (' + f.cari + ')\nProgramda eşleşen sipariş bulunamadı (' + b.neden + '): faturayı elle işaretle.', gid: 'logo-izle' }); return; }
  const s = S[b.no];
  if (s.fatura) return;
  s.fatura = { z, el: false, d: 'logo' }; delete s.faturaSor;
  if (!(s.cikti || []).length) { s.cikti = s.cikti || []; s.cikti.push({ z, b: "Logo'dan fatura ile çıktı (otomatik)" }); }
  s.logoFatura = { z, cari: f.cari, ad: String(f.ad || '').slice(0, 80), neden: b.neden };
  sipKaydet(); sipYay(s);
  const hv = s.havale && s.havale.durum === 'bekliyor';
  bildir({ baslik: '#' + s.no + " faturalandı (Logo)", metin: (s.hesap || s.musteri || f.ad) + (s.tutar ? ' · ' + s.tutar : '') + '\nÇıktı ve fatura işaretlendi.' + (hv ? '\n⚠ Havalesi programda hâlâ gelmedi görünüyor!' : '') + (b.neden === 'ad' ? '\n(Ada göre eşleşti; yanlışsa programda fatura işaretini kaldır.)' : ''), gid: 'logo-izle' });
}
/* ---------------- Logo yanı paneli ---------------- */
// Logo Asistan öndeyken penceresinin sağ alt köşesine yapışan küçük panel: açık sipariş, Logo'daki ünvanla karşılaştırma,
// "SHOP - DHL - <no>" açıklaması ve kargo ücreti (tek tıkla kopyala). Panel odak almaz (Logo'da yazmaya devam edilir).
const LP = { fisVeri: null, fisZ: 0, fisBekle: 0, fisSurec: null, fisLog: 0, hesap: null, on: false, r: null, son: null, sonZ: 0, fis: null, fisZ: 0, okuyor: false, zaman: [], gizliBuTur: false, pencere: null, h: 230, w: 360, cari: null };
const LPH_W = 680, LPH_H = 560;
function lpAcik() { return ayar.logoPanel !== false; }
function lpPencere() {
  if (LP.pencere && !LP.pencere.isDestroyed()) return LP.pencere;
  const w = new BrowserWindow({ width: LP.w, height: LP.h, frame: false, resizable: false, alwaysOnTop: true, skipTaskbar: true, show: false, focusable: false, minimizable: false,
    backgroundColor: '#1F1F22', icon: IKON, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false } });
  w.setAlwaysOnTop(true, 'pop-up-menu');
  w.loadFile(arayuzDosya('logo-panel.html'));
  w.webContents.on('did-finish-load', () => lpGonder(true));
  LP.pencere = w; return w;
}
function lpKonum() {
  const w = LP.pencere; if (!w || w.isDestroyed() || !LP.r) return;
  let d = LP.r; try { if (process.platform === 'win32') d = screen.screenToDipRect(null, LP.r); } catch (e) {}
  const o = ayar.logoPanelOfs || { sag: 24, alt: 64 };
  const sag = Number.isFinite(+o.sag) ? +o.sag : 24, x = Math.round(Math.max(d.x, Math.min(d.x + d.width - LP.w, d.x + d.width - LP.w - sag))), alt = d.y + d.height;
  // üst kenar sabit: büyütünce aşağı doğru açılır, küçültünce aynı yere döner. Sığmazsa yalnız büyükken geçici olarak yukarı kayar (kayıtlı yer değişmez)
  if (o.ust === undefined && ayar.logoPanelOfs) o.ust = Math.max(0, Math.round(d.height - LP.h - o.alt));
  const y = Math.round(Math.max(d.y, o.ust === undefined ? alt - LP.h - o.alt : Math.min(d.y + o.ust, alt - LP.h - 8)));
  w.setBounds({ x, y, width: LP.w, height: LP.h });
}
function lpEkran(on) {
  const p = String(on || '').split('|');
  const once = LP.on;
  LP.on = p[0] === '1' && p[1] !== '1';
  if (p.length >= 6) { const L = +p[2], T = +p[3], R = +p[4], B = +p[5]; if (R > L && B > T) LP.r = { x: L, y: T, width: R - L, height: B - T }; }
  if (LP.on && !once) { // Logo öne geldi: sekmeyi hemen ve birkaç kez daha oku (sipariş/fatura sekmesi sonradan açılabilir)
    LP.gizliBuTur = false; LP.zaman.forEach(clearTimeout); LP.zaman = [1500, 6000, 15000, 30000].map(ms => setTimeout(() => { if (LP.on && !(LP.form && Date.now() - LP.form.z < 8000)) lpSekmeOku(); }, ms)); // fiş alanları okunuyorsa ayrı süreç açma
    LP.iz = '';
  }
  if (!LP.on && once) { LP.zaman.forEach(clearTimeout); LP.zaman = []; }
  if (LP.on !== once) { try { gelCiz(); } catch (e) {} } // işaretler Logo'yla birlikte anında gelir gider
  lpGoster();
}
function lpGoster() {
  if (app.cikiliyor) return; // kapanırken paneli yeniden açma: program yarım açık kalıyordu (29.12 'Object has been destroyed')
  if (!lpAcik() || !LP.on || LP.gizliBuTur || !LP.r) { if (LP.pencere && !LP.pencere.isDestroyed() && LP.pencere.isVisible()) LP.pencere.hide(); if (LP.hesap && !LP.hesap.isDestroyed() && LP.hesap.isVisible()) LP.hesap.hide(); return; }
  if (LP.hesap && !LP.hesap.isDestroyed() && LP.hesapAcik && !LP.hesap.isVisible()) LP.hesap.showInactive();
  // her adım ayrı: biri hata verse de panel görünsün (2.16: panel hiç gelmiyordu)
  const w = lpPencere();
  try { lpKonum(); } catch (e) { lpHata('konum', e); }
  try { if (w.isMinimized()) w.restore(); if (!w.isVisible()) { w.showInactive(); w.setAlwaysOnTop(true, 'pop-up-menu'); } } catch (e) { lpHata('göster', e); }
  try { lpGonder(); } catch (e) { lpHata('bilgi', e); }
}
function lpHata(ne, e) { if ((LP.hataN = (LP.hataN || 0) + 1) <= 20) logoIzleLog('PANEL ' + ne + ': ' + (e && e.message || e)); }
// Panel nöbeti: görünmesi gerekirken küçülmüş (Win+D), ekran dışında ya da çökmüşse geri getirir. Görev çubuğunda yeri olmadığı için kullanıcı kendisi getiremez.
function lpDenetle() {
  if (app.cikiliyor || !lpGorunur() || !LP.r) return '';
  const w = LP.pencere; let s = '';
  if (!w || w.isDestroyed()) s = 'yok';
  else if (w.webContents.isCrashed()) { s = 'çökmüş'; w.destroy(); LP.pencere = null; }
  else if (w.isMinimized()) s = 'küçülmüş';
  else if (!w.isVisible()) s = 'gizli';
  else { const b = w.getBounds(), a = screen.getDisplayMatching(b).bounds, en = Math.min(b.x + b.width, a.x + a.width) - Math.max(b.x, a.x), boy = Math.min(b.y + b.height, a.y + a.height) - Math.max(b.y, a.y);
    if (en < 60 || boy < 20) { s = 'ekran dışında ' + JSON.stringify(b); delete ayar.logoPanelOfs; ayarKaydet(); } }
  if (!s) { if (LP.denetN === undefined) { LP.denetN = 0; logoIzleLog('panel görünür: ' + JSON.stringify(w.getBounds()) + ' yer ' + JSON.stringify(ayar.logoPanelOfs || null)); } return ''; }
  if ((LP.denetN = (LP.denetN || 0) + 1) <= 20) logoIzleLog('panel ' + s + ' → geri getirildi');
  lpGoster(); return s;
}
setInterval(() => { try { lpDenetle(); } catch (e) { lpHata('denetim', e); } }, 1500);
function lpSekmeOku() {
  if (LP.okuyor || process.platform !== 'win32' || TEST) return;
  LP.okuyor = true; lpGonder();
  try {
    const gecici = path.join(app.getPath('temp'), 'ensar-logo-sekme.ps1');
    let ps = ''; try { ps = fs.readFileSync(arayuzDosya('logo-sekme.ps1'), 'utf8'); } catch (e) {}
    if (!ps) { LP.okuyor = false; return; }
    fs.writeFileSync(gecici, '\ufeff' + ps, 'utf8');
    const cp = require('child_process').spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', gecici], { windowsHide: true });
    let out = ''; cp.stdout.setEncoding('utf8'); cp.stdout.on('data', v => { out += v; });
    const bit = setTimeout(() => { try { cp.kill(); } catch (e) {} }, 12000);
    cp.on('exit', () => {
      clearTimeout(bit); LP.okuyor = false;
      const satir = out.split('\n').map(x => x.trim()).filter(Boolean).pop();
      let v = null; try { v = JSON.parse(String(satir || '').replace(/^\ufeff/, '')); } catch (e) {}
      if (v && !v.sekmeHata) { LP.fis = LI.fisCoz ? LI.fisCoz(LI.sekmeSec ? LI.sekmeSec(v) : (v.aktif || v.sekme || '')) : null; LP.fisZ = Date.now(); }
      if (v && v.sekmeHata && (LP.hataSay = (LP.hataSay || 0) + 1) <= 5) logoIzleLog('panel sekme: ' + v.sekmeHata);
      lpGonder();
    });
  } catch (e) { LP.okuyor = false; logoIzleLog('panel sekme başlatılamadı: ' + e.message); }
}
function lpSonGorulen(no) { no = String(no || '').replace(/\D/g, ''); if (!no) return; LP.son = no; LP.sonZ = Date.now(); if (LP.pencere && !LP.pencere.isDestroyed() && LP.pencere.isVisible()) lpGonder(); }
function lpDurum() {
  const S = sipYukle(), z = Date.now();
  if (!LI.panelSiparis) return { hazir: false };
  const cariA = LP.cari && z - LP.cari.z < 15000 ? LP.cari : null;
  let fis = LP.fis && z - LP.fisZ < 10 * 60000 ? LP.fis : null;
  { const f = LP.form && z - LP.form.z < 12000 ? LP.form : null; if (f && f.alan.cari && f.alan.unvan && f.alan.unvan.dg) fis = { cari: f.alan.cari.dg.toUpperCase(), ad: f.alan.unvan.dg, kaynak: 'form' }; } // ekrandaki fişin kendisi
  if (!fis && cariA && cariA.unvan) fis = { cari: String(cariA.kod || '').toUpperCase(), ad: cariA.unvan, kaynak: 'cari' }; // fiş sekmesi yok, Cari Kart açık
  const k = LI.panelSiparis(S, fis, LP.son, LP.sonZ, z);
  // fişteki Belge No '1-12345' sipariş numarasının kendisi: ada göre tahminden önce gelir
  { const f = LP.form && z - LP.form.z < 12000 ? LP.form : null; if (f && f.no && S[f.no] && k.no !== f.no && !cariA) Object.assign(k, { no: f.no, durum: 'tutuyor', oneri: null, adaylar: [] }); }
  const ozet = no => { const s = S[no]; if (!s) return null; if (LI.panelOzet) return LI.panelOzet(s);
    const f = LI.logoFirma(s), ku = LI.tlSayi(s.kargoUcret), top = LI.tlSayi(s.tutar);
    return { no: s.no, ad: s.faturaAd || s.musteri || s.alici || s.hesap || '', musteri: s.musteri || '', faturaAd: s.faturaAd || '', alici: s.alici || '', ref: s.ref || '', tarih: s.tarih || '', durum: s.durum || '', iptal: !!s.iptal,
      firma: f, aciklama: f ? LI.logoAciklama(s, f) : '', aciklamaDhl: LI.logoAciklama(s, 'dhl'), aciklamaAras: LI.logoAciklama(s, 'aras'),
      kargo: ku, kargoHaric: ku == null ? null : Math.round(ku / 1.2 * 10000) / 10000, toplam: top, ziraat: /^ORDER-/i.test(s.ref || ''),
      havale: !!(s.havale && s.havale.durum === 'bekliyor'), faturaFark: s.faturaFark || '', faturali: !!s.fatura, logoKopya: s.logoKopya || 0 }; };
  const fv = LP.fisVeri && z - LP.fisZ < 12000 ? LP.fisVeri : null;
  let hesap = null; try { if (fv && k.no && LI.fisHesap && S[k.no]) hesap = LI.fisHesap(fv, S[k.no]); } catch (e) {}
  const logo = fv ? { okundu: !fv.yok && !fv.hata, yok: !!fv.yok, hata: fv.hata || '', ms: fv.ms || 0, z: LP.fisZ } : { okundu: false, bekliyor: true };
  let kontrol = null; const fm = LP.form && z - LP.form.z < 12000 ? LP.form : null;
  try { if (fm && k.no && LI.fisKontrol) kontrol = LI.fisKontrol(fm, fv, hesap, S[k.no]); } catch (e) {}
  if (gelAcik()) { try { if (cariA && LI.cariKontrol) {} else if (fm || fv) gelLogo('fis', (fm && LI.fisKutular ? LI.fisKutular(fm, kontrol) : []).concat(fv && LI.hucreKutular ? LI.hucreKutular(fv, hesap) : [])); } catch (e) {} }
  let cari = null; try { if (cariA && k.no && LI.cariKontrol) cari = LI.cariKontrol(cariA, S[k.no]); } catch (e) {}
  return { hazir: true, hesapAcik: !!LP.hesapAcik, logo, hesap, cari, kontrol, okuyor: LP.okuyor, fis, durum: k.durum, s: k.no ? ozet(k.no) : null, oneri: k.oneri ? ozet(k.oneri) : null, adaylar: (k.adaylar || []).map(ozet).filter(Boolean) };
}
function lpGonder(zorla) { const d = lpDurum(), im = JSON.stringify(d, (k, v) => k === 'z' || k === 'ms' ? undefined : v); if (!zorla && im === LP.gonderilen && Date.now() - (LP.gonderZ || 0) < 15000) return; LP.gonderilen = im; LP.gonderZ = Date.now(); // aynı bilgi yeniden çizilmesin (tıklama kaçmasın)
  for (const w of [LP.pencere, LP.hesap]) if (w && !w.isDestroyed()) { try { w.webContents.send('lp-durum', d); } catch (e) {} } }
// Logo'daki açık fişin satır tablosu: kalıcı ama boşta bekleyen okuyucu (logo-fis.ps1); yalnızca panel görünürken ve Logo öndeyken istenir
function lpFisSurec() {
  if (LP.fisSurec || process.platform !== 'win32' || TEST) return LP.fisSurec;
  try {
    let ps = ''; try { ps = fs.readFileSync(arayuzDosya('logo-fis.ps1'), 'utf8'); } catch (e) {}
    if (!ps) return null;
    const gecici = path.join(app.getPath('temp'), 'ensar-logo-fis.ps1');
    fs.writeFileSync(gecici, '\ufeff' + ps, 'utf8');
    const cp = require('child_process').spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', gecici], { windowsHide: true });
    LP.fisSurec = cp; let tampon = '';
    cp.stdout.setEncoding('utf8');
    cp.stdout.on('data', v => { tampon += v; let i; while ((i = tampon.indexOf('\n')) >= 0) { const satir = tampon.slice(0, i).trim(); tampon = tampon.slice(i + 1); if (satir) lpFisSatir(satir); } });
    cp.on('exit', k => { if (LP.fisSurec === cp) { LP.fisSurec = null; LP.fisBekle = 0; LP.kuyruk = []; LP.nobetZ = 0; LP.onHam = ''; if (Date.now() - (LP.dogdu || 0) < 8000) LP.basla = Date.now() + Math.min(60000, 5000 * Math.pow(2, LP.cokme = (LP.cokme || 0) + 1)); else LP.cokme = 0; /* üst üste açılamıyorsa bilgisayarı yorma */ logoIzleLog('fiş okuyucu kapandı (' + k + ')'); } });
    cp.stdin.on('error', () => {});
  } catch (e) { logoIzleLog('fiş okuyucu başlatılamadı: ' + e.message); LP.fisSurec = null; }
  return LP.fisSurec;
}
function lpFisSatir(satir) {
  let v; try { v = JSON.parse(satir.replace(/^\ufeff/, '')); } catch (e) { return; }
  if (v.hazir) return;
  if (v.nobet) { LP.nobetZ = Date.now(); lpIzSonuc(v); return; } // değişince kendiliğinden gelir, sırayı beklemez
  const cb = (LP.kuyruk || []).shift();
  if (cb) { try { cb(v); } catch (e) {} return; }
  lpFisSonuc(v);
}
// okuyucuya komut (oku | cari | ...): yanıtlar sırayla gelir
function lpFisKomut(komut, cb) {
  if (TEST && global.ensarSahteOkuyucu) { global.ensarSahteOkuyucu(komut, cb); return true; }
  const cp = lpFisSurec(); if (!cp) { cb && cb({ hata: 'okuyucu yok' }); return false; }
  try { (LP.kuyruk = LP.kuyruk || []).push(cb || (() => {})); cp.stdin.write(String(komut).replace(/[\r\n]/g, '') + '\n'); return true; } catch (e) { LP.kuyruk.pop(); cb && cb({ hata: e.message }); return false; }
}
function lpFisSonuc(v) {
  LP.fisBekle = 0; LP.fisVeri = v; LP.fisZ = Date.now();
  { const im = v.hata || (v.yok ? 'yok' : (v.satir || []).join('|')); v.degisti = im !== LP.fisImza; LP.fisImza = im; }
  if (gelAcik() && v.degisti) { gelOlay('Logo', v.hata ? 'Fiş okunamadı: ' + v.hata : v.yok ? 'Fiş tablosu ekranda değil' : 'Fiş okundu: ' + (v.satir || []).length + ' satır (' + (v.ms || 0) + ' ms)', (v.satir || []).slice(0, 4).join('\n')); }
  // teşhis: ilk okumalar ve her başarısızlığın ilk birkaçı
  if ((LP.fisLog = (LP.fisLog || 0) + 1) <= 6 || (v.yok && LP.fisLog <= 30)) logoIzleLog('fiş okuma: ' + (v.hata ? 'HATA ' + v.hata : v.yok ? 'tablo bulunamadı' : (v.satir || []).length + ' satır · sütunlar: ' + (v.sutun || []).join(' | ') + ' · ilk: ' + String((v.satir || [])[0] || '').slice(0, 160)) + ' · ' + (v.ms || 0) + ' ms ' + (v.dugum || 0) + ' düğüm (' + (v.kaynak || '') + ')');
  lpGonder();
}
// Okuma turu (2.2): 'iz' = yalnız Win32 nöbeti (Logo'ya mesaj gitmez), 0,13 sn'de bir. Sekme, kutu ya da imleç değişince hemen okunur;
// değişmediyse alanlar 0,7, satırlar 1 sn'de bir tazelenir. Okuma uzun sürerse ara kendiliğinden açılır.
const lpGorunur = () => LP.on && !LP.gizliBuTur && lpAcik();
function lpFisIste() { LP.fisSonra = 0; }
function lpTur() {
  const sahte = TEST && global.ensarSahteOkuyucu; // test: sahte Logo okuyucusu
  if (((process.platform !== 'win32' || TEST) && !sahte) || app.cikiliyor || (ayar.logoPanel === false && !gelAcik())) return;
  const z = Date.now();
  if (!LP.fisSurec && !sahte) { if (!(LIZ.sonW || []).length || z < (LP.basla || 0)) return; LP.basla = z + 5000; LP.dogdu = z; LP.izBek = 0; LP.formBek = 0; LP.fisBekle = 0; lpFisSurec(); if (!LP.pencere || LP.pencere.isDestroyed()) lpPencere(); return; } // Logo açılınca önceden hazırla
  if (!(z - (LP.nobetZ || 0) < 4000) && !(LP.izBek && z - LP.izBek < 4000) && z - (LP.izZ || 0) >= (LP.on ? 130 : LP.anaYok ? 2000 : 220)) { LP.izBek = z; LP.izZ = z; lpFisKomut('iz', lpIzSonuc); }
  if (!lpGorunur()) return;
  if (LI.fisForm && !(LP.formBek && z - LP.formBek < 6000) && z >= (LP.formSonra || 0)) { LP.formBek = z; lpFisKomut('form', lpFormSonuc); }
  if (!(LP.fisBekle && z - LP.fisBekle < 6000) && z >= (LP.fisSonra || 0)) { LP.fisBekle = z; lpFisKomut(gelAcik() ? 'oku yer' : 'oku', v => { if (v.kes) { LP.fisBekle = 0; LP.fisSonra = 0; return; } lpFisSonuc(v); if ((LP.hizLog = (LP.hizLog || 0) + 1) <= 12) logoIzleLog('satır okuma süresi: ' + (v.ms || 0) + ' ms, ' + (v.satir || []).length + ' satır'); LP.fisSonra = Date.now() + (v.yok ? 4000 : Math.min(4000, Math.max(LP.hesapAcik ? 600 : 800, (v.ms || 0) * 8))); }); }
}
function lpIzSonuc(v) {
  LP.izBek = 0; if (!v || v.iz === 'hata' || v.iz === undefined) return;
  LP.anaYok = !v.on; if (v.on && v.on !== LP.onHam) { LP.onHam = v.on; lpEkran(v.on); }
  // Cari Kart açıldı / kapandı: başlık izleyicisini beklemeden
  const c = v.cari && v.cari !== '0' ? v.cari : ''; if (c !== (LP.cariP || '')) { LP.cariP = c; const w = (LIZ.sonW || []).filter(t => !/^\s*Cari Kart/i.test(t)); if (c) { w.push('Cari Kart'); gelLogo('fis', []); } LIZ.sonW = w; lzKanca(w); }
  { const im = JSON.stringify(v.engel || []); if (im !== LP.engelIm) { LP.engelIm = im; LP.engel = v.engel || []; if (LP.engel.length && (LP.engelLog = (LP.engelLog || 0) + 1) <= 6) logoIzleLog('üstteki pencere: ' + im); try { gelCiz(); } catch (e) {} } } // Logo'nun kendi küçük penceresi açıldı/kapandı
  if (!LP.on) return;
  if (v.sayfa !== LP.sayfa) { LP.sayfa = v.sayfa; LP.fisVeri = null; LP.form = null; LP.fisImza = ''; } // başka sekme: eski fişin bilgisi kalmasın
  if (v.iz !== LP.iz) { LP.iz = v.iz; LP.odak = v.odak; if (!LP.cariP) gelLogo('fis', []); LP.formSonra = 0; LP.fisSonra = 0; lpTur(); }
  else if (v.odak !== LP.odak) { LP.odak = v.odak; LP.formSonra = 0; LP.fisSonra = Math.min(LP.fisSonra || 0, Date.now() + 60); }
}
function lpFormSonuc(v) {
  LP.formBek = 0; LP.formSonra = Date.now() + Math.min(4000, Math.max(700, (v.ms || 0) * 12));
  let f = null; const H = LP.formH || (LP.formH = {});
  try { f = LI.fisForm(v, null, Date.now()); if (f && H[f.anahtar]) f = LI.fisForm(v, H[f.anahtar], Date.now()); } catch (e) { logoIzleLog('form hata: ' + e.message); }
  if ((LP.formLog = (LP.formLog || 0) + 1) <= 4) logoIzleLog('form okuma: ' + (f ? Object.keys(f.alan).length + ' alan' : v.hata || 'fiş ekranı değil') + ' · ' + (v.ogeler || []).length + ' öğe ' + (v.ms || 0) + ' ms, sorulan ' + (v.dugum || 0) + ', yol ' + (v.yol || '-'));
  if (!f) { if (LP.form) { LP.form = null; gelLogo('fis', []); lpGonder(); } return; }
  const im = f.anahtar + JSON.stringify(Object.keys(f.alan).map(x => f.alan[x].dg));
  if (im !== LP.formImza) gelOlay('Logo', 'Fiş alanları okundu: ' + (f.belge || '?') + ' (' + f.ms + ' ms)', Object.keys(f.alan).map(x => f.alan[x].ad + ': ' + (f.alan[x].dg || '(boş)')).join('\n'));
  LP.formImza = im; if (Object.keys(H).length > 40) LP.formH = {}; LP.formH[f.anahtar] = f; LP.form = f; lpGonder();
}
setInterval(() => { try { lpTur(); } catch (e) {} }, 65);

function lpHesapAc(ac) {
  LP.hesapAcik = !!ac;
  if (!ac) { if (LP.hesap && !LP.hesap.isDestroyed()) LP.hesap.hide(); lpGonder(); return; }
  if (!LP.hesap || LP.hesap.isDestroyed()) {
    LP.hesap = new BrowserWindow({ width: LPH_W, height: LPH_H, minWidth: 480, minHeight: 300, frame: false, resizable: true, alwaysOnTop: true, skipTaskbar: true, show: false, focusable: false,
      backgroundColor: '#1F1F22', icon: IKON, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false } });
    LP.hesap.setAlwaysOnTop(true, 'pop-up-menu');
    LP.hesap.loadFile(arayuzDosya('logo-hesap.html'));
    LP.hesap.webContents.on('did-finish-load', () => lpGonder());
    // panelin soluna, Logo penceresinin içinde
    const p = LP.pencere && !LP.pencere.isDestroyed() ? LP.pencere.getBounds() : null;
    let d = LP.r; try { if (d && process.platform === 'win32') d = screen.screenToDipRect(null, LP.r); } catch (e) {}
    const k = ayar.logoHesapKonum;
    if (k && d) LP.hesap.setBounds({ x: Math.round(d.x + k.x), y: Math.round(d.y + k.y), width: k.w || LPH_W, height: k.h || LPH_H });
    else if (p) LP.hesap.setBounds({ x: Math.round(Math.max(d ? d.x : 0, p.x - LPH_W - 12)), y: Math.round(Math.max(d ? d.y : 0, p.y + p.height - LPH_H)), width: LPH_W, height: LPH_H });
    LP.hesap.on('resized', () => lpHesapKaydet());
  }
  LP.fisZ = 0; lpFisIste();
  if (LP.on && !LP.gizliBuTur) LP.hesap.showInactive();
  lpGonder();
}
function lpHesapKaydet() {
  const w = LP.hesap; if (!w || w.isDestroyed() || !LP.r) return;
  let d = LP.r; try { if (process.platform === 'win32') d = screen.screenToDipRect(null, LP.r); } catch (e) {}
  const b = w.getBounds(); ayar.logoHesapKonum = { x: b.x - d.x, y: b.y - d.y, w: b.width, h: b.height }; ayarKaydet();
}
function lpKur() {
  ipcMain.handle('lp-durum', () => lpDurum());
  ipcMain.handle('lp-kopyala', (e, t, no, tur) => { clipboard.writeText(String(t)); sonMetin = String(t); if (tur === 'aciklama' && no) { const s = sipIsle({ no, tur: 'logoKopya' }); if (s) lpSonGorulen(no); } return true; });
  ipcMain.handle('lp-yenile', () => { lpSekmeOku(); LP.fisZ = 0; LP.fisBekle = 0; lpFisIste(); return true; });
  ipcMain.handle('lp-sec', (e, no) => { lpSonGorulen(no); lpGonder(); return true; });
  ipcMain.handle('lp-boy', (e, h, w) => { h = Math.max(32, Math.min(720, Math.round(+h || 0))); w = w ? Math.max(220, Math.min(560, Math.round(+w))) : LP.w; if (h !== LP.h || w !== LP.w) { LP.h = h; LP.w = w; lpKonum(); } return true; });
  ipcMain.handle('lp-kapat', () => { LP.gizliBuTur = true; lpGoster(); return true; });
  ipcMain.handle('lp-tasi', (e, dx, dy, bitti) => {
    const hesap = LP.hesap && !LP.hesap.isDestroyed() && e.sender === LP.hesap.webContents;
    const w = hesap ? LP.hesap : LP.pencere; if (!w || w.isDestroyed()) return false;
    const b = w.getBounds(), bw = hesap ? (LP.hesapBoy || b).width : LP.w, bh = hesap ? (LP.hesapBoy || b).height : LP.h;
    if (hesap && !LP.hesapBoy) LP.hesapBoy = { width: b.width, height: b.height };
    // setPosition DEĞİL: Windows'ta ölçekli ekranda her çağrıda pencere birkaç piksel büyüyordu
    w.setBounds({ x: Math.round(b.x + dx), y: Math.round(b.y + dy), width: bw, height: bh });
    if (bitti) {
      if (hesap) { LP.hesapBoy = null; lpHesapKaydet(); }
      else if (LP.r) { let d = LP.r; try { if (process.platform === 'win32') d = screen.screenToDipRect(null, LP.r); } catch (e2) {} const n = w.getBounds();
        ayar.logoPanelOfs = { sag: Math.round(d.x + d.width - n.x - LP.w), ust: Math.max(0, Math.round(n.y - d.y)) }; ayarKaydet(); }
    }
    return true;
  });
  ipcMain.handle('lp-hesap', (e, ac) => { lpHesapAc(ac); return true; });
}
async function logoZamanla() {
  if (TEST || process.platform !== 'win32') return;
  const d = new Date(), bugun = KE.isoGun(d.getTime()), dk = d.getHours() * 60 + d.getMinutes();
  if (d.getDay() === 0 || dk < 8 * 60 + 30 || ayar.logoKontrolGun === bugun || Date.now() - logoSonDeneme < 25 * 60000) return;
  logoSonDeneme = Date.now();
  const r = await logoKontrol(false);
  if (r && !r.hata) { ayar.logoKontrolGun = bugun; ayarKaydet(); return; }
  if (dk >= 12 * 60) { ayar.logoKontrolGun = bugun; ayarKaydet(); bildir({ baslik: 'Logo kontrol yapılamadı', metin: (r && r.hata) || "Logo Asistan açık değildi.", gid: 'logo' }); }
}
/* ---------------- doldurma karnesi ---------------- */
// Her "Doldur" sonucu (ve sonradan IdeaSoft'ta kaydedilen numaranın doğruluğu) ayrı bir dosyada tutulur; sipariş kaydı silinse de karne kalır.
const KARNE_YOL = () => path.join(klasor(), 'doldur-karne.json');
function karneYukle() { try { const k = JSON.parse(fs.readFileSync(KARNE_YOL(), 'utf8')); return Array.isArray(k) ? k : []; } catch (e) { return []; } }
function karneEkle(s, kayitMi) {
  const K = karneYukle(), d = s.doldur; if (!d) return;
  let r = K.find(x => x.no === s.no && x.z === d.z);
  if (!r) { r = { no: s.no, z: d.z }; K.push(r); }
  Object.assign(r, { ok: d.ok, firmaOk: d.firmaOk, takipOk: d.takipOk, takip: d.takip, firma: d.firma });
  if (d.kayit !== undefined) r.kayit = d.kayit;
  const sinir = Date.now() - 120 * 86400000;
  atomikYaz(KARNE_YOL(), JSON.stringify(K.filter(x => x.z > sinir)));
  if (pencere && !pencere.isDestroyed()) pencere.webContents.send('karne', karneOzet());
}
function karneOzet() {
  const K = karneYukle(), simdi = Date.now(), hafta = simdi - 7 * 86400000;
  const say = L => ({ n: L.length, hata: L.filter(x => !x.ok || x.kayit === false).length, dogrulanan: L.filter(x => x.kayit === true).length });
  const son = K.filter(x => !x.ok || x.kayit === false).sort((a, b) => b.z - a.z).slice(0, 5).map(x => ({ no: x.no, z: x.z, neden: !x.firmaOk ? 'firma seçilemedi' : !x.takipOk ? 'numara yazılamadı' : 'IdeaSoft\'ta farklı numara kaydedilmiş' }));
  const tum = say(K), hft = say(K.filter(x => x.z > hafta));
  // tam otomatiğe geçiş önerisi: en az 30 doldurma, hiç hata yok, en az 10'u IdeaSoft'ta doğrulanmış
  return { hafta: hft, toplam: tum, sonHatalar: son, hazir: tum.n >= 30 && tum.hata === 0 && tum.dogrulanan >= 10 };
}

/* ---------------- 15:00 kurye uyarısı ---------------- */
// Kurye hafta içi ~16:00, Cumartesi 12:00 gelir. Bir saat önce: onaylanmış ama çıktısı alınmamış ya da faturası kesilmemiş siparişler.
function kuryeAdaylar() {
  const S = sipYukle(), sinir = KE.isoGun(Date.now() - 10 * 86400000);
  const gun = s => { const t = KE.siparisTarihi(s.tarih); return t ? t.gun : KE.isoGun(s.ilk || Date.now()); };
  return Object.values(S).filter(s => s && s.no && !s.iptal && !s.kapaliGeldi && gun(s) >= sinir
    && /onaylandı|onaylandi|hazırlanıyor|hazirlaniyor/i.test(s.durum || '')
    && !(s.havale && s.havale.durum === 'bekliyor')
    && (!(s.cikti || []).length || !s.fatura))
    .map(s => ({ no: s.no, musteri: s.musteri || s.alici || '', eksik: !(s.cikti || []).length ? 'çıktı yok' : 'fatura yok' }))
    .sort((a, b) => a.no.localeCompare(b.no, 'tr', { numeric: true }));
}
function kuryeZamanla(simdi) {
  const d = simdi ? new Date(simdi) : new Date(), gunNo = d.getDay(), dk = d.getHours() * 60 + d.getMinutes();
  if (ayar.kuryeUyari === false || gunNo === 0) return null;
  const bas = gunNo === 6 ? 11 * 60 : 15 * 60;
  if (dk < bas || dk >= bas + 60) return null;
  const bugunK = KE.isoGun(d.getTime()); if (ayar.kuryeUyariGun === bugunK) return null;
  ayar.kuryeUyariGun = bugunK; ayarKaydet();
  const L = kuryeAdaylar(); if (!L.length) return [];
  const saat = gunNo === 6 ? '12:00' : '16:00';
  bildir({ baslik: L.length + ' sipariş bugünkü kuryeye yetişmeyebilir', metin: L.slice(0, 3).map(x => '#' + x.no + ' ' + (x.musteri ? x.musteri.split(' ')[0] + ' · ' : '') + x.eksik).join('\n') + (L.length > 3 ? '\n+' + (L.length - 3) + ' sipariş daha' : '') + '\nKurye ' + saat + ' civarı geliyor.', gid: 'siparis' });
  return L;
}

/* ---------------- stok takibi: EnsarShop'ta biten ürün gelince haber ver ---------------- */
// Kullanıcının bıraktığı ürün linkleri mesai içinde her N saatte bir okunur (tarayıcı gerekmez). Okuma kuralı app/stok-oku.js.
const STOK_YOL = () => path.join(klasor(), 'stok-takip.json');
let STK = null, stokSuruyor = null, stokDeneme = 0;
function stokKural() { const y = arayuzDosya('stok-oku.js'); try { if (y !== path.join(__dirname, 'app', 'stok-oku.js')) { delete require.cache[require.resolve(y)]; return require(y); } } catch (e) {} return require('./app/stok-oku.js'); }
function stokYukle() { if (!STK) { try { STK = JSON.parse(fs.readFileSync(STOK_YOL(), 'utf8')); } catch (e) {} if (!STK || !Array.isArray(STK.l)) STK = { l: [], saat: 3, son: 0 }; } return STK; }
function stokKaydet() { try { const y = STOK_YOL(); fs.writeFileSync(y + '.tmp', JSON.stringify(STK, null, 1)); fs.renameSync(y + '.tmp', y); } catch (e) {} if (pencere && !pencere.isDestroyed()) pencere.webContents.send('stok-guncel', stokYukle()); }
async function stokSayfa(url) {
  const taban = TEST && process.env.ENSAR_STOK_TABAN; if (taban) url = url.replace('https://www.ensarshop.com', taban);
  const k = new AbortController(), t = setTimeout(() => k.abort(), 25000);
  try { const r = await net.fetch(url, { cache: 'no-store', credentials: 'omit', signal: k.signal }); return { kod: r.status, html: r.ok ? await r.text() : '' }; } finally { clearTimeout(t); }
}
// idler verilmezse hepsi. İnternet yoksa ya da site yanıt vermiyorsa stok bilgisi değişmez, 15 dk sonra yeniden denenir.
function stokBak(idler) {
  if (stokSuruyor) return stokSuruyor.then(() => idler ? stokBak(idler) : stokYukle());
  stokSuruyor = (async () => {
    const S = stokYukle(), K = stokKural(), L = S.l.filter(x => !idler || idler.includes(x.id)); let okunan = 0;
    for (const x of L) {
      let r; try { const s = await stokSayfa(x.url); r = s.html ? K.oku(s.html) : { durum: 'bilinmez', neden: s.kod === 404 || s.kod === 410 ? 'sayfa bulunamadı (link değişmiş ya da ürün kapalı)' : 'site ' + s.kod + ' verdi' }; if (s.html || s.kod === 404) okunan++; } catch (e) { r = { durum: 'bilinmez', neden: 'siteye ulaşılamadı' }; }
      if (!S.l.includes(x)) continue; // bakılırken silindi
      if (K.isle(x, r, Date.now())) bildir({ baslik: 'Ürün geldi: ' + x.stok + ' adet', metin: x.ad || x.url, gid: 'stok-' + x.id, kalici: true, eylemler: ['stokac'] });
      if (L.length > 1) await new Promise(y => setTimeout(y, TEST ? 20 : 1200));
    }
    if (!idler) { stokDeneme = Date.now(); if (okunan || !L.length) S.son = Date.now(); }
    stokKaydet(); return S;
  })().finally(() => { stokSuruyor = null; });
  return stokSuruyor;
}
function stokZamanla(simdi) {
  const S = stokYukle(), z = simdi || Date.now(), sa = new Date(z).getHours();
  if (!S.l.length || sa < 8 || sa >= 19 || z - (S.son || 0) < (S.saat || 3) * 3600000 - 30000 || z - stokDeneme < 15 * 60000) return null;
  return stokBak();
}
async function stokEkle(metin) {
  const S = stokYukle(), K = stokKural(), yeni = [], tekrar = [], bozuk = [];
  for (const p of String(metin || '').split(/[\s,;]+/).filter(Boolean).slice(0, 100)) {
    const u = K.adres(p); if (!u) { if (/[./]/.test(p)) bozuk.push(p.slice(0, 80)); continue; }
    if (S.l.some(x => x.url === u)) { tekrar.push(u); continue; }
    const x = { id: crypto.randomBytes(5).toString('hex'), url: u, ad: '', stok: null, ekl: Date.now(), z: 0 }; S.l.push(x); yeni.push(x);
  }
  if (yeni.length) { stokKaydet(); await stokBak(yeni.map(x => x.id)); }
  return { yeni, tekrar, bozuk, S };
}

/* ---------------- Trendyol: sipariş takibi, fiyat hesabı, site farkı ---------------- */
// Uzantı satıcı panelini okur (/trendyol), kurallar app/trendyol.js'te (arayüz paketiyle güncellenir). Trendyol'a hiçbir şey yazılmaz.
const TY_YOL = () => path.join(klasor(), 'trendyol.json');
let TYV = null, tySuruyor = null;
function tyKural() { const y = arayuzDosya('trendyol.js'); try { if (y !== path.join(__dirname, 'app', 'trendyol.js')) { if (tyKural.y !== y) { delete require.cache[require.resolve(y)]; tyKural.y = y; } return require(y); } } catch (e) {} return require('./app/trendyol.js'); }
function tyYukle() { if (!TYV) { let v = null; try { v = JSON.parse(fs.readFileSync(TY_YOL(), 'utf8')); } catch (e) { if (fs.existsSync(TY_YOL())) try { fs.copyFileSync(TY_YOL(), TY_YOL() + '.bozuk'); } catch (h) {} } TYV = tyKural().duzelt(v); } return TYV; }
function tyKaydet() { try { atomikYaz(TY_YOL(), JSON.stringify(TYV)); } catch (e) {} if (pencere && !pencere.isDestroyed()) pencere.webContents.send('ty-guncel', tyOzet()); }
function tyOzet() { return tyKural().ozet(tyYukle(), Date.now()); }
function tyGelen(o) {
  const S = tyYukle(), T = tyKural(), r = T.gelen(S, o, Date.now()); if (!r.ok) return r;
  gelOlay('Trendyol', o.tur === 'siparis' ? 'sipariş sayfası okundu: ' + (o.l || []).length + ' paket' : o.tur === 'urun' ? 'ürün listesi okundu: ' + (o.l || []).length + ' ürün' : 'kargo etiketi yazdırıldı', '');
  T.bildirimler(S).forEach(bildir); tyKaydet(); if (o.tur === 'urun') tySiteBak(true); return r;
}
// Ürünün EnsarShop sayfasını bul (barkod/kod aramasıyla, sayfadaki barkod ya da stok kodu tutarsa) ve fiyat + stoğunu oku.
function tySiteBak(yalnizYeni, barkod) {
  if (tySuruyor) return tySuruyor.then(() => tySiteBak(yalnizYeni, barkod));
  const S = tyYukle(), T = tyKural(), L = barkod ? [S.urun[barkod]].filter(Boolean) : T.bakilacak(S, Date.now(), yalnizYeni); if (!L.length) return Promise.resolve(tyOzet());
  const ara = () => new Promise(y => setTimeout(y, TEST ? 10 : 1000)), stokOku = h => stokKural().oku(h);
  tySuruyor = (async () => {
    let okunan = 0;
    for (const u of L) {
      try {
        if (!u.url) {
          const gorulen = new Set(), tutan = []; let hata = false;
          for (const k of T.anahtarlar(u)) {
            const a = await stokSayfa('https://www.ensarshop.com/arama/' + encodeURIComponent(k)); if (!a.html) { hata = true; continue; }
            for (const l of T.linkler(a.html).slice(0, 5)) { if (gorulen.has(l)) continue; gorulen.add(l); await ara(); const s = await stokSayfa(l); if (!s.html) { hata = true; continue; } const r = T.siteOku(s.html, stokOku), e = T.ayniMi(u, r); if (e) tutan.push({ l, r, e }); }
            if (tutan.length) break; await ara();
          }
          const b = tutan.filter(x => x.e === 'barkod'), sec = b.length === 1 ? b[0] : tutan.length === 1 ? tutan[0] : null;
          if (sec) { u.url = sec.l; u.esleme = sec.e; T.siteIsle(u, sec.r, Date.now()); okunan++; } else if (!hata) u.aramaZ = Date.now();
        } else { const s = await stokSayfa(u.url); if (s.html) okunan++; T.siteIsle(u, s.html ? T.siteOku(s.html, stokOku) : { hata: s.kod === 404 || s.kod === 410 ? 'site sayfası bulunamadı' : 'site ' + s.kod + ' verdi' }, Date.now()); }
      } catch (e) { if (u.url) T.siteIsle(u, { hata: 'siteye ulaşılamadı' }, Date.now()); }
      await ara();
    }
    if (!yalnizYeni && !barkod) { S.deneme = Date.now(); if (okunan) S.son = Date.now(); }
    T.bildirimler(S).forEach(bildir); tyKaydet(); return tyOzet();
  })().finally(() => { tySuruyor = null; });
  return tySuruyor;
}
function tyZamanla(simdi) {
  const S = tyYukle(), z = simdi || Date.now(), sa = new Date(z).getHours(), eski = S.hatirlat, b = tyKural().hatirlat(S, z); if (b) bildir(b); if (S.hatirlat !== eski) tyKaydet();
  if (!Object.keys(S.urun).length || sa < 8 || sa >= 19 || z - (S.son || 0) < 3 * 3600000 - 30000 || z - (S.deneme || 0) < 15 * 60000) return null;
  return tySiteBak(false);
}
async function tyKomut(ad, v) {
  const S = tyYukle(), T = tyKural();
  if (ad === 'ozet') return tyOzet();
  if (ad === 'bak') return tySiteBak(false);
  if (ad === 'link') { const u = S.urun[String((v || {}).barkod)], l = stokKural().adres((v || {}).url); if (!u || !l) return { hata: 'EnsarShop ürün linki değil' }; u.url = l; u.esleme = 'elle'; delete u.site; delete u.baz; delete u.degisti; delete u.bitti; return tySiteBak(false, u.barkod); }
  if (ad === 'site') { const l = stokKural().adres((v || {}).url); if (!l) return { hata: 'EnsarShop ürün linki değil' }; try { const s = await stokSayfa(l); return s.html ? { site: T.siteOku(s.html, x => stokKural().oku(x)) } : { hata: 'sayfa açılamadı' }; } catch (e) { return { hata: 'siteye ulaşılamadı' }; } }
  const r = T.komut(S, ad, v || {}, Date.now()); if (r) return r; tyKaydet(); return tyOzet();
}

/* ---------------- absürt desi / ücret uyarısı ---------------- */
// Aras raporu desiyi "parça desi" diye iki sayı verir: "3 129" = 3 parça, 129 desi. Tek sayı varsa desidir.
function desiAyir(t) {
  const N = String(t || '').match(/\d+(?:[.,]\d+)?/g) || []; if (!N.length) return { parca: 0, desi: 0 };
  return { parca: N.length > 1 ? parseInt(N[0], 10) || 0 : 0, desi: parseFloat(N[N.length - 1].replace(',', '.')) || 0 };
}
const ucretSay = t => { const N = String(t || '').match(/\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g) || []; return N.length ? Math.max(...N.map(x => parseFloat(x.replace(/\./g, '').replace(',', '.')) || 0)) : 0; };
const desiEsik = () => ({ desi: +ayar.desiEsik > 0 ? +ayar.desiEsik : 50, ucret: +ayar.ucretEsik > 0 ? +ayar.ucretEsik : 500 });
// Bakılacaklar: desi ya da ücret sınırı aşan gönderiler + aynı içerikli öteki gönderilere göre çok yüksek desi (≥2 kat ve ≥5 fazla).
// Yalnızca siparişle eşleşen gönderiler; "Baktım, normal" denenler (g.desiOk) çıkmaz.
function desiUyarilari() {
  const K = kargoYukle(), S = sipYukle(), E = desiEsik(), takipSip = {}, urunDesi = {}, satir = [];
  for (const s of Object.values(S)) if (s && s.kargo && s.kargo.takip && !s.iptal) takipSip[s.kargo.takip] = s;
  let ucretN = 0;
  for (const g of Object.values(K.G || {})) {
    const { parca, desi } = desiAyir(g.desi), ucret = ucretSay(g.ucret), s = takipSip[g.takip]; if (!s || !(desi > 0 || ucret > 0)) continue;
    const u = String(s.urun || '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim(), anahtar = u ? u + '|' + (s.tutar || '') : '';
    if (ucret) ucretN++; if (anahtar && desi) (urunDesi[anahtar] ||= []).push({ t: g.takip, desi });
    satir.push({ g, s, parca, desi, ucret, anahtar });
  }
  // aynı firma, aynı parça sayısı ve yakın desideki gönderilerin olağan ücreti (kendi gönderilerinden öğrenilir; en az 5 örnek)
  const UC = {}; for (const g of Object.values(K.G || {})) { const a = desiAyir(g.desi), u = ucretSay(g.ucret); if (u > 0 && a.desi > 0) (UC[g.firma + '|' + (a.parca || 1)] ||= []).push({ t: g.takip, d: a.desi, u }); }
  const olagan = r => { const l = (UC[r.g.firma + '|' + (r.parca || 1)] || []).filter(x => x.t !== r.g.takip && Math.abs(x.d - r.desi) <= Math.max(1, r.desi * 0.12)).map(x => x.u).sort((a, b) => a - b); return l.length >= 5 ? l[Math.floor(l.length / 2)] : 0; };
  const yaz = n => String(Math.round(n * 100) / 100).replace('.', ','), L = [];
  for (const r of satir) {
    if (r.g.desiOk) continue;
    const neden = [], D = (urunDesi[r.anahtar] || []).filter(x => x.t !== r.g.takip).map(x => x.desi).sort((a, b) => a - b), med = D.length >= 2 ? D[Math.floor((D.length - 1) / 2)] : 0;
    if (r.desi >= E.desi) neden.push(yaz(r.desi) + ' desi (sınır ' + yaz(E.desi) + ')');
    if (r.ucret >= E.ucret) neden.push('ücret ' + yaz(r.ucret) + ' TL (sınır ' + yaz(E.ucret) + ')');
    if (med && r.desi >= med * 2 && r.desi - med >= 5) neden.push('aynı sipariş içeriği genelde ' + yaz(med) + ' desi, bu ' + yaz(r.desi));
    const ol = r.ucret && r.desi && r.g.tarih >= KE.isoGun(Date.now() - 14 * 86400000) ? olagan(r) : 0; // geçmiş aylar listeyi doldurmasın
     if (ol && r.ucret >= ol * 1.7 && r.ucret - ol >= 60) neden.push('ücret ' + yaz(r.ucret) + ' TL, bu desi genelde ' + yaz(ol) + ' TL (uzak bölge farkı olabilir)');
    if (neden.length) L.push({ no: r.s.no, musteri: r.s.musteri || r.s.alici || '', takip: r.g.takip, firma: r.g.firma, tarih: r.g.tarih, urun: String(r.s.urun || '').slice(0, 140), parca: r.parca, desi: r.desi, ucret: r.ucret, neden });
  }
  return { desiGoruldu: satir.some(r => r.desi > 0), ucretGoruldu: ucretN > 0, bakilan: satir.filter(r => r.desi > 0).length, esik: E, uyarilar: L.sort((a, b) => (b.tarih || '').localeCompare(a.tarih || '') || b.desi - a.desi).slice(0, 60) };
}
// Yeni görülenleri bir kez bildir (son 4 günün gönderileri; eskiler yalnızca listede durur)
function desiBildir() {
  const K = kargoYukle(), sinir = KE.isoGun(Date.now() - 4 * 86400000);
  const Y = desiUyarilari().uyarilar.filter(x => !K.G[x.takip].desiBild); if (!Y.length) return;
  Y.forEach(x => { K.G[x.takip].desiBild = Date.now(); }); kargoKaydet();
  const B = Y.filter(x => x.tarih >= sinir); if (!B.length) return;
  bildir({ baslik: B.length === 1 ? 'Kargoda yüksek desi: #' + B[0].no : B.length + ' kargoda desi / ücret yüksek', metin: B.slice(0, 3).map(x => '#' + x.no + ' ' + x.neden[0]).join('\n') + '\nSiparişler → Desi / ücret bak', gid: 'siparis' });
}

/* ---------------- kargo kâr / zarar (2.0) ---------------- */
// Müşteriden alınan kargo ücreti (sitede KDV dahil → ÷1,2) ile kargo firmasının yazdığı ücret (Aras: Kdv'siz) karşılaştırması
function kargoMaliyet(gun) {
  const K = kargoYukle(), sinir = KE.isoGun(Date.now() - (gun || 30) * 86400000), L = []; let eksikSite = 0, eksikKargo = 0;
  for (const s of Object.values(sipYukle())) {
    if (!s || !s.kargo || s.iptal) continue; const g = K.G[s.kargo.takip]; if (!g || g.tarih < sinir) continue;
    const u = ucretSay(g.ucret); if (!u) { eksikKargo++; continue; }
    if (s.kargoUcret === undefined || s.kargoUcret === '') { eksikSite++; continue; }
    const alinan = Math.round(ucretSay(s.kargoUcret) / 1.2 * 100) / 100, a = desiAyir(g.desi);
    L.push({ no: s.no, musteri: s.musteri || s.alici || '', urun: String(s.urun || '').slice(0, 140), firma: g.firma, tarih: g.tarih, parca: a.parca, desi: a.desi, alinan, odenen: u, fark: Math.round((alinan - u) * 100) / 100 });
  }
  const t = k => Math.round(L.reduce((x, y) => x + y[k], 0) * 100) / 100;
  return { gun: gun || 30, n: L.length, alinan: t('alinan'), odenen: t('odenen'), fark: t('fark'), zarar: L.filter(x => x.fark < 0).length, eksikSite, eksikKargo, satir: L.sort((a, b) => a.fark - b.fark).slice(0, 200) };
}
/* ---------------- Ziraat virman listesi (2.0) ---------------- */
// Ref No'su ORDER- ile başlayan siparişler Ziraat Bankası ödemesidir; her biri için sipariş tarihiyle virman girilir. Hiçbiri atlanmasın.
const ziraatSip = s => /^ORDER-/i.test(String(s && s.ref || ''));
function virmanListe() {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ayar.virmanBas || '')) { ayar.virmanBas = bugun(); ayarKaydet(); }
  const L = Object.values(sipYukle()).filter(s => s && s.no && ziraatSip(s) && !ODEME_YOK.test(s.durum || '')).map(s => { const t = KE.siparisTarihi(s.tarih, s.ilk); return { no: s.no, gun: t ? t.gun : KE.isoGun(s.ilk), tarih: s.tarih, musteri: s.musteri || s.hesap || s.alici || '', tutar: s.tutar || '', durum: s.durum || '', iptal: !!s.iptal, ref: s.ref, url: s.url || '', virman: s.virman || null }; })
    .filter(x => x.gun >= ayar.virmanBas || x.virman).sort((a, b) => b.gun.localeCompare(a.gun) || Number(b.no) - Number(a.no));
  return { bas: ayar.virmanBas, bekleyen: L.filter(x => !x.virman && !x.iptal && x.gun >= ayar.virmanBas), iptalGirilen: L.filter(x => x.virman && x.iptal), girilen: L.filter(x => x.virman && !x.iptal) };
}
/* ---------------- "numara doğru" (2.0) ---------------- */
// Takip numarası başka ada kayıtlı görünüyor ama kullanıcı doğru diyor: gönderi siparişe bağlanır ve ad eşi öğrenilir (bir dahaki sefere sormaz)
function takipDogru(s) {
  const t = s.takipUyari ? s.takipUyari.takip : s.takipGirili, K = kargoYukle(), g = K.G[t]; if (!g) return uyariKapat(s);
  K.ogren ||= {}; KE.ogrenEkle(K.ogren, KE.ozellik(s, g, false), true, [KE.adAnahtar(s.alici || s.musteri), KE.adAnahtar(g.alici)]); kargoKaydet();
  s.uyariKapat = t; delete s.takipUyari; s.ogrenildi = t; s.kargo = kargoBilgi(g, { emin: true, onay: Date.now(), ideasoft: true }); sipKaydet(); return true;
}
/* ---------------- sıradaki elle giriş (2.0) ---------------- */
// API'siz çalışma: takip no girilecek siparişler sırayla açılır; uzantı kartı "sıradaki" düğmesini gösterir
function siraBilgi(no) {
  const S = sipYukle(), o = kargoOzet(), al = (l, is) => (l || []).map(n => S[n]).filter(s => s && s.url && !(s.havale && s.havale.durum === 'bekliyor')).sort((a, b) => Number(a.no) - Number(b.no)).map(s => ({ no: s.no, url: s.url, is }));
  const gir = al(o.girilecek, 'takip'), tes = al(o.teslimYap, 'teslim'), hepsi = gir.concat(tes), kalan = hepsi.filter(x => x.no !== String(no || ''));
  const bu = hepsi.find(y => y.no === String(no)), i = kalan.findIndex(x => Number(x.no) > Number(no || 0) && x.is === (bu ? bu.is : 'takip'));
  return { gir: gir.length, teslim: tes.length, kalan: kalan.length, sonraki: kalan[i >= 0 ? i : 0] || null };
}
/* ---------------- geliştirici modu (2.0) ---------------- */
// Açıkken: uzantı okuduğu yerleri sayfada çerçeveler, Logo'da okunan alanlar ekranda işaretlenir, bütün okumalar canlı akışa düşer. Hiçbir şeyi değiştirmez.
const GEL = { l: [], kutu: [], pen: null, z: 0 };
const gelAcik = () => !!ayar.gelistirici;
function gelOlay(kaynak, ozet, ayrinti) {
  if (!gelAcik()) return; const x = { z: Date.now(), kaynak, ozet: String(ozet || '').slice(0, 160), ayrinti: String(ayrinti || '').slice(0, 600) };
  GEL.l.push(x); if (GEL.l.length > 300) GEL.l.shift();
  if (pencere && !pencere.isDestroyed()) pencere.webContents.send('gel-olay', x);
}
function gelAyarla(b) { ayar.gelistirici = !!b; ayarKaydet(); if (b) gelOlay('program', 'Geliştirici modu açıldı', ''); else { GEL.l = []; GEL.kutu = []; if (GEL.pen && !GEL.pen.isDestroyed()) GEL.pen.destroy(); GEL.pen = null; } tepsiMenu(); if (pencere && !pencere.isDestroyed()) pencere.webContents.send('gel-durum', !!b); return !!b; }
// Logo üstü işaretler: fiziksel piksel kutular [{ad, deger, x, y, w, h, tur}] → tıklamayı geçiren saydam pencere
function gelLogo(grup, kutular) {
  if (!gelAcik()) return; const z = Date.now();
  GEL.kutu = [].concat((kutular || []).filter(k => k && k.w > 0 && k.h > 0).slice(0, 160).map(k => Object.assign({}, k, { grup, z }))); gelCiz();
}
// başka bir Logo penceresinin (Özel Kodlar, Ürün Seç, açılır liste…) altında kalan kutular çizilmez
const gelAcikta = () => GEL.kutu.filter(k => !(LP.engel || []).some(e => k.x < e[2] && k.x + k.w > e[0] && k.y < e[3] && k.y + k.h > e[1]));
function gelCiz() {
  const z = Date.now(); GEL.kutu = GEL.kutu.filter(k => z - k.z < 9000);
  if (!gelAcik() || !LP.on || !LP.r || !GEL.kutu.length) { if (GEL.pen && !GEL.pen.isDestroyed() && GEL.pen.isVisible()) GEL.pen.hide(); return; }
  const dip = r => { try { if (process.platform === 'win32') return screen.screenToDipRect(null, r); } catch (e) {} return r; };
  if (!GEL.pen || GEL.pen.isDestroyed()) {
    GEL.pen = new BrowserWindow({ width: 800, height: 600, frame: false, transparent: true, resizable: false, movable: false, focusable: false, skipTaskbar: true, alwaysOnTop: true, show: false, hasShadow: false, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false } });
    GEL.pen.setIgnoreMouseEvents(true); GEL.pen.setAlwaysOnTop(true, 'screen-saver'); GEL.pen.loadFile(arayuzDosya('gelistirici-logo.html')); GEL.pen.webContents.on('did-finish-load', () => gelCiz());
  }
  const a = dip(LP.r); GEL.pen.setBounds({ x: Math.round(a.x), y: Math.round(a.y), width: Math.round(a.width), height: Math.round(a.height) });
  const pb = LP.pencere && !LP.pencere.isDestroyed() && LP.pencere.isVisible() ? LP.pencere.getBounds() : null; // panelin üstüne çizme
  GEL.pen.webContents.send('gel-kutu', gelAcikta().map(k => { const d = dip({ x: Math.round(k.x), y: Math.round(k.y), width: Math.round(k.w), height: Math.round(k.h) }); return { ad: k.ad, deger: k.deger, tur: k.tur || '', yan: k.yan || '', x: d.x - a.x, y: d.y - a.y, w: d.width, h: d.height, sira: k.sira }; }).filter(k => !pb || k.x + a.x + k.w <= pb.x || k.x + a.x >= pb.x + pb.width || k.y + a.y + k.h <= pb.y || k.y + a.y >= pb.y + pb.height));
  if (!GEL.pen.isVisible()) GEL.pen.showInactive();
}
setInterval(() => { if (GEL.pen || GEL.kutu.length) { try { gelCiz(); } catch (e) {} } }, 1000);
// Sistem durumu: her parçanın son çalışması ve sağlığı
function sistemDurum() {
  const K = kargoYukle(), S = Object.values(sipYukle()), z = Date.now(), boy = p => { try { return fs.statSync(p).size; } catch (e) { return 0; } };
  const es = S.filter(s => s && s.kargo), dg = S.filter(s => s && s.dogrulama), sonB = S.filter(s => s && !s.iptal && s.durum && !/teslim|onay bekliyor/i.test(s.durum) && z - (s.son || 0) > 2 * 86400000);
  return { z, surum: app.getVersion(), uzanti: { son: uzantiSon, surum: uzantiSurum, paket: uzantiPaketSurum(), port: sunucuDurum.port, hata: sunucuDurum.hata },
    aras: K.okuma.aras || null, dhl: K.okuma.dhl || null, te: K.okuma.arasTE || null, gonderi: Object.keys(K.G || {}).length,
    esleme: { eslesen: es.length, emin: es.filter(s => s.kargo.emin || s.kargo.onay).length, olculen: dg.length, dogru: dg.filter(s => s.dogrulama.dogru).length, adEsi: Object.keys((K.ogren && K.ogren.ad) || {}).length },
    logo: { izleyici: !!logoIzleSurec, on: !!LP.on, fis: LP.fisVeri ? { z: LP.fisZ, satir: (LP.fisVeri.satir || []).length, yok: !!LP.fisVeri.yok, hata: LP.fisVeri.hata || '', ms: LP.fisVeri.ms || 0 } : null, cari: LP.cari ? { z: LP.cari.z } : null },
    api: apiDurum(), siparis: { n: S.length, bayat: sonB.length, boyut: boy(SIP_YOL()), arsiv: boy(ARSIV_YOL()), arsivEski: (ayar.arsivEski || []).length, gun: SIP_GUN() }, kargoBoyut: boy(KARGO_YOL()) };
}

/* ---------------- IdeaSoft API (isteğe bağlı) ---------------- */
// Elle çalışan sistemden bağımsız: anahtar silinse ya da bağlantı kopsa da hiçbir şey bozulmaz. Bilgiler yalnızca bu bilgisayardaki ayar dosyasında.
// Doğrulanan belge (ideasoft.dev): /panel/auth → code (30 sn) → /oauth/v2/token; access 24 sa, refresh 2 ay ve her yenilemede değişir.
// Order PUT'ta shippingTrackingCode yazılabilir; shippingCompanyName/ProviderCode salt okunur (firma API ile değiştirilemez).
function apiAyar() { return ayar.api || (ayar.api = {}); }
const API_TABAN = m => (TEST && process.env.ENSAR_API_TABAN) || ('https://' + m); // test: sahte IdeaSoft sunucusu
function apiDurum() { const a = apiAyar(); return { mod: a.mod === 'oto' ? 'oto' : 'elle', bugunIstek: a.say && a.say.gun === bugun() ? a.say.n : 0, kayitli: !!(a.clientId && a.clientSecret), magaza: a.magaza || '', bagli: !!a.refresh, acik: a.acik !== false, sonHata: a.sonHata || '', sonTarama: a.sonTarama || 0, tokenSon: a.tokenSon || 0, idSon: a.clientId ? String(a.clientId).slice(-6) : '' }; }
const apiAcik = () => { const a = apiAyar(); return a.acik !== false && !!a.refresh; };
function apiYay() { if (pencere && !pencere.isDestroyed()) pencere.webContents.send('api-durum', apiDurum()); }
const API_MAGAZA = m => String(m || '').trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '').toLowerCase();
function apiBaglan() {
  const a = apiAyar(); if (!a.clientId || !a.clientSecret || !a.magaza) return { ok: false, hata: 'Önce Client ID, Client Secret ve mağaza adresini kaydet.' };
  a.state = crypto.randomBytes(16).toString('hex'); a.stateZ = Date.now(); ayarKaydet();
  const u = `https://${a.magaza}/panel/auth?client_id=${encodeURIComponent(a.clientId)}&response_type=code&state=${a.state}&redirect_uri=${encodeURIComponent(a.yonlendirme || ('https://' + a.magaza))}`;
  if (TEST) return { ok: true, url: u };
  // izin dönüşünü eklenti yakalar → uzantının kurulu olduğu Chrome'da aç (ayar ne olursa olsun); Chrome yoksa varsayılan tarayıcı
  const c = chromeYolu();
  if (c) { try { require('child_process').spawn(c, [u], { detached: true, stdio: 'ignore' }).unref(); return { ok: true, chrome: true }; } catch (x) {} }
  shell.openExternal(u); return { ok: true, chrome: false };
}
async function apiToken(form) {
  const a = apiAyar();
  const govde = new URLSearchParams(Object.assign({ client_id: a.clientId, client_secret: a.clientSecret }, form)).toString();
  const r = await net.fetch(`${API_TABAN(a.magaza)}/oauth/v2/token`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/json' }, body: govde });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error((j.error_description || j.error || ('Token alınamadı (' + r.status + ')')).toString().slice(0, 200));
  a.token = j.access_token; a.tokenSon = Date.now() + (Number(j.expires_in) || 86400) * 1000; if (j.refresh_token) a.refresh = j.refresh_token; a.sonHata = ''; ayarKaydet();
}
async function apiKod(o) {
  const a = apiAyar();
  if (!o || !o.code || !a.state || o.state !== a.state || Date.now() - (a.stateZ || 0) > 10 * 60000) return { ok: false, hata: 'beklenmeyen kod' };
  delete a.state; ayarKaydet();
  try { await apiToken({ grant_type: 'authorization_code', code: String(o.code), redirect_uri: a.yonlendirme || ('https://' + a.magaza) }); apiYay(); bildir({ baslik: 'IdeaSoft API bağlandı', metin: 'Programda Ayarlar → IdeaSoft API bölümünden "Bağlantıyı dene" ile kontrol edebilirsin.', gid: 'ayar' }); return { ok: true }; }
  catch (e) { a.sonHata = String(e.message || e); ayarKaydet(); apiYay(); return { ok: false, hata: a.sonHata }; }
}
async function apiIstek(yontem, yol, govde, tekrar) {
  const a = apiAyar(); if (!a.refresh && !a.token) throw new Error('API bağlı değil'); if (a.acik === false) throw new Error('API kapalı (Ayarlar → IdeaSoft API)');
  if (!a.token || Date.now() > (a.tokenSon || 0) - 120000) await apiToken({ grant_type: 'refresh_token', refresh_token: a.refresh });
  { const g = bugun(); if (!a.say || a.say.gun !== g) a.say = { gun: g, n: 0 }; a.say.n++; gelOlay('API', yontem + ' ' + yol.split('?')[0], 'bugün ' + a.say.n + '. istek'); }
  const r = await net.fetch(`${API_TABAN(a.magaza)}/admin-api${yol}`, { method: yontem, headers: Object.assign({ 'Authorization': 'Bearer ' + a.token, 'Accept': 'application/json' }, govde ? { 'Content-Type': 'application/json' } : {}), body: govde ? JSON.stringify(govde) : undefined });
  if (r.status === 401 && !tekrar && a.refresh) { a.token = ''; return apiIstek(yontem, yol, govde, true); }
  const j = await r.json().catch(() => null);
  if (r.status === 403) throw new Error('İzin yok: IdeaSoft → Entegrasyonlar → API → İzin Yönetimi\'nden Sipariş için izin ver.');
  if (r.status === 429) throw new Error('IdeaSoft çok fazla istek dedi, biraz sonra tekrar dene.');
  if (!r.ok) throw new Error('IdeaSoft yanıtı ' + r.status + (j && (j.errorMessage || j.message) ? ': ' + String(j.errorMessage || j.message).slice(0, 160) : ''));
  return j;
}
const FIRMA_KOD = t => /aras/i.test(t || '') ? 'aras' : /dhl|mng/i.test(t || '') ? 'dhl' : (t ? 'diger' : '');
async function apiTest() {
  try { const j = await apiIstek('GET', '/orders?limit=1&sort=-id'); const o = Array.isArray(j) ? j[0] : null; apiAyar().sonHata = ''; ayarKaydet(); apiYay(); return { ok: true, ornek: o ? { id: o.id, durum: o.status, takip: o.shippingTrackingCode || '', firma: o.shippingCompanyName || '' } : null }; }
  catch (e) { apiAyar().sonHata = String(e.message || e); ayarKaydet(); apiYay(); return { ok: false, hata: apiAyar().sonHata }; }
}
// Salt okur: son siparişlerde IdeaSoft'a kaydedilen takip/firma ile programın bildiği gönderiyi karşılaştırır
async function apiTara() {
  if (!apiAcik()) return { ok: false, hata: 'API kapalı ya da bağlı değil' };
  try {
    const L = [];
    for (let sayfa = 1; sayfa <= 3; sayfa++) { const j = await apiIstek('GET', `/orders?limit=100&page=${sayfa}&sort=-id`); if (!Array.isArray(j) || !j.length) break; L.push(...j); if (j.length < 100) break; }
    const firmaN = apiFirmaIsle(L);
    const S = sipYukle(), sinir = Date.now() - 10 * 86400000, sorunlar = []; let bakilan = 0, karneDegisti = false;
    for (const o of L) {
      const no = String(o.id), s = S[no]; const t = Date.parse(o.createdAt || '') || 0; if (t && t < sinir) continue;
      if (!/^(fulfilled|delivered)$/.test(o.status || '')) continue;
      bakilan++;
      const kod = String(o.shippingTrackingCode || '').replace(/\s/g, ''), fr = FIRMA_KOD(o.shippingCompanyName);
      const g = s && s.kargo && (s.kargo.emin || s.kargo.onay) ? s.kargo : null;
      const takipS = !kod ? 'Takip numarası boş' : (g && kod !== g.takip) ? 'Takip numarası farklı' : '';
      const firmaYanlis = !!(g && fr && fr !== g.firma);
      const sorun = [takipS, firmaYanlis ? 'Kargo firması farklı' : ''].filter(Boolean).join(' + ');
      if (s && s.doldur && s.doldur.kayit === undefined && kod) { s.doldur.kayit = kod === s.doldur.takip; karneEkle(s, true); karneDegisti = true; }
      if (sorun) sorunlar.push({ no, musteri: ((o.customerFirstname || '') + ' ' + (o.customerSurname || '')).trim(), sorun, ideasoft: { takip: kod, firma: o.shippingCompanyName || '' }, dogru: g ? { takip: g.takip, firma: g.firma === 'dhl' ? 'DHL eCommerce' : 'Aras Kargo' } : null, firmaYanlis, durum: o.status });
    }
    if (karneDegisti) sipKaydet();
    const sonuc = { z: Date.now(), bakilan, sorunlar };
    atomikYaz(path.join(klasor(), 'api-kontrol.json'), JSON.stringify(sonuc));
    apiAyar().sonTarama = sonuc.z; apiAyar().sonHata = ''; ayarKaydet(); apiYay();
    if (pencere && !pencere.isDestroyed()) pencere.webContents.send('api-kontrol', sonuc);
    return Object.assign({ ok: true }, sonuc);
  } catch (e) { apiAyar().sonHata = String(e.message || e); ayarKaydet(); apiYay(); return { ok: false, hata: apiAyar().sonHata }; }
}
// Tek sipariş, kullanıcı onayıyla: yalnızca takip numarası yazılır. Öncesi/sonrası okunur, başka alan değiştiyse bildirilir.
async function apiTakipYaz(no, takip) {
  no = String(no || '').replace(/\D/g, ''); takip = String(takip || '').replace(/\s/g, '');
  if (!no || !/^[A-Za-z0-9-]{8,30}$/.test(takip)) return { ok: false, hata: 'geçersiz sipariş ya da numara' };
  try {
    const once = await apiIstek('GET', '/orders/' + no);
    if (!once || String(once.id) !== no) return { ok: false, hata: 'sipariş bulunamadı' };
    await apiIstek('PUT', '/orders/' + no, { id: Number(no), shippingTrackingCode: takip });
    const sonra = await apiIstek('GET', '/orders/' + no);
    const izle = ['status', 'finalAmount', 'customerFirstname', 'customerSurname', 'paymentStatus', 'shippingCompanyName', 'orderItemCount'];
    const degisen = izle.filter(k => JSON.stringify(once[k]) !== JSON.stringify(sonra[k]));
    const yazildi = String(sonra.shippingTrackingCode || '').replace(/\s/g, '') === takip;
    return { ok: yazildi && !degisen.length, yazildi, degisen, takip: sonra.shippingTrackingCode || '' };
  } catch (e) { return { ok: false, hata: String(e.message || e) }; }
}

// API ile kargoya ver: programın emin eşleştiği gönderiler için önizleme. Firma API ile yazılamadığından yalnızca IdeaSoft'taki firma gönderiyle aynıysa seçilebilir.
async function apiSonSiparisler() {
  const L = [];
  for (let sayfa = 1; sayfa <= 3; sayfa++) { const j = await apiIstek('GET', `/orders?limit=100&page=${sayfa}&sort=-id`); if (!Array.isArray(j) || !j.length) break; L.push(...j); if (j.length < 100) break; }
  return L;
}
// API'den gelen siparişlerde müşterinin seçtiği kargo firması (shippingCompanyName) siparişe yazılır: eşleştirme ve Logo açıklaması kullanır
// API siparişinden teslimat adı/ili ve fatura adı (firma ünvanı önce): kargo eşleştirmesi teslimat, sonra fatura adına da bakar.
// Yalnızca boş alanları doldurur (sayfadan okunan bilgi önceliklidir). Döner: doldurulan alan sayısı.
const API_KISI = a => a && typeof a === 'object' ? ((a.firstname || '') + ' ' + (a.surname || '')).trim() : '';
const API_YER = v => v && typeof v === 'object' ? String(v.name || '') : String(v || '');
function apiAdIsle(o, s) {
  if (!o || !s) return 0; let n = 0;
  const sa = o.shippingAddress, ba = o.billingAddress;
  const al = API_KISI(sa); if (al && !s.alici) { s.alici = al.slice(0, 80); n++; }
  const il = sa ? API_YER(sa.location) : ''; if (il && !s.il) { s.il = il.slice(0, 40); n++; }
  if (ba && typeof ba === 'object') {
    if (!apiAdIsle.log) { apiAdIsle.log = 1; logoIzleLog('API fatura adresi alanları: ' + Object.keys(ba).join(', ').slice(0, 600)); }
    const fa = String(ba.companyName || ba.company || ba.title || '').trim() || API_KISI(ba);
    if (fa && !s.faturaAd) { s.faturaAd = fa.slice(0, 120); n++; }
  }
  return n;
}
function apiFirmaIsle(L) {
  const S = sipYukle(); let n = 0;
  // IdeaSoft'taki güncel durum (ör. elle 'Teslim Edildi' yapılmış): program eski durumda kalıp 'Teslim Edildi yap' demesin
  let adN = 0;
  for (const o of L || []) {
    const s = S[String(o.id)]; if (!s) continue;
    adN += apiAdIsle(o, s);
    const d = DURUM_TR[o.status] || (/cancel/i.test(o.status || '') ? 'İptal Edildi' : '');
    if (d && d !== s.durum) { try { sipIsle({ no: String(o.id), durum: d, tur: 'api', toplu: true }); n++; } catch (e) {} }
  }
  for (const o of L || []) { const s = S[String(o.id)]; const ad = String(o.shippingCompanyName || '').slice(0, 40); if (!s || !ad) continue; const k = FIRMA_KOD(ad); if (s.kargoSecili !== ad || s.firmaSecili !== k) { s.kargoSecili = ad; s.firmaSecili = k; n++; } }
  if (n || adN) sipKaydet();
  // yeni teslimat/fatura adı öğrenildiyse kargo eşleştirmesini tazele (kargoya verilmemiş görünenler eşleşebilir)
  if (adN) { try { if (kargoYukle().G && Object.keys(kargolar.G).length) kargoUygula(); } catch (e) {} }
  return n + adN;
}
const DURUM_TR = { approved: 'Onaylandı', being_prepared: 'Hazırlanıyor', fulfilled: 'Kargoya Verildi', delivered: 'Teslim Edildi', waiting_for_approval: 'Onay Bekliyor' };
// Sipariş sayfası açılınca (eklenti adresteki numarayla sorar): API açıksa siparişi IdeaSoft'tan tek istekle al,
// sayfa okunmadan kart dolu gelsin. API kapalı/hatalıysa yalnızca kayıtlı hâl döner (elle sistem API'ye bağlı değil).
const API_SIP = {}; // no → sürmekte olan istek
const apiTutar = v => { const n = Number(v); return isFinite(n) && n > 0 ? n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL' : ''; };
async function apiSiparisGetir(no) {
  const o = await apiIstek('GET', `/orders/${no}`);
  if (!o || String(o.id) !== String(no)) return null;
  const yer = v => v && typeof v === 'object' ? String(v.name || '') : String(v || '');
  const kisi = a => a && typeof a === 'object' ? ((a.firstname || '') + ' ' + (a.surname || '')).trim() : '';
  const sa = o.shippingAddress || null;
  const urun = Array.isArray(o.orderItems) ? o.orderItems.map(x => x && (x.productName || x.name) ? String(x.productName || x.name) + (x.productQuantity > 1 ? ' x' + x.productQuantity : '') : '').filter(Boolean).join(' | ') : '';
  const v = { musteri: ((o.customerFirstname || '') + ' ' + (o.customerSurname || '')).trim(), telefon: String(o.customerPhone || ''), alici: kisi(sa), il: sa ? yer(sa.location) : '', tutar: apiTutar(o.finalAmount), odeme: String(o.paymentTypeName || ''), kargoSecili: String(o.shippingCompanyName || '').slice(0, 40), urun };
  if (DURUM_TR[o.status]) v.durum = DURUM_TR[o.status]; else if (/cancel/i.test(o.status || '')) v.durum = 'İptal Edildi';
  const kod = String(o.shippingTrackingCode || '').replace(/\s/g, ''); if (kod) v.takipGirili = kod;
  Object.defineProperty(v, '_ham', { value: o, enumerable: false });
  return v;
}
async function sipUrlIsle(o) {
  const no = String(o.no || '').replace(/\D/g, '').slice(0, 20); if (!no) return null;
  if (!o.sessiz) lpSonGorulen(no);
  const S = sipYukle(), s = S[no];
  if (!apiAcik() || !apiOto() || (s && s.apiZ && Date.now() - s.apiZ < (o.zorla ? 20000 : 60000))) return s ? Object.assign({}, benzerEkle(s)) : null;
  try {
    const is = API_SIP[no] || (API_SIP[no] = apiSiparisGetir(no).finally(() => { delete API_SIP[no]; }));
    const v = await Promise.race([is, new Promise(r => setTimeout(() => r(undefined), 1800))]);
    if (v) {
      const once = s ? s.durum + '|' + (s.takipGirili || '') : '';
      const r = sipIsle(Object.assign(v, { no, tur: 'api', host: o.host, uz: o.uz })); if (!r) return null;
      if (v._ham && apiAdIsle(v._ham, r)) { try { if (kargoYukle().G && Object.keys(kargolar.G).length) kargoUygula(); } catch (e) {} }
      r.apiZ = Date.now(); sipKaydet();
      return Object.assign({}, benzerEkle(r), { apiDegisti: once !== r.durum + '|' + (r.takipGirili || '') });
    }
  } catch (e) { if (TEST) console.log('API URL HATA', e.message); }
  const s2 = sipYukle()[no]; return s2 ? benzerEkle(s2) : null;
}
function apiAdayDegerlendir(o, s) {
  const no = String(o.id), kod = String(o.shippingTrackingCode || '').replace(/\s/g, ''), fr = FIRMA_KOD(o.shippingCompanyName);
  const g = s && s.kargo && (s.kargo.emin || s.kargo.onay) ? s.kargo : null;
  const r = { no, musteri: ((o.customerFirstname || '') + ' ' + (o.customerSurname || '')).trim(), durum: o.status, durumTr: DURUM_TR[o.status] || o.status, ideasoft: { takip: kod, firma: o.shippingCompanyName || '' } };
  if (!g) return null;
  r.dogru = { takip: g.takip, firma: g.firma === 'dhl' ? 'DHL eCommerce' : 'Aras Kargo', alici: g.alici || '' };
  const takipGerek = !kod, durumGerek = o.status === 'approved' || o.status === 'being_prepared';
  // kargo raporunda teslim edilmiş (sorun/iade yok) → Teslim Edildi de yapılır
  const teslimGerek = !!(g.teslim && g.teslim.tarih && !g.sorun && o.status !== 'delivered');
  if (teslimGerek) r.teslim = g.teslim;
  if (!takipGerek && !durumGerek && !teslimGerek && kod === g.takip) return null; // zaten tamam
  if (s && s.havale && s.havale.durum === 'bekliyor') return Object.assign(r, { islem: '', engel: 'Havale onayı bekleniyor' });
  if (kod && kod !== g.takip) return Object.assign(r, { islem: '', engel: 'IdeaSoft\'ta başka bir numara kayıtlı — elle bak' });
  if (fr && fr !== g.firma) return Object.assign(r, { islem: '', engel: `IdeaSoft'ta firma ${o.shippingCompanyName}, gönderi ${r.dogru.firma} — firma API ile değiştirilemiyor, elle gir` });
  if (!fr) return Object.assign(r, { islem: '', engel: 'IdeaSoft\'ta kargo firması seçili değil — API ile seçilemiyor, elle gir' });
  r.islem = [takipGerek ? 'takip' : '', durumGerek || (teslimGerek && o.status !== 'fulfilled') ? 'durum' : '', teslimGerek ? 'teslim' : ''].filter(Boolean).join('+');
  r.secili = o.status !== 'approved'; // Onaylandı = fatura kesilmemiş olabilir: varsayılan seçili değil
  if (o.status === 'approved') r.uyari = 'Durum Onaylandı — faturası kesilmemiş olabilir';
  return r;
}
async function apiAdaylar() {
  try {
    const L = await apiSonSiparisler(); apiFirmaIsle(L); const S = sipYukle(), sinir = Date.now() - 30 * 86400000, out = [];
    for (const o of L) {
      const t = Date.parse(o.createdAt || '') || 0; if (t && t < sinir) continue;
      if (!/^(approved|being_prepared|fulfilled)$/.test(o.status || '')) continue;
      const r = apiAdayDegerlendir(o, S[String(o.id)]); if (r) out.push(r);
    }
    out.sort((a, b) => (b.islem ? 1 : 0) - (a.islem ? 1 : 0) || a.no.localeCompare(b.no, 'tr', { numeric: true }));
    return { ok: true, z: Date.now(), adaylar: out };
  } catch (e) { apiAyar().sonHata = String(e.message || e); ayarKaydet(); apiYay(); return { ok: false, hata: apiAyar().sonHata }; }
}
// Seçilenleri sırayla uygular: önce takip numarası (müşteri bildirimi numarayla gitsin), sonra durum. Her adımdan önce/sonra okunur.
let apiUyguluyor = false;
async function apiUygula(liste) {
  if (apiUyguluyor) return { ok: false, hata: 'zaten çalışıyor' };
  apiUyguluyor = true; const sonuc = [];
  try {
    const S = sipYukle();
    for (const x of (Array.isArray(liste) ? liste : []).slice(0, 100)) {
      const no = String(x && x.no || '').replace(/\D/g, ''); if (!no) continue;
      const r = { no, ok: false };
      try {
        const once = await apiIstek('GET', '/orders/' + no);
        const d = apiAdayDegerlendir(once, S[no]);
        if (!d || !d.islem) { r.hata = d && d.engel ? d.engel : 'artık gerek yok'; r.atla = !d; sonuc.push(r); continue; }
        if (d.islem.includes('takip')) {
          await apiIstek('PUT', '/orders/' + no, { id: Number(no), shippingTrackingCode: d.dogru.takip });
          const ara = await apiIstek('GET', '/orders/' + no);
          if (String(ara.shippingTrackingCode || '').replace(/\s/g, '') !== d.dogru.takip) { r.hata = 'IdeaSoft numarayı kaydetmedi'; sonuc.push(r); continue; }
          r.takip = d.dogru.takip;
        }
        if (d.islem.includes('durum')) {
          await apiIstek('PUT', '/orders/' + no, { id: Number(no), status: 'fulfilled' });
        }
        if (d.islem.includes('teslim')) {
          const ara2 = await apiIstek('GET', '/orders/' + no);
          if (ara2.status !== 'fulfilled') { r.hata = 'Kargoya Verildi olmadan Teslim Edildi yapılmadı'; sonuc.push(r); continue; }
          await apiIstek('PUT', '/orders/' + no, { id: Number(no), status: 'delivered' });
        }
        const sonra = await apiIstek('GET', '/orders/' + no);
        const izle = ['finalAmount', 'customerFirstname', 'customerSurname', 'paymentStatus', 'shippingCompanyName', 'orderItemCount'];
        const degisen = izle.filter(k => JSON.stringify(once[k]) !== JSON.stringify(sonra[k]));
        r.durum = sonra.status; r.degisen = degisen;
        const hedefDurum = d.islem.includes('teslim') ? 'delivered' : d.islem.includes('durum') ? 'fulfilled' : '';
        r.ok = String(sonra.shippingTrackingCode || '').replace(/\s/g, '') === d.dogru.takip && (!hedefDurum || sonra.status === hedefDurum) && !degisen.length;
        if (!r.ok && !r.hata) r.hata = degisen.length ? 'Beklenmeyen alan değişti: ' + degisen.join(', ') : 'Durum ' + (DURUM_TR[hedefDurum] || hedefDurum) + ' olmadı';
        const s = S[no]; if (s && r.ok) { s.apiYazildi = { z: Date.now(), takip: d.dogru.takip }; if (sonra.status === 'fulfilled' || sonra.status === 'delivered') { const dTr = sonra.status === 'delivered' ? 'Teslim Edildi' : 'Kargoya Verildi'; if (s.durum !== dTr) { s.durumlar.push({ z: Date.now(), d: dTr }); s.durum = dTr; } } s.takipGirili = d.dogru.takip; }
      } catch (e) { r.hata = String(e.message || e); }
      sonuc.push(r);
      if (pencere && !pencere.isDestroyed()) pencere.webContents.send('api-ilerleme', { bitti: sonuc.length, toplam: liste.length, son: r });
    }
    sipKaydet();
    const basarili = sonuc.filter(x => x.ok).length;
    if (basarili) bildir({ baslik: basarili + ' sipariş IdeaSoft\'ta işlendi', metin: sonuc.filter(x => !x.ok && !x.atla).length ? (sonuc.filter(x => !x.ok && !x.atla).length + ' siparişte sorun var — programda Kontrol penceresine bak.') : 'Takip numaraları yazıldı, hepsi kontrol edildi.', gid: 'siparis' });
    return { ok: true, sonuc };
  } finally { apiUyguluyor = false; }
}
// API açıkken: kargo raporu okununca (2 dk sonra) ve mesai içinde saatte bir salt okur tarama
let apiOtoZ = null;
const apiOto = () => apiAyar().mod === 'oto'; // 2.0: varsayılan 'elle' — API'ye yalnızca kullanıcı düğmeye basınca gidilir
function apiOtoTara(gecikme) { if (TEST || !apiAcik() || !apiOto()) return; clearTimeout(apiOtoZ); apiOtoZ = setTimeout(() => { apiTara().catch(() => {}); }, gecikme || 120000); }

// "uyarıyı kaldır": takip uyarısı ve kargo sorunu kullanıcı tarafından kapatılabilir; aynı numara/sorun geri gelmez
function uyariKapat(s) {
  let d = false;
  if (s.takipUyari) { s.uyariKapat = s.takipUyari.takip; delete s.takipUyari; d = true; }
  if (s.kargo && s.kargo.sorun) { s.sorunKapat = s.kargo.takip + '|' + s.kargo.sorun; s.kargo.sorun = ''; d = true; }
  return d;
}
function uyariTemizle(s) {
  let d = false;
  if (s.takipUyari && (s.uyariKapat === s.takipUyari.takip || (s.hesap && KE.adPuan(s.hesap, s.takipUyari.alici) > 0) || (s.faturaAd && KE.adPuan(s.faturaAd, s.takipUyari.alici) > 0) || (s.takipGirili && s.takipGirili !== s.takipUyari.takip) || (s.kargo && s.kargo.takip !== s.takipUyari.takip && (s.kargo.teslim || s.kargo.onay) && /teslim|tamamlan/i.test(s.durum || '')))) { delete s.takipUyari; d = true; }
  if (s.kargo && s.kargo.sorun && s.sorunKapat === s.kargo.takip + '|' + s.kargo.sorun) { s.kargo.sorun = ''; d = true; }
  return d;
}
function kargoUygula(ic) {
  const K = kargoYukle(), S = sipYukle(), simdi = Date.now();
  K.ogren ||= {}; let ogrenDegisti = false, tekrar = false;
  const sonuc = KE.esle(S, Object.fromEntries(Object.entries(K.G).filter(([, g]) => !g.kim || g.kim.d !== 'degil')), simdi, K.ogren), degisen = {}, aday = new Set(KE.adaylar(S, simdi).map(s => s.no));
  for (const s of Object.values(S)) {
    if (!s || !s.no || !aday.has(s.no)) continue;
    const eski = JSON.stringify(s.kargo || null);
    // IdeaSoft'a girilmiş takip numarası kesin bilgidir: tahminimizle karşılaştır (doğrulama), sonra onu kullan
    const girili = s.takipGirili && K.G[s.takipGirili];
    const tahmin = s.kargo && !s.kargo.ideasoft ? s.kargo.takip : '';
    if (s.takipGirili && tahmin && !s.dogrulama) {
      if (girili || /dhl/i.test(s.firmaGirili || '')) s.dogrulama = tahmin === s.takipGirili ? { dogru: true, z: simdi } : { dogru: false, tahmin, gercek: s.takipGirili, z: simdi };
    }
    // girilen numara bu siparişin alıcısına mı ait? (yanlış yapıştırma): ad hiç tutmuyorsa uyar, öğrenmeye katma
    const yanlisNo = girili && KE.adPuan(s.alici || s.musteri, girili.alici) === 0 && KE.adPuan(s.musteri, girili.alici) === 0 && KE.adPuan(s.hesap, girili.alici) === 0 && KE.adPuan(s.faturaAd, girili.alici) === 0;
    if (yanlisNo && s.uyariKapat !== s.takipGirili) { const sahip = Object.values(S).find(o => o && o !== s && ((o.takipGirili === s.takipGirili && !o.takipUyari) || (o.kargo && o.kargo.takip === s.takipGirili && o.kargo.onay && o.no !== s.no)));
      s.takipUyari = { takip: s.takipGirili, alici: girili.alici, tarih: girili.tarih, firma: girili.firma, z: (s.takipUyari && s.takipUyari.z) || simdi, sahip: sahip ? sahip.no : '' }; }
    else if (s.takipUyari) delete s.takipUyari;
    // öğrenme: IdeaSoft'a girilen numara kesin cevap → doğru çifti (ve yanlış tahmini) örnek olarak sakla (sipariş başına bir kez)
    if (girili && !yanlisNo && s.ogrenildi !== s.takipGirili) {
      s.ogrenildi = s.takipGirili;
      const rk = !!(s.kargo && s.kargo.takip === s.takipGirili && s.kargo.rakip);
      KE.ogrenEkle(K.ogren, KE.ozellik(s, girili, rk), true, [KE.adAnahtar(s.alici || s.musteri), KE.adAnahtar(girili.alici)]);
      const yt = tahmin || (s.dogrulama && !s.dogrulama.dogru && s.dogrulama.tahmin) || '';
      if (yt && yt !== s.takipGirili && K.G[yt]) KE.ogrenEkle(K.ogren, KE.ozellik(s, K.G[yt], true), false);
      ogrenDegisti = true;
    }
    if (girili && !yanlisNo) s.kargo = kargoBilgi(girili, { emin: true, onay: (s.kargo && s.kargo.onay) || simdi, ideasoft: true });
    else if (girili && yanlisNo && s.kargo && s.kargo.takip === s.takipGirili) { delete s.kargo; tekrar = true; } // başkasının gönderisi: bu siparişe bağlama, doğrusunu yeniden ara
    else if (s.takipGirili && /dhl/i.test(s.firmaGirili || '')) delete s.kargo;
    else if (s.kargo && s.kargo.onay) { const g = K.G[s.kargo.takip]; if (g) s.kargo = kargoBilgi(g, { onay: s.kargo.onay, emin: true, ideasoft: s.kargo.ideasoft }); }
    else if (sonuc[s.no]) { const r = sonuc[s.no], g = K.G[r.takip]; s.kargo = kargoBilgi(g, { emin: r.emin, puan: r.puan, rakip: r.rakip, isabet: r.isabet }); }
    else if (s.kargo && K.G[s.kargo.takip] === undefined) { /* gönderi listeden düştü (eski): bilgiyi koru */ }
    else delete s.kargo;
    if (JSON.stringify(s.kargo || null) !== eski) degisen[s.no] = s;
  }
  // eşleştirme penceresi dışındaki eski siparişler: gönderi hâlâ listedeyse durum / teslim / sorun bilgisini tazele
  for (const s of Object.values(S)) {
    if (!s || !s.no || aday.has(s.no) || !s.kargo) continue; const g = K.G[s.kargo.takip]; if (!g) continue;
    const eski = JSON.stringify(s.kargo), y = kargoBilgi(g); s.kargo.sorun = y.sorun; s.kargo.durumK = y.durumK; s.kargo.teslim = y.teslim;
    if (JSON.stringify(s.kargo) !== eski) degisen[s.no] = s;
  }
  // kullanıcının "düzelttim" dediği uyarılar ve yanlışlığı sonradan giderilmiş takip uyarıları
  for (const s of Object.values(S)) {
    if (!s || !s.no) continue;
    if (uyariTemizle(s)) degisen[s.no] = s;
  }
  if (ogrenDegisti) kargoKaydet();
  if (tekrar && !ic) return kargoUygula(true);
  if (Object.keys(degisen).length) { sipKaydet(); if (pencere && !pencere.isDestroyed()) pencere.webContents.send('siparis-toplu', degisen); }
  const oz = kargoOzet();
  if (pencere && !pencere.isDestroyed()) pencere.webContents.send('kargo-guncel', oz);
  return oz;
}
function kargoIsle(o) {
  if (o && o.tur === 'kim') return kargoKim(o.takip, o.d) ? Object.assign({ ok: true }, kargoOzet()) : { ok: false };
  const firma = /^(aras|dhl)$/.test(o && o.firma) ? o.firma : ''; if (!firma) return { ok: false };
  const K = kargoYukle(), z = Date.now();
  const kes = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n);
  let n = 0;
  if (o.liste === 'teslimEdilmeyen' && firma === 'aras') {
    // Aras "Teslim Edilmeyen Kargo Listesi": anlık durum. Listede olanlar sorunlu, önceden işaretli olup artık listede olmayanların işareti kalkar
    const gor = new Set();
    (Array.isArray(o.gonderiler) ? o.gonderiler : []).slice(0, 2000).forEach(x => {
      const takip = kes(x && x.takip, 30).replace(/\s/g, ''); if (!/^[A-Za-z0-9-]{6,30}$/.test(takip)) return;
      let g = K.G[takip];
      if (!g) { const tarih = KE.tarihIso(x.tarih); if (!tarih) return; g = K.G[takip] = { takip, firma, ilk: z, alici: kes(x.alici, 100), sehir: kes(x.sehir, 40), tarih }; }
      if (g.teslimTarih) return;
      g.te = { neden: kes(x.durum, 80), z }; gor.add(takip); n++;
    });
    for (const t in K.G) if (K.G[t].te && !gor.has(t)) delete K.G[t].te;
    K.okuma.arasTE = { z, n };
    kargoKaydet();
    const oz = kargoUygula(true) || {};
    return Object.assign({ ok: true, okunan: n, liste: 'teslimEdilmeyen' }, oz, kargoOzet());
  }
  (Array.isArray(o.gonderiler) ? o.gonderiler : []).slice(0, 2000).forEach(x => {
    const takip = kes(x && x.takip, 30).replace(/\s/g, ''); if (!/^[A-Za-z0-9-]{6,30}$/.test(takip)) return;
    const tarih = KE.tarihIso(x.tarih); if (!tarih) return;
    const g = K.G[takip] || (K.G[takip] = { takip, firma, ilk: z });
    g.alici = kes(x.alici, 100); g.sehir = kes(x.sehir, 40); g.tarih = tarih; g.adet = kes(x.adet, 6);
    g.teslimTarih = KE.tarihIso(x.teslimTarih); g.teslimSaat = kes(x.teslimSaat, 8); g.teslimAlan = kes(alanTemiz(x.teslimAlan), 100);
    g.durum = kes(x.durum, 60); g.iade = kes(x.iade, 10); g.son = z; n++;
    if (x.desi) g.desi = kes(x.desi, 16); if (x.ucret) g.ucret = kes(x.ucret, 24);
  });
  const bas = KE.tarihIso(o.bas), bit = KE.tarihIso(o.bit);
  if (n || (bas && bit)) K.okuma[firma] = { z, bas: bas || '', bit: bit || '', n, baslik: kes(o.baslik, 400) };
  // 45 günden eski gönderileri unut
  const sinir = KE.isoGun(z - 45 * 86400000), sinirKim = KE.isoGun(z - 400 * 86400000); // 'bizim değil' denenler itiraz için bir yıl kalsın
  for (const t in K.G) if ((K.G[t].tarih || '') < (K.G[t].kim && K.G[t].kim.d === 'degil' ? sinirKim : sinir)) delete K.G[t];
  apiOtoTara();
  kargoKaydet();
  const oz = kargoUygula();
  try { desiBildir(); } catch (e) {}
  gelOlay('kargo', (firma === 'dhl' ? 'DHL' : 'Aras') + ' raporu: ' + n + ' gönderi okundu', (bas || '?') + ' – ' + (bit || '?') + (o.baslik ? ' · sütunlar: ' + o.baslik : ''));
  return Object.assign({ ok: true, okunan: n }, oz);
}

/* ---- "İşimi kaydet": ekran görüntüleri ----
   Yalnız kullanıcı panelde kaydı başlatınca. Özel pencere (sohbet, banka, posta, sipariş, Logo) ekranda görünürken görüntü ALINMAZ. Dosyalar Raporlar/Is-kaydi-… klasöründe kalır, 14 gün sonra silinir. */
const EK = { acik: false, zaman: null, kareler: [], pen: null, ps: null, gor: null, gorZ: 0 };
const OZEL_PENCERE = /whats\s*app|telegram|messenger|instagram|facebook|discord|skype|teams|bank|ziraat|garanti bbva|yap[ıi] kredi|vak[ıi]f|internet şube|e-?devlet|gmail|gelen kutusu|outlook|\be-?posta\b|\bmail\b|şifre|parola|password|oturum aç|giriş yap|üye giriş|sign in|log ?in\b|logo asistan|sipari[şs]|müşteri|\bcari\b|fatura|ensar asistan|bitwarden|keepass|1password|lastpass|aras kargo|dhl/i;
const ozelMi = L => (L || []).some(t => OZEL_PENCERE.test(t) || OZEL_PENCERE.test(String(t).toLocaleLowerCase('tr')));
const iki = x => String(x).padStart(2, '0');
function ekranEngel() { // '' = görüntü alınabilir
  if (!EK.acik || EK.dur) return 'duraklatıldı';
  if (EK.gizli) return 'gizli sayfa';
  if (EK.gor && Date.now() - EK.gorZ < 8000) return ozelMi(EK.gor) ? 'özel pencere' : '';
  return EK.panelde ? '' : 'pencere bilinmiyor'; // pencere bilgisi yoksa yalnız panel öndeyken
}
function ekranYay() { const g = ekranEngel(); if (EK.pen && !EK.pen.isDestroyed()) EK.pen.webContents.send('ekran-durum', { dur: !!EK.dur, gizli: !!g, n: EK.kareler.length }); }
function ekranKomut(o) {
  if (o.is === 'basla') {
    ekranBitir(); eskiKayitSil(); const d = new Date(+o.bas || Date.now());
    Object.assign(EK, { acik: true, bas: +d, klasor: path.join(klasor('Raporlar'), 'Is-kaydi-' + d.getFullYear() + '-' + iki(d.getMonth() + 1) + '-' + iki(d.getDate()) + '-' + iki(d.getHours()) + iki(d.getMinutes()) + iki(d.getSeconds())), kareler: [], dur: false, gizli: false, panelde: true, son: 0, kucuk: null, gor: null, gorZ: 0, bekle: false, tekrar: '', hata: '' });
    fs.mkdirSync(EK.klasor, { recursive: true }); onPencereBaslat(); gosterge();
    EK.zaman = setInterval(() => { if (Date.now() - EK.bas > 3 * 3600000) return ekranBitir(); ekranKare('zaman'); ekranYay(); }, 3000); setTimeout(() => ekranKare('başlangıç'), 900);
    gelOlay('panel', 'Ekran kaydı başladı', ''); return { ok: true };
  }
  if (!EK.acik) return { ok: false };
  if (o.gizli !== undefined) EK.gizli = !!o.gizli; if (o.panelde !== undefined) EK.panelde = !!o.panelde;
  ekranYay();
  if (o.is === 'kare') setTimeout(() => ekranKare(String(o.neden || '').slice(0, 80)), 350);
  return { ok: true, n: EK.kareler.length, dur: EK.dur };
}
async function ekranKare(neden) {
  if (EK.bekle && neden !== 'zaman') { EK.tekrar = neden; return; }
  if (EK.bekle || ekranEngel() || EK.kareler.length >= 900) return;
  if (Date.now() - EK.son < 900) { if (neden !== 'zaman' && !EK.tekrar) { EK.tekrar = neden; setTimeout(() => { const n = EK.tekrar; EK.tekrar = ''; if (n) ekranKare(n); }, 950); } return; } // tıklama görüntüsü atlanmaz, biraz sonra alınır
  EK.bekle = true; const kl = EK.klasor, z = Date.now(); EK.son = z;
  try {
    const e = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()), b = Math.min(1, 1600 / (e.size.width * e.scaleFactor));
    const L = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: Math.round(e.size.width * e.scaleFactor * b), height: Math.round(e.size.height * e.scaleFactor * b) } });
    const k = (L.find(x => String(x.display_id) === String(e.id)) || L[0] || {}).thumbnail; if (!k || k.isEmpty()) { EK.hata = 'görüntü boş'; return; }
    // ekran değişmediyse yeniden kaydetme
    const c = k.resize({ width: 160, height: 90 }).toBitmap(); let f = 0; if (EK.kucuk && EK.kucuk.length === c.length) { for (let i = 0; i < c.length; i += 4) if (Math.abs(c[i + 1] - EK.kucuk[i + 1]) > 10) f++; if (f < 14 && neden === 'zaman') return; }
    await new Promise(r => setTimeout(r, 1200)); // bu arada özel pencere / sayfa bildirilirse görüntü hiç yazılmaz
    if (EK.klasor !== kl || ekranEngel()) return;
    EK.kucuk = c; const ad = 'kare-' + String(EK.kareler.length + 1).padStart(4, '0') + '.jpg'; fs.writeFileSync(path.join(kl, ad), k.toJPEG(62));
    EK.kareler.push({ f: ad, z, neden });
  } catch (e) { EK.hata = e.message; } finally { EK.bekle = false; ekranYay(); if (EK.tekrar) { const n = EK.tekrar; EK.tekrar = ''; setTimeout(() => ekranKare(n), 950); } }
}
function onPencereBaslat() {
  if (process.platform !== 'win32' || TEST) return;
  try {
    const g = path.join(app.getPath('temp'), 'ensar-on-pencere.ps1'); fs.writeFileSync(g, '\ufeff' + fs.readFileSync(arayuzDosya('on-pencere.ps1'), 'utf8'), 'utf8');
    const cp = require('child_process').spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', g, String(process.pid)], { windowsHide: true }); EK.ps = cp; let t = '';
    cp.stdout.setEncoding('utf8'); cp.stdout.on('data', v => { t += v; let i; while ((i = t.indexOf('\n')) >= 0) { const x = t.slice(0, i).trim(); t = t.slice(i + 1); try { const o = JSON.parse(x.replace(/^\ufeff/, '')); if (o.gor) { const once = ekranEngel(); EK.gor = o.gor.concat(o.on || []).filter(a => a !== 'Ensar kayıt göstergesi'); EK.gorZ = Date.now(); if (once !== ekranEngel()) ekranYay(); } else if (o.hata) EK.hata = o.hata; } catch (e) {} } });
    cp.on('error', e => { EK.hata = e.message; });
  } catch (e) { EK.hata = e.message; }
}
function gosterge() {
  if (EK.pen && !EK.pen.isDestroyed()) EK.pen.destroy();
  const a = screen.getPrimaryDisplay().workArea, w = 330;
  EK.pen = new BrowserWindow({ width: w, height: 42, x: Math.round(a.x + (a.width - w) / 2), y: a.y + 4, frame: false, transparent: true, resizable: false, focusable: false, skipTaskbar: true, alwaysOnTop: true, show: false, hasShadow: false, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true } });
  EK.pen.setAlwaysOnTop(true, 'screen-saver'); try { EK.pen.setContentProtection(true); } catch (e) {} EK.pen.loadFile(arayuzDosya('ekran-kaydi.html')); EK.pen.webContents.on('did-finish-load', () => { if (EK.acik) { EK.pen.showInactive(); ekranYay(); } });
}
function ekranBitir() { clearInterval(EK.zaman); if (EK.ps) { try { EK.ps.kill(); } catch (e) {} EK.ps = null; } if (EK.pen && !EK.pen.isDestroyed()) EK.pen.destroy(); EK.pen = null; EK.acik = false; }
function eskiKayitSil() { try { const r = klasor('Raporlar'), s = Date.now() - 14 * 86400000; for (const f of fs.readdirSync(r)) if (/^Is-kaydi-\d{4}-\d\d-\d\d-\d{6}$/.test(f) && fs.statSync(path.join(r, f)).mtimeMs < s) fs.rmSync(path.join(r, f), { recursive: true, force: true }); } catch (e) {} }
function isKaydiYaz(o) {
  const d = new Date(o.bas); if (!Array.isArray(o.olay) || isNaN(d)) return { ok: false };
  const ekranli = EK.bas === +d && EK.klasor; if (ekranli) ekranBitir();
  const k = ekranli ? EK.klasor : path.join(klasor('Raporlar'), 'Is-kaydi-' + d.getFullYear() + '-' + iki(d.getMonth() + 1) + '-' + iki(d.getDate()) + '-' + iki(d.getHours()) + iki(d.getMinutes()) + iki(d.getSeconds())); fs.mkdirSync(k, { recursive: true });
  if (ekranli) { o.kareler = EK.kareler; if (EK.hata) o.ekranHata = EK.hata; EK.bas = 0; }
  fs.writeFileSync(path.join(k, 'kayit.json'), JSON.stringify(o, null, 1)); gelOlay('panel', 'İş kaydı alındı: ' + o.olay.length + ' adım' + (ekranli ? ', ' + o.kareler.length + ' görüntü' : ''), path.basename(k));
  return { ok: true, dosya: path.basename(k), kare: ekranli ? o.kareler.length : 0, hata: o.ekranHata || '' };
}

function sunucuKur() {
  const srv = http.createServer((req, res) => {
    const origin = req.headers.origin || '';
    const izinli = /^(chrome|moz|edge)-extension:\/\//i.test(origin);
    const json = (kod, v) => { res.writeHead(kod, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(v)); };
    if (izinli) { res.setHeader('Access-Control-Allow-Origin', origin); res.setHeader('Access-Control-Allow-Headers', 'Content-Type'); res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'); }
    // Uzantının okuma (GET) isteklerinde tarayıcı Origin göndermez; bunlara izin ver (yanıtı bir web sitesi zaten okuyamaz).
    // Yazma (POST) yalnızca uzantıdan.
    const okuma = req.method === 'GET' && !origin && /^\/(durum|siparis|siparisler|kargo-ozet|sira)(\?|$)/.test(req.url || ''); // (eski desen 'siparisler?' tek siparişi /siparis?no= kaçırıyordu)
    if (!izinli && !okuma) return json(403, { ok: false });
    if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
    uzantiSon = Date.now();
    const u = new URL(req.url, 'http://127.0.0.1');
    if (req.method === 'GET' && u.pathname === '/durum') return json(200, { ok: true, ad: UYGULAMA_ADI, surum: app.getVersion(), gelistirici: gelAcik() });
    if (req.method === 'GET' && u.pathname === '/siparis') { const no = String(u.searchParams.get('no') || '').replace(/\D/g, ''); return json(200, benzerEkle(sipYukle()[no] || null)); }
    if (req.method === 'GET' && u.pathname === '/siparisler') {
      const S = sipYukle(), r = {};
      String(u.searchParams.get('no') || '').split(',').map(x => x.replace(/\D/g, '')).filter(Boolean).slice(0, 200).forEach(no => { if (S[no]) r[no] = S[no]; });
      return json(200, r);
    }
    if (req.method === 'GET' && u.pathname === '/kargo-ozet') return json(200, kargoOzet());
    if (req.method === 'GET' && u.pathname === '/sira') return json(200, siraBilgi(String(u.searchParams.get('no') || '').replace(/\D/g, '')));
    if (req.method === 'POST' && u.pathname === '/kargo') {
      let govde = '';
      req.on('data', c => { govde += c; if (govde.length > 2097152) req.destroy(); });
      req.on('end', () => { try { const o = JSON.parse(govde || '{}'); if (o.uz) uzantiSurum = String(o.uz).slice(0, 20); json(200, kargoIsle(o)); } catch (e) { json(400, { ok: false }); } });
      return;
    }
    if (req.method === 'POST' && u.pathname === '/trendyol') {
      let govde = '';
      req.on('data', c => { govde += c; if (govde.length > 1048576) req.destroy(); });
      req.on('end', () => { try { const o = JSON.parse(govde || '{}'); if (o.uz) uzantiSurum = String(o.uz).slice(0, 20); json(200, tyGelen(o)); } catch (e) { json(400, { ok: false }); } });
      return;
    }
    // "İşimi kaydet" (uzantı is-kaydi.js): yalnız kullanıcı başlatınca; bilgisayarda kalır
    if (req.method === 'POST' && (u.pathname === '/is-kaydi' || u.pathname === '/is-ekran')) {
      const L = []; let n = 0;
      req.on('data', c => { L.push(c); n += c.length; if (n > 20971520) req.destroy(); });
      req.on('end', () => { try { const o = JSON.parse(Buffer.concat(L).toString('utf8')); json(200, u.pathname === '/is-ekran' ? ekranKomut(o) : isKaydiYaz(o)); } catch (e) { json(400, { ok: false }); } });
      return;
    }
    if (req.method === 'POST' && u.pathname === '/arama') {
      let govde = '';
      req.on('data', c => { govde += c; if (govde.length > 8192) req.destroy(); });
      req.on('end', () => { try { const o = JSON.parse(govde || '{}'); json(200, aramaKur(o.no, o.sil ? null : o)); } catch (e) { json(400, { ok: false }); } });
      return;
    }
    if (req.method === 'POST' && u.pathname === '/api-kod') {
      let govde = '';
      req.on('data', c => { govde += c; if (govde.length > 4096) req.destroy(); });
      req.on('end', async () => { try { json(200, await apiKod(JSON.parse(govde || '{}'))); } catch (e) { json(400, { ok: false }); } });
      return;
    }
    if (req.method === 'POST' && u.pathname === '/siparis-url') {
      let govde = '';
      req.on('data', c => { govde += c; if (govde.length > 4096) req.destroy(); });
      req.on('end', () => { let o; try { o = JSON.parse(govde || '{}'); } catch (e) { return json(400, { ok: false }); } if (!ideasoftMu(o) && !o.dogrula) return json(200, null); if (o.dogrula) { o.sessiz = true; o.zorla = true; } sipUrlIsle(o).then(v => json(200, v), () => json(200, null)); });
      return;
    }
    if (req.method === 'POST' && (u.pathname === '/siparis' || u.pathname === '/liste')) {
      let govde = '';
      req.on('data', c => { govde += c; if (govde.length > 262144) req.destroy(); });
      req.on('end', () => { try { const o = JSON.parse(govde || '{}'); if (o.uz) uzantiSurum = String(o.uz).slice(0, 20); if (!ideasoftMu(o)) return json(200, { ok: false, yok: true }); json(200, u.pathname === '/liste' ? sipListeIsle(o.satirlar) : benzerEkle(sipIsle(o))); } catch (e) { json(400, { ok: false }); } });
      return;
    }
    json(404, { ok: false });
  });
  let i = 0;
  srv.on('error', e => {
    if (TEST) console.log('SUNUCU HATA', SIP_PORTLAR[i], e.message);
    if (i < SIP_PORTLAR.length - 1) { i++; setTimeout(() => srv.listen(SIP_PORTLAR[i], '127.0.0.1'), 200); }
    else sunucuDurum = { port: 0, hata: e.code || e.message };
  });
  srv.on('listening', () => { sunucuDurum = { port: SIP_PORTLAR[i], hata: '' }; if (TEST) console.log('SUNUCU', SIP_PORTLAR[i]); });
  srv.listen(SIP_PORTLAR[0], '127.0.0.1');
}
const UZANTI_KLASOR = () => klasor('Tarayici Uzantisi');
// Uzantı dosyaları: arayüz güncellemesi 'uzanti-<ad>' olarak yenisini getirdiyse o kullanılır (yeniden kurulum gerekmez)
function uzantiKaynak(ad) {
  if (arayuz().yama) { const y = path.join(YAMA_KLASOR(), 'uzanti-' + ad); if (fs.existsSync(y)) return y; }
  return path.join(__dirname, 'uzanti', ad);
}
function uzantiPaketSurum() { try { return JSON.parse(fs.readFileSync(uzantiKaynak('manifest.json'), 'utf8')).version || ''; } catch (e) { return ''; } }
function uzantiYaz() {
  try {
    const kaynakK = path.join(__dirname, 'uzanti'), hedef = UZANTI_KLASOR();
    const adlar = new Set(fs.readdirSync(kaynakK));
    // arayüz güncellemesiyle gelen yeni uzantı dosyaları da yazılsın
    if (arayuz().yama) { try { for (const f of fs.readdirSync(YAMA_KLASOR())) if (f.startsWith('uzanti-')) adlar.add(f.slice(7)); } catch (e) {} }
    // manifest en son: tarayıcı sürüm değişikliğini görüp kendini yenilediğinde diğer dosyalar hazır olsun
    for (const ad of [...adlar].sort((a, b) => (a === 'manifest.json') - (b === 'manifest.json'))) {
      const v = fs.readFileSync(uzantiKaynak(ad)), h = path.join(hedef, ad);
      let ayni = false; try { ayni = fs.readFileSync(h).equals(v); } catch (e) {}
      if (!ayni) fs.writeFileSync(h, v);
    }
  } catch (e) { if (TEST) console.log('UZANTI HATA', e.message); }
}

/* ---------------- bildirim düğmeleri (ensarasistan:// protokolü) ---------------- */
const PROTOKOL = 'ensarasistan';
const EYLEM_AD = { bitti: '✓ Bitti', ertele: '⏰ 1 saat sonra', sordum: 'Sordum', geldi: 'Geldi, devam', guncelle: '⟳ Şimdi güncelle', stokac: 'Ürünü aç' };
function protokolIsle(argv) {
  const u = (argv || []).find(a => typeof a === 'string' && a.toLowerCase().startsWith(PROTOKOL + '://'));
  if (!u) return false;
  const m = /^[a-z]+:\/\/([a-z]+)\/?([^/?#]*)/i.exec(u); if (!m) return false;
  const eylem = m[1].toLowerCase(), id = decodeURIComponent(m[2] || '');
  if (eylem === 'ac') { pencereGoster(); if (pencere && id) pencere.webContents.send('bildirim-tik', id); return true; }
  if (eylem === 'stokac') { const x = stokYukle().l.find(y => 'stok-' + y.id === id); if (x) disAc(x.url); return true; }
  if (eylem === 'guncelle') pencereGoster(); // ilerleme görünsün
  if (EYLEM_AD[eylem] && pencere) pencere.webContents.send('bildirim-eylem', { eylem, id });
  return true;
}
const xmlKac = t => String(t || '').replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));

/* ---------------- hızlı not penceresi ---------------- */
let notListesi = [], notPencere = null;
function notGoster() {
  if (!notPencere || notPencere.isDestroyed()) {
    notPencere = new BrowserWindow({ width: 430, height: 620, frame: false, resizable: true, minWidth: 340, minHeight: 420, alwaysOnTop: true, skipTaskbar: true, show: false, backgroundColor: '#FFFFFF', icon: IKON,
      webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false } });
    notPencere.loadFile(arayuzDosya('not.html'));
    notPencere.on('blur', () => { if (!TEST && notPencere && !notPencere.isDestroyed()) notPencere.hide(); });
    notPencere.webContents.once('did-finish-load', () => notKonumla());
    return;
  }
  notKonumla();
}
function notKonumla() {
  const p = screen.getCursorScreenPoint(), d = screen.getDisplayNearestPoint(p).workArea;
  const [w, h] = notPencere.getSize();
  const x = Math.max(d.x, Math.min(p.x - 40, d.x + d.width - w)), y = Math.max(d.y, Math.min(p.y - 20, d.y + d.height - h));
  notPencere.setPosition(Math.round(x), Math.round(y));
  notPencere.show(); notPencere.focus(); notPencere.webContents.send('not-ac');
}
function baslangicAyarla() {
  if (!app.isPackaged || process.platform !== 'win32') return;
  app.setLoginItemSettings({ openAtLogin: !!ayar.acilistaBaslat, path: process.execPath, args: ayar.acilistaGoster === false ? ['--gizli'] : [], name: AUMID });
}
function kisayolKontrol() {
  if (!app.isPackaged || process.platform !== 'win32') return;
  try {
    const lnk = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', UYGULAMA_ADI + '.lnk');
    if (!fs.existsSync(lnk)) shell.writeShortcutLink(lnk, 'create', { target: process.execPath, appUserModelId: AUMID, icon: path.join(path.dirname(process.execPath), 'icon.ico'), iconIndex: 0, description: UYGULAMA_ADI });
  } catch (e) {}
}

/* ---------------- bildirimler ---------------- */
// Windows bildiriminde logo (paket dışına açılmış simge dosyası)
const TOAST_LOGO = (() => { try { return fs.existsSync(IKON) ? `<image placement="appLogoOverride" hint-crop="none" src="${require('url').pathToFileURL(IKON).href}"/>` : ''; } catch (e) { return ''; } })();
const acikBildirimler = new Set();
function bildir({ baslik, metin, gid, kalici, eylemler }) {
  const ey = (Array.isArray(eylemler) ? eylemler : []).filter(x => EYLEM_AD[x]).slice(0, 3);
  if (TEST) { console.log('BILDIRIM', baslik, '|', metin, ey.length ? '| ' + ey.join(',') : ''); return; }
  if (!Notification.isSupported()) return;
  const secenek = { title: baslik || UYGULAMA_ADI, body: metin || '', icon: IKON, timeoutType: kalici ? 'never' : 'default', urgency: kalici ? 'critical' : 'normal' };
  // Windows: bütün bildirimler aynı tasarımda — logo, kalın başlık, en fazla 3 satır, uzunsa "devamı programda", imza
  if (process.platform === 'win32') {
    const id = gid ? encodeURIComponent(gid) : '', tum = String(metin || '').split('\n').map(x => x.trim()).filter(Boolean);
    const govde = tum.slice(0, 3).join('\n'), fazla = tum.length > 3 ? `+${tum.length - 3} satır daha · açmak için tıkla` : '';
    const eylemli = ey.length && id;
    const bas = eylemli || id ? ` activationType="protocol" launch="${PROTOKOL}://ac/${id}"` : '';
    const eylemler = eylemli ? `<actions>${ey.map(x => `<action content="${xmlKac(EYLEM_AD[x])}" activationType="protocol" arguments="${PROTOKOL}://${x}/${id}"/>`).join('')}${kalici ? '<action content="Kapat" activationType="system" arguments="dismiss"/>' : ''}</actions>` : (kalici ? '<actions><action content="Kapat" activationType="system" arguments="dismiss"/></actions>' : '');
    // bildirim merkezinde konuya göre grupla
    const metinH = (baslik || '') + ' ' + (metin || '');
    const kat = gid === 'trendyol' ? ['trendyol', 'Trendyol'] : /^stok-/.test(gid || '') ? ['stok', 'Stok takibi'] : /güncelleme|sürüm hazır|yeni sürüm/i.test(metinH) ? ['program', 'Program'] : /havale|ödeme geldi/i.test(metinH) ? ['havale', 'Havaleler'] : /sipariş|fatura|kargo|takip|teslim|çıktı/i.test(metinH) ? ['siparis', 'Siparişler'] : ['gorev', 'Görevler'];
    const grup = `<header id="${kat[0]}" title="${kat[1]}" arguments="${PROTOKOL}://ac/" activationType="protocol"/>`;
    secenek.toastXml = `<toast${bas}${kalici ? ' scenario="reminder"' : ''}>${grup}<visual><binding template="ToastGeneric">${TOAST_LOGO}<text hint-maxLines="2">${xmlKac(baslik || UYGULAMA_ADI)}</text>${govde ? `<text>${xmlKac(govde)}</text>` : ''}${fazla ? `<text>${xmlKac(fazla)}</text>` : ''}<text placement="attribution">Ensar Asistan</text></binding></visual>${eylemler}</toast>`;
  }
  const n = new Notification(secenek);
  acikBildirimler.add(n);
  n.on('click', () => { pencereGoster(); if (pencere) pencere.webContents.send('bildirim-tik', gid || ''); acikBildirimler.delete(n); });
  n.on('close', () => acikBildirimler.delete(n));
  n.show();
}

/* ---------------- pano izleme ---------------- */
let sonMetin = '', sonGorsel = '';
function gorselIzi(img) { const s = img.getSize(); const k = img.resize({ width: 48, height: Math.max(1, Math.round(48 * s.height / s.width)), quality: 'good' }); return crypto.createHash('sha1').update(k.toBitmap()).update(s.width + 'x' + s.height).digest('hex'); }
function panoIlkDurum() {
  try { sonMetin = clipboard.readText(); const img = clipboard.readImage(); sonGorsel = img.isEmpty() ? '' : gorselIzi(img); } catch (e) {}
}
function panoKontrol() {
  if (!pencere) return;
  if (!ayar.panoIzle || !pencere) return;
  try {
    const bicimler = clipboard.availableFormats();
    if (bicimler.some(b => b.startsWith('image/'))) {
      const img = clipboard.readImage();
      if (!img.isEmpty()) {
        const iz = gorselIzi(img);
        if (iz !== sonGorsel) { sonGorsel = iz; pencere.webContents.send('pano-yeni', { png: img.toPNG() }); }
        return;
      }
    }
    const t = clipboard.readText();
    if (t && t !== sonMetin) { sonMetin = t; if (t.trim()) pencere.webContents.send('pano-yeni', { metin: t }); }
  } catch (e) {}
}

/* ---------------- IPC ---------------- */
function ipcKur() {
  ipcMain.handle('veri-oku', () => { try { return fs.readFileSync(path.join(klasor(), 'ensar-is-takip.json'), 'utf8'); } catch (e) { return null; } });
  ipcMain.handle('veri-yaz', (e, json) => {
    atomikYaz(path.join(klasor(), 'ensar-is-takip.json'), json);
    try { atomikYaz(path.join(klasor('Yedekler'), bugun() + '.json'), json); } catch (e2) {}
    return true;
  });
  ipcMain.handle('gorsel-yaz', (e, ad, veri) => { if (TEST) console.log('GORSEL-YAZ', ad, veri && veri.length); fs.writeFileSync(path.join(klasor('Gorseller'), guvenliAd(ad)), Buffer.from(veri)); return true; });
  ipcMain.handle('gorsel-oku', (e, ad) => { try { return fs.readFileSync(path.join(klasor('Gorseller'), guvenliAd(ad))); } catch (e2) { return null; } });
  ipcMain.handle('gorsel-sil', (e, ad) => { try { fs.unlinkSync(path.join(klasor('Gorseller'), guvenliAd(ad))); } catch (e2) {} return true; });
  ipcMain.handle('klasor-ac', () => shell.openPath(klasor()));
  ipcMain.handle('klasor-degistir', async () => {
    const r = await dialog.showOpenDialog(pencere, { title: 'Kayıt klasörünü seç', defaultPath: ayar.klasor, properties: ['openDirectory', 'createDirectory'] });
    if (r.canceled || !r.filePaths[0]) return null;
    const eski = ayar.klasor, yeni = r.filePaths[0];
    if (path.resolve(eski) === path.resolve(yeni)) return null;
    for (const alt of ['Gorseller', 'Yedekler']) { try { fs.cpSync(path.join(eski, alt), path.join(yeni, alt), { recursive: true, force: false, errorOnExist: false }); } catch (e2) {} }
    let veri = null; try { veri = fs.readFileSync(path.join(yeni, 'ensar-is-takip.json'), 'utf8'); } catch (e2) {}
    sipYukle(); ayar.klasor = yeni; ayarKaydet(); try { atomikYaz(SIP_YOL(), JSON.stringify(siparisler)); } catch (e) {} uzantiYaz();
    return { yol: yeni, veri };
  });
  ipcMain.handle('bildirim', (e, o) => { bildir(o || {}); return true; });
  ipcMain.handle('pano-oku', () => {
    const img = clipboard.readImage();
    if (!img.isEmpty() && clipboard.availableFormats().some(b => b.startsWith('image/'))) return { png: img.toPNG() };
    return { metin: clipboard.readText() };
  });
  ipcMain.handle('pano-yaz-metin', (e, t) => { clipboard.writeText(String(t)); sonMetin = String(t); return true; });
  ipcMain.handle('pano-yaz-gorsel', (e, veri) => { const img = nativeImage.createFromBuffer(Buffer.from(veri)); clipboard.writeImage(img); sonGorsel = gorselIzi(img); return true; });
  ipcMain.handle('pano-izle', (e, b) => { ayar.panoIzle = !!b; ayarKaydet(); tepsiMenu(); if (b) panoIlkDurum(); return true; });
  ipcMain.handle('baslangic', (e, b) => { ayar.acilistaBaslat = !!b; ayarKaydet(); baslangicAyarla(); tepsiMenu(); return true; });
  ipcMain.handle('acilis-goster', (e, b) => { ayar.acilistaGoster = !!b; ayarKaydet(); baslangicAyarla(); tepsiMenu(); return true; });
  ipcMain.handle('mica-ayar', (e, acik) => { ayar.mica = !!acik; ayarKaydet(); return ayar.mica; });
  ipcMain.handle('bilgi', () => { const a = arayuz(); return { mica: micaAcik, win11: win11Mi, micaAyar: ayar.mica !== false, surum: app.getVersion(), arayuzSurum: a.surum, yama: !!a.yama, klasor: ayar.klasor, panoIzle: ayar.panoIzle, acilistaBaslat: ayar.acilistaBaslat, acilistaGoster: ayar.acilistaGoster !== false, kisayolTus: ayar.kisayolTus, notTus: ayar.notTus, gorevTus: ayar.gorevTus, kuryeUyari: ayar.kuryeUyari !== false }; });
  ipcMain.handle('guncelleme-yukle', async () => {
    const r = await dialog.showOpenDialog(pencere, { title: 'Güncelleme dosyasını seç', filters: [{ name: 'Ensar Asistan güncellemesi', extensions: ['ensar', 'html'] }], properties: ['openFile'] });
    if (r.canceled || !r.filePaths[0]) return { ok: false };
    return yamaUygula(r.filePaths[0]);
  });
  ipcMain.handle('guncelleme-geri-al', () => { try { fs.unlinkSync(YAMA_YOL()); } catch (e) {} pencere.loadFile(arayuz().yol); return true; });
  ipcMain.handle('cikis', () => { app.cikiliyor = true; app.quit(); });
  ipcMain.handle('guncelleme-durum', () => gDurum);
  ipcMain.handle('guncelleme-kontrol', () => guncellemeKontrol(true));
  ipcMain.handle('guncelleme-indir', () => guncellemeIndir());
  ipcMain.handle('guncelleme-uygula', () => guncellemeUygula());
  ipcMain.handle('zorunlu-ertele', () => zorunluErtele());
  ipcMain.handle('guncelleme-ertele', () => { gYay({ ertelendi: Date.now(), goster: 0 }); return true; });
  ipcMain.handle('yenilik-al', () => { const y = ayar.yenilik; if (y && y.surum === arayuz().surum) { delete ayar.yenilik; ayarKaydet(); return y; } return null; });
  ipcMain.handle('kisayollar', (e, l) => { kisayolListesi = Array.isArray(l) ? l : []; tepsiMenu(); if (hizliPencere && !hizliPencere.isDestroyed()) hizliPencere.webContents.send('hizli-yenile'); return true; });
  ipcMain.handle('hizli-liste', () => kisayolListesi);
  ipcMain.handle('hizli-kopyala', (e, id, sadeceIban) => { const k = kisayolListesi.find(x => x.id === id); if (!k) return false; kisayolKopyala(k, sadeceIban); if (pencere) pencere.webContents.send('kisayol-kullanildi', id); setTimeout(() => { if (hizliPencere && !hizliPencere.isDestroyed()) hizliPencere.hide(); }, 450); return true; });
  ipcMain.handle('hizli-kapat', () => { if (hizliPencere && !hizliPencere.isDestroyed()) hizliPencere.hide(); return true; });
  ipcMain.handle('hizli-ana', () => { if (hizliPencere && !hizliPencere.isDestroyed()) hizliPencere.hide(); pencereGoster(); if (pencere) pencere.webContents.send('sekme', 'kisayol'); return true; });
  ipcMain.handle('notlar', (e, l) => { notListesi = Array.isArray(l) ? l : []; if (notPencere && !notPencere.isDestroyed() && notPencere.isVisible()) notPencere.webContents.send('not-yenile'); return true; });
  ipcMain.handle('not-liste', () => notListesi);
  ipcMain.handle('not-ekle', (e, m) => {
    let v = String(m || '');
    if (m && typeof m === 'object') v = { metin: String(m.metin || ''), gorseller: Array.isArray(m.gorseller) ? m.gorseller.map(String).slice(0, 20) : [], sabah: !!m.sabah };
    if (pencere) pencere.webContents.send('not-ekle', v); return true;
  });
  ipcMain.handle('not-sabah', (e, id) => { if (pencere) pencere.webContents.send('not-sabah', id); return true; });
  ipcMain.handle('not-guncelle', (e, id, metin) => { if (pencere) pencere.webContents.send('not-guncelle', { id, metin: String(metin || '') }); return true; });
  ipcMain.handle('not-sabit', (e, id) => { if (pencere) pencere.webContents.send('not-sabit', id); return true; });
  ipcMain.handle('not-kapat', () => { if (notPencere && !notPencere.isDestroyed()) notPencere.hide(); return true; });
  ipcMain.handle('not-ana', () => { if (notPencere && !notPencere.isDestroyed()) notPencere.hide(); pencereGoster(); if (pencere) pencere.webContents.send('sekme', 'notlar'); return true; });
  ipcMain.handle('not-tus', (e, acc) => { const eski = ayar.notTus; ayar.notTus = acc || ''; const r = tusKaydet(); if (!r.not) { ayar.notTus = eski; tusKaydet(); } ayarKaydet(); tepsiMenu(); return { ok: r.not }; });
  ipcMain.handle('gorev-ekle', (e, o) => { if (!o || !String(o.metin || '').trim()) return false; if (pencere) pencere.webContents.send('gorev-ekle', { metin: String(o.metin).slice(0, 400), yok: Array.isArray(o.yok) ? o.yok.map(String).slice(0, 5) : [], oncelik: String(o.oncelik || '') }); return true; });
  ipcMain.handle('gorev-kapat', () => { if (gorevPencere && !gorevPencere.isDestroyed()) gorevPencere.hide(); return true; });
  ipcMain.handle('gorev-tus', (e, acc) => { const eski = ayar.gorevTus; ayar.gorevTus = acc || ''; const r = tusKaydet(); if (!r.gorev) { ayar.gorevTus = eski; tusKaydet(); } ayarKaydet(); tepsiMenu(); return { ok: r.gorev }; });
  ipcMain.handle('siparisler', () => sipYukle());
  // kurumsal PDF: arayüzün hazırladığı HTML gizli pencerede A4 PDF'e çevrilir, Raporlar klasörüne yazılır ve açılır
  ipcMain.handle('logo-oku', () => logoOkuCalistir(false));
  ipcMain.handle('logo-kontrol', () => logoKontrol(true));
  ipcMain.handle('karne', () => karneOzet());
  ipcMain.handle('kurye-adaylar', () => kuryeAdaylar());
  lpKur();
  ipcMain.handle('desi-uyari', () => desiUyarilari());
  ipcMain.handle('kargo-kim', (e, takip, d) => kargoKim(takip, d) ? kargoOzet() : null);
  ipcMain.handle('desi-ok', (e, takip, ok) => { const g = kargoYukle().G[String(takip || '')]; if (!g) return false; if (ok === false) delete g.desiOk; else g.desiOk = Date.now(); kargoKaydet(); return true; });
  ipcMain.handle('desi-esik', (e, o) => { const n = x => { x = parseFloat(String(x).replace(',', '.')); return x > 0 && x < 100000 ? x : 0; }; if (n(o && o.desi)) ayar.desiEsik = n(o.desi); if (n(o && o.ucret)) ayar.ucretEsik = n(o.ucret); ayarKaydet(); return desiEsik(); });
  ipcMain.handle('api-durum', () => apiDurum());
  ipcMain.handle('api-kaydet', (e, o) => { const a = apiAyar(); o = o || {}; if (o.sil) { ayar.api = {}; ayarKaydet(); apiYay(); try { fs.unlinkSync(path.join(klasor(), 'api-kontrol.json')); } catch (x) {} return apiDurum(); }
    if (o.acik !== undefined) a.acik = !!o.acik;
    if (o.mod !== undefined) a.mod = o.mod === 'oto' ? 'oto' : 'elle';
    const yeniId = o.clientId !== undefined && String(o.clientId).trim() && String(o.clientId).trim() !== a.clientId, yeniSecret = o.clientSecret && String(o.clientSecret).trim() !== a.clientSecret;
    if (yeniId) a.clientId = String(o.clientId).trim().slice(0, 200); if (yeniSecret) a.clientSecret = String(o.clientSecret).trim().slice(0, 200);
    if (yeniId || yeniSecret) { delete a.token; delete a.refresh; delete a.tokenSon; a.sonHata = ''; } // yeni anahtar: yeniden "Bağlan" gerekir
    if (o.magaza !== undefined) a.magaza = API_MAGAZA(o.magaza); if (o.yonlendirme !== undefined) a.yonlendirme = String(o.yonlendirme).trim().slice(0, 300);
    ayarKaydet(); apiYay(); return apiDurum(); });
  ipcMain.handle('api-baglan', () => apiBaglan());
  ipcMain.handle('api-test', () => apiTest());
  ipcMain.handle('api-tara', () => apiTara());
  ipcMain.handle('api-son', () => { try { return JSON.parse(fs.readFileSync(path.join(klasor(), 'api-kontrol.json'), 'utf8')); } catch (e) { return null; } });
  ipcMain.handle('api-takip-yaz', (e, no, takip) => apiTakipYaz(no, takip));
  ipcMain.handle('api-adaylar', () => apiAdaylar());
  ipcMain.handle('api-uygula', (e, liste) => apiUygula(liste));
  ipcMain.handle('kurye-ayar', (e, acik) => { ayar.kuryeUyari = !!acik; ayarKaydet(); return ayar.kuryeUyari; });
  ipcMain.handle('logo-kontrol-son', () => { try { return JSON.parse(fs.readFileSync(path.join(klasor(), 'logo-kontrol.json'), 'utf8')); } catch (e) { return null; } });
  ipcMain.handle('pdf-kaydet', async (e, o) => {
    let w = null;
    try {
      if (!o || typeof o.html !== 'string' || o.html.length > 4e6) return { ok: false, hata: 'gecersiz' };
      w = new BrowserWindow({ show: false, width: 900, height: 1200, webPreferences: { javascript: false, sandbox: true } });
      await w.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(o.html));
      const pdf = await w.webContents.printToPDF({ pageSize: 'A4', printBackground: true, margins: { top: 0.45, bottom: 0.6, left: 0.45, right: 0.45 },
        displayHeaderFooter: true, headerTemplate: '<span></span>',
        footerTemplate: `<div style="width:100%;font:8px 'Segoe UI',Arial,sans-serif;color:#8a8a85;padding:0 34px;display:flex;justify-content:space-between"><span>${String(o.alt || 'Ensar Asistan').replace(/[<>&]/g, '')}</span><span>Sayfa <span class="pageNumber"></span> / <span class="totalPages"></span></span></div>` });
      const ad = String(o.ad || 'rapor.pdf').replace(/[\\/:*?"<>|]/g, '-').slice(0, 120);
      const yol = path.join(klasor('Raporlar'), ad.endsWith('.pdf') ? ad : ad + '.pdf');
      fs.writeFileSync(yol, pdf);
      if (!TEST) shell.openPath(yol);
      return { ok: true, yol };
    } catch (err) { return { ok: false, hata: String(err && err.message || err) }; }
    finally { try { if (w && !w.isDestroyed()) w.destroy(); } catch (x) {} }
  });
  ipcMain.handle('siparis-isaret', (e, no, alan, deger) => {
    const S = sipYukle(), s = S[String(no)]; if (!s) return null;
    if (alan === 'sil') { delete S[s.no]; sipKaydet(); return { silindi: s.no }; }
    if (alan === 'fatura') { if (deger) { s.fatura = { z: Date.now(), el: true }; delete s.faturaSor; } else delete s.fatura; }
    if (alan === 'not') { notYaz(s, deger || ''); sipKaydet(); sipYay(s); return s; }
    if (alan === 'notOk') { notYaz(s, undefined, !!deger); sipKaydet(); sipYay(s); return s; }
    if (alan === 'arama') return aramaKur(s.no, deger);
    if (alan === 'benzerOk') { s.benzerOk = (s.benzer || []).slice(); (s.benzer || []).forEach(n => { const o = sipYukle()[n]; if (o) o.benzerOk = [...new Set([...(o.benzerOk || []), s.no])]; }); sipKaydet(); sipYay(s); return s; }
    if (alan === 'iade' && deger && /^(geldi|para|gonder)$/.test(deger.adim)) { s.iade ||= {}; if (deger.v) s.iade[deger.adim] = Date.now(); else delete s.iade[deger.adim]; if (!Object.keys(s.iade).length) delete s.iade; sipKaydet(); sipYay(s); return s; }
    if (alan === 'etiket') { if (deger) s.etiket = String(deger).slice(0, 30); else delete s.etiket; sipKaydet(); sipYay(s); kargoUygula(); return s; }
    if (alan === 'kargoOnay' && s.kargo) {
      try { const K = kargoYukle(), g = K.G[s.kargo.takip]; if (g) { K.ogren ||= {}; KE.ogrenEkle(K.ogren, KE.ozellik(s, g, !!s.kargo.rakip), !!deger, [KE.adAnahtar(s.alici || s.musteri), KE.adAnahtar(g.alici)]); kargoKaydet(); } } catch (e) {}
      if (deger) { s.kargo.onay = Date.now(); s.kargo.emin = true; sipKaydet(); kargoUygula(); return s; }
      s.kargoRed = (s.kargoRed || []).concat(s.kargo.takip).slice(-10); delete s.kargo; sipKaydet(); kargoUygula(); return s;
    }
    if (alan === 'durumElle') { const d = String(deger || '').slice(0, 40); if (d) { s.durumlar = s.durumlar || []; s.durumlar.push({ z: Date.now(), d, el: true }); if (s.durumlar.length > 20) s.durumlar.shift(); s.durum = d; delete s.faturaSor; if (!s.fatura) s.fatura = { z: Date.now(), el: true, d: 'elle' }; } sipKaydet(); sipYay(s); return s; }
    if (alan === 'havaleGeldi') { s.havale = Object.assign({}, s.havale || {}, { durum: deger ? 'geldi' : 'bekliyor', z: Date.now() }); sipKaydet(); sipYay(s); return s; }
    if (alan === 'takipDogru') { takipDogru(s); sipKaydet(); sipYay(s); kargoUygula(); return s; }
    if (alan === 'virman') { if (deger) s.virman = { z: Date.now() }; else delete s.virman; sipKaydet(); sipYay(s); return s; }
    if (alan === 'uyariKapat') { uyariKapat(s); sipKaydet(); sipYay(s); kargoUygula(); return s; }
    if (alan === 'aramaBitti' && s.arama) { if (deger) s.arama.bitti = Date.now(); else delete s.arama.bitti; sipYay(s); }
    sipKaydet(); return s;
  });
  ipcMain.handle('kargo-ozet', () => kargoOzet());
  ipcMain.handle('trendyol', (e, ad, v) => tyKomut(String(ad || ''), v));
  ipcMain.handle('stok-liste', () => stokYukle());
  ipcMain.handle('stok-ekle', (e, metin) => stokEkle(metin));
  ipcMain.handle('stok-sil', (e, id) => { const S = stokYukle(); S.l = S.l.filter(x => x.id !== id); stokKaydet(); return S; });
  ipcMain.handle('stok-bak', (e, id) => stokBak(id ? [String(id)] : undefined));
  ipcMain.handle('stok-saat', (e, n) => { const S = stokYukle(); n = Math.round(+n); if (n >= 1 && n <= 12) S.saat = n; stokKaydet(); return S; });
  ipcMain.handle('stok-goruldu', () => { const S = stokYukle(); if (S.l.some(x => x.yeni)) { S.l.forEach(x => { x.yeni = false; }); stokKaydet(); } return S; });
  ipcMain.handle('kargo-maliyet', (e, gun) => kargoMaliyet(+gun || 30));
  ipcMain.handle('virman-liste', () => virmanListe());
  ipcMain.handle('virman-bas', (e, g) => { if (/^\d{4}-\d{2}-\d{2}$/.test(g || '')) { ayar.virmanBas = g; ayarKaydet(); } return virmanListe(); });
  ipcMain.handle('ekran-duraklat', (e, b) => { EK.dur = !!b; ekranYay(); return { dur: EK.dur, gizli: !!ekranEngel(), n: EK.kareler.length }; });
  ipcMain.handle('gelistirici', (e, b) => b === undefined || b === null ? gelAcik() : gelAyarla(b));
  ipcMain.handle('gel-liste', () => GEL.l);
  ipcMain.handle('sistem-durum', () => sistemDurum());
  ipcMain.handle('sip-gun', (e, n) => { if (n !== undefined && n !== null) { n = Math.round(+n); if (n >= 7 && n <= 365) { ayar.sipGun = n; ayarKaydet(); } } return SIP_GUN(); });
  ipcMain.handle('arsiv-eski', () => { sipYukle(); return ayar.arsivEski || []; });
  ipcMain.handle('siparis-ac', (e, url) => { disAc(url); return true; });
  ipcMain.handle('uzanti-klasor', () => { uzantiYaz(); const k = UZANTI_KLASOR(); shell.openPath(k); return k; });
  ipcMain.handle('uzanti-durum', () => ({ son: uzantiSon, klasor: UZANTI_KLASOR(), surum: uzantiSurum, paketSurum: uzantiPaketSurum(), port: sunucuDurum.port, hata: sunucuDurum.hata, yedektenAcildi: sipYedektenAcildi }));
  ipcMain.handle('kisayol-tus', (e, acc) => { const eski = ayar.kisayolTus; ayar.kisayolTus = acc || ''; const r = tusKaydet(); if (!r.kisayol) { ayar.kisayolTus = eski; tusKaydet(); } ayarKaydet(); tepsiMenu(); return { ok: r.kisayol }; });
}

function argumanYama(argv) { if (TEST) console.log('ARGV', JSON.stringify(argv)); const f = (argv || []).find(a => /\.ensar$/i.test(a)); if (f && fs.existsSync(f)) setTimeout(() => yamaUygula(f), 800); }

/* ---------------- başlat ---------------- */
app.on('second-instance', (e, argv) => { if (protokolIsle(argv)) return; pencereGoster(); argumanYama(argv); });
app.whenReady().then(() => {
  ayarYukle();
  ipcKur();
  const gizli = process.argv.includes('--gizli');
  pencereOlustur(gizli);
  if (!TEST) { tepsiOlustur(); baslangicAyarla(); kisayolKontrol(); try { if (app.isPackaged) app.setAsDefaultProtocolClient(PROTOKOL); } catch (e) {} }
  sunucuKur(); uzantiYaz();
  // açılışta eşleştirmeyi bir kez yenile: öğrenme eski doğrulanmış kayıtlardan başlasın, uyarılar güncellensin
  setTimeout(() => { try { if (Object.keys(kargoYukle().G).length) kargoUygula(); } catch (e) {} }, 3000);
  panoIlkDurum();
  setInterval(panoKontrol, 1500);
  setTimeout(logoZamanla, 90000); setInterval(logoZamanla, 10 * 60000);
  setTimeout(logoIzleBaslat, 5000);
  if (!TEST) setInterval(() => { try { kuryeZamanla(); } catch (e) {} }, 60000);
  if (!TEST) setInterval(() => { try { stokZamanla(); } catch (e) {} try { tyZamanla(); } catch (e) {} }, 60000);
  if (!TEST) setInterval(() => { const h = new Date().getHours(); if (h >= 8 && h < 19 && new Date().getDay() !== 0) apiOtoTara(1000); }, 60 * 60000);
  tusKaydet();
  if (!TEST || process.env.ENSAR_GUNCELLEME_URL) { setTimeout(() => guncellemeKontrol(false), TEST ? 1500 : 20000); setInterval(() => guncellemeKontrol(false), 5 * 60e3); } // yalnızca küçük sürüm dosyası okunur
  powerMonitor.on('resume', () => { if (pencere) pencere.webContents.send('uyandi'); setTimeout(() => guncellemeKontrol(false), 15000); });
  argumanYama(process.argv);
  if (TEST) { global.ensarTest = { lpEkran, lpDenetle, LP, zorunluBaslat, gd: () => gDurum, arayuz, tyYukle, tyGelen, tySiteBak, tyZamanla, tyKomut, stokBak, stokEkle, stokZamanla, stokYukle, protokolIsle, EK, ekranEngel, ozelMi, LIZ, lpGoster, lpGonder, lpPencere, ayar, GEL, gelAyarla, gelLogo, gelCiz, kargoMaliyet, virmanListe, siraBilgi, takipDogru, sistemDurum, sipArsivle, sipListeIsle, kargoUygula, eskiTarih, kargoIsle, kargoOzet, sipUrlIsle, apiFirmaIsle, LIZ, lzKanca, LZ_API, lpFisSatir, lpHesapAc, LP, lpEkran, lpDurum, lpSonGorulen, sipIsle, logoIzleSatir, logoFaturaIsle, apiAdaylar, apiUygula, kuryeZamanla, kuryeAdaylar, karneOzet, desiUyarilari, desiAyir, ucretSay, kargoYukle, apiKod, apiAyar, apiBaglan, apiDurum, aramaKur, sipKaydetHemen: () => { const j = JSON.stringify(sipYukle()); atomikYaz(SIP_YOL(), j); atomikYaz(path.join(klasor('Yedekler'), 'siparisler-' + bugun() + '.json'), j); }, gorevGoster, gorevPen: () => gorevPencere, protokolIsle, sipYukle, notGoster, notPen: () => notPencere, notListe: () => notListesi, guncellemeKontrol, guncellemeUygula, durum: () => gDurum, hizliGoster, hizli: () => hizliPencere, liste: () => kisayolListesi }; require(process.env.ENSAR_TEST_DOSYA || './test-calistir.js')(pencere, app); }
});
app.on('window-all-closed', e => { /* tepside çalışmaya devam */ });
app.on('before-quit', () => { app.cikiliyor = true; logoIzleDur(); ekranBitir();
  if (LP.fisSurec) { try { LP.fisSurec.kill(); } catch (e) {} }
  try { if (siparisler) { clearTimeout(sipZaman); atomikYaz(SIP_YOL(), JSON.stringify(siparisler)); } } catch (e) {} try { if (kargolar) { clearTimeout(kargoZaman); atomikYaz(KARGO_YOL(), JSON.stringify(kargolar)); } } catch (e) {} // bekleyen kayıtlar yazılsın
  setTimeout(() => app.exit(0), 3000); // bir pencere takılırsa bile yarım açık kalma
});
// beklenmeyen hata: korkutucu İngilizce kutu yerine kayda yaz, program çalışmaya devam etsin
process.on('uncaughtException', e => { try { console.error('HATA', e && e.stack || e); fs.appendFileSync(path.join(klasor('Raporlar'), 'hata.log'), new Date().toLocaleString('tr-TR') + ' · ' + app.getVersion() + ' · ' + (e && e.stack || e) + '\n'); } catch (x) {} });
app.on('will-quit', () => { globalShortcut.unregisterAll(); });
