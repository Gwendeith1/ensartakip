// Ensar Asistan — kurtarıcı (2.16). Programın İLK çalışan parçası: main.js'i yükler, açılamıyorsa kendi kendine onarır.
// main.js bozuk olsa bile çalışmalı → yalnız electron/node kullanır, main.js'ten HİÇBİR ŞEY çağırmaz. Az değiştir, çok dene (araclar/kurtar-test).
//  1) Her açılış sayılır; arayüz "hazırım" deyip 20 sn yaşayınca sayaç sıfırlanır.
//  2) Arayüz paketi bozuksa: paket kenara alınır, kurulumla gelen arayüz açılır.
//  3) Program üst üste 3 kez açılamazsa: yayında yeni sürüm varsa indirip kurar; yoksa bir kez önceki sürüme döner; o da yoksa dakikada bir bakar.
'use strict';
const { app, BrowserWindow, ipcMain, net, shell } = require('electron');
const path = require('path'), fs = require('fs'), crypto = require('crypto');
app.setName('Ensar Is Takip');
const TEST = process.env.ENSAR_TEST === '1', DENE = process.env.ENSAR_KURTAR_KLASOR || '';
const URL_ = process.env.ENSAR_GUNCELLEME_URL || 'https://raw.githubusercontent.com/Gwendeith1/ensartakip/main/guncelleme/guncelleme.json';
const SINIR = 3, SURE = DENE ? { hazir: 6000, yuk: 3000, saglam: 1500, ara: 2000 } : { hazir: 90000, yuk: 20000, saglam: 20000, ara: 60000 };

if (TEST && !DENE) require('./main.js');
else if (!DENE && !app.requestSingleInstanceLock()) { app.quit(); process.exit(0); } // ikinci tıklama "çökme" sayılmasın
else basla();

function basla() {
  const kok = DENE || app.getPath('userData'), DOSYA = path.join(kok, 'acilis.json');
  const kars = (a, b) => { const x = String(a || '0').split('.').map(Number), y = String(b || '0').split('.').map(Number); for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
  const surum = app.getVersion();
  let D = {}; try { D = JSON.parse(fs.readFileSync(DOSYA, 'utf8')) || {}; } catch (e) {}
  if (D.surum !== surum) { D.surum = surum; D.n = 0; }
  if (!Array.isArray(D.bozuk)) D.bozuk = [];
  const yaz = () => { try { fs.mkdirSync(kok, { recursive: true }); fs.writeFileSync(DOSYA + '.tmp', JSON.stringify(D)); fs.renameSync(DOSYA + '.tmp', DOSYA); } catch (e) {} };
  const kayit = t => { console.log('KURTAR', t); try { const f = path.join(kok, 'kurtar.log'); try { if (fs.statSync(f).size > 200000) fs.unlinkSync(f); } catch (e) {} fs.appendFileSync(f, new Date().toLocaleString('tr-TR') + ' · ' + surum + ' · ' + t + '\n'); } catch (e) {} };
  const bozukYaz = s => { if (s && !D.bozuk.includes(s)) { D.bozuk.push(s); D.bozuk = D.bozuk.slice(-20); } };
  // main.js bununla bozuk çıkmış sürümü yeniden önermemeyi bilir
  global.ensarKurtar = { bozuk: s => D.bozuk.includes(s), durum: () => Object.assign({}, D) };
  D.n = (D.n || 0) + 1; yaz();
  let hazir = false, bitti = false;
  const yeniden = neden => { if (bitti) return; bitti = true; kayit('yeniden başlatılıyor: ' + neden); app.relaunch(); app.exit(0); };
  const paketKlasor = path.join(kok, 'arayuz');
  const paketAyir = () => { // elle/otomatik gelmiş arayüz paketi kurulumdakinden yeniyse kullanılıyordur: kenara al
    try {
      const oku = f => (/<meta\s+name="ensar-surum"\s+content="([\d.]+)"/.exec(fs.readFileSync(f, 'utf8')) || [])[1] || '0';
      const y = oku(path.join(paketKlasor, 'index.html')); let k = '0'; try { k = oku(path.join(__dirname, 'app', 'index.html')); } catch (e) {}
      if (kars(y, k) <= 0) return false;
      bozukYaz(y); yaz(); const h = path.join(kok, 'arayuz-bozuk'); fs.rmSync(h, { recursive: true, force: true }); fs.renameSync(paketKlasor, h); kayit('arayüz paketi ' + y + ' açılamadı, kenara alındı'); return true;
    } catch (e) { return false; }
  };
  if (D.n >= 2) paketAyir();
  if (D.n >= SINIR) return app.whenReady().then(() => onar('program ' + (D.n - 1) + ' kez açılamadı'));

  const saglam = () => { if (!hazir || bitti) return; D.n = 0; D.iyi = surum; D.donus = ''; yaz(); };
  ipcMain.on('arayuz-hazir', () => { if (hazir) return; hazir = true; setTimeout(saglam, SURE.saglam); });
  app.on('before-quit', () => { if (hazir) saglam(); bitti = true; });
  app.on('second-instance', () => { if (!hazir && !bitti && BrowserWindow.getAllWindows().length === 0 && Date.now() - bas > 15000) yeniden('pencere yok, kullanıcı yeniden açtı'); });
  const bas = Date.now();
  setTimeout(() => { if (!hazir) yeniden('arayüz açılmadı'); }, SURE.hazir);
  app.on('browser-window-created', (e, w) => w.webContents.once('did-finish-load', () => { if (/index\.html/.test(w.webContents.getURL())) setTimeout(() => { if (!hazir) yeniden('arayüz yüklendi ama çalışmadı'); }, SURE.yuk); }));
  // çalışırken arayüz süreci çökerse pencereyi yeniden yükle (10 dakikada en çok 3 kez)
  const cok = []; app.on('render-process-gone', (e, wc, d) => { if (bitti || !d || d.reason === 'clean-exit') return; const z = Date.now(); while (cok.length && z - cok[0] > 600000) cok.shift(); cok.push(z); kayit('arayüz çöktü: ' + d.reason); if (cok.length <= 3) setTimeout(() => { try { if (!wc.isDestroyed()) wc.reload(); } catch (x) {} }, 800); else yeniden('arayüz üst üste çöktü'); });
  try { require('./main.js'); }
  catch (e) { kayit('main.js yüklenemedi: ' + (e && e.stack || e)); bitti = true; app.whenReady().then(() => onar('program dosyası yüklenemedi')); }

  /* ---------- onarım ---------- */
  async function onar(neden) {
    bitti = true; kayit('ONARIM: ' + neden);
    app.removeAllListeners('window-all-closed'); app.on('window-all-closed', () => app.quit());
    const w = new BrowserWindow({ width: 520, height: 330, resizable: false, minimizable: true, maximizable: false, title: 'Ensar Asistan', backgroundColor: '#FFFFFF', webPreferences: { sandbox: true, javascript: true } }); w.removeMenu();
    app.removeAllListeners('second-instance'); app.on('second-instance', () => { try { w.show(); w.focus(); } catch (e) {} });
    w.webContents.on('will-navigate', (e, u) => { e.preventDefault(); if (/tekrar/.test(u)) { D.n = 0; yaz(); app.relaunch(); app.exit(0); } if (/elle/.test(u)) shell.openExternal('https://github.com/Gwendeith1/ensartakip#readme'); });
    await w.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent('<!DOCTYPE html><meta charset="utf-8"><title>Ensar Asistan</title><style>body{font:15px/1.5 "Segoe UI",sans-serif;margin:0;padding:30px 32px;color:#1A1A19;user-select:none}h1{font-size:20px;margin:0 0 8px}p{margin:0 0 12px;color:#55574F}#d{font-weight:600;color:#1A1A19;background:#FFF3C9;border-radius:10px;padding:11px 14px;margin:16px 0}a{display:inline-block;margin-right:8px;padding:9px 14px;border-radius:9px;border:1px solid #CBCDC6;color:#1A1A19;text-decoration:none;font-weight:600;font-size:14px}</style><h1>Ensar Asistan kendini onarıyor</h1><p>Program açılamadı. Siparişlerin, görevlerin ve ayarların yerinde duruyor. Bir şey yapman gerekmiyor, düzelince kendisi açılacak.</p><div id="d">Düzeltme aranıyor…</div><a href="https://ensar.invalid/tekrar">Yeniden dene</a><a href="https://ensar.invalid/elle">Elle kurulum sayfası</a>'));
    const yazi = t => { kayit(t); try { w.webContents.executeJavaScript('document.getElementById("d").textContent=' + JSON.stringify(t)); } catch (e) {} };
    const getir = async u => { const r = await net.fetch(u + (u.includes('?') ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('sunucu ' + r.status); return Buffer.from(await r.arrayBuffer()); };
    const kur = async (p, s) => {
      yazi('Sürüm ' + s + ' indiriliyor…'); const b = await getir(p.url);
      if (!p.sha256 || crypto.createHash('sha256').update(b).digest('hex') !== String(p.sha256).toLowerCase()) throw new Error('indirilen dosya doğrulanamadı');
      const h = path.join(app.getPath('temp'), 'ensar-onarim-' + String(s).replace(/[^\d.]/g, '') + '.exe'); fs.writeFileSync(h, b); yazi('Sürüm ' + s + ' kuruluyor, program birazdan açılacak…');
      if (DENE) { console.log('KURULUM', s); app.exit(0); return; }
      require('child_process').spawn(h, ['/S'], { detached: true, stdio: 'ignore', windowsHide: true }).unref(); setTimeout(() => app.exit(0), 600);
    };
    for (;;) {
      try {
        const g = JSON.parse((await getir(URL_)).toString('utf8'));
        if (g.kurulum && kars(g.programSurum, surum) > 0 && !D.bozuk.includes(g.programSurum)) { bozukYaz(surum); yaz(); await kur(g.kurulum, g.programSurum); return; }
        // düzeltme henüz yok: çalıştığı bilinen önceki sürüme bir kez dön
        if (g.onceki && g.onceki.programSurum && kars(g.onceki.programSurum, surum) < 0 && !D.bozuk.includes(g.onceki.programSurum) && D.donus !== surum) { D.donus = surum; bozukYaz(surum); yaz(); await kur(g.onceki, g.onceki.programSurum); return; }
        yazi('Düzeltme henüz yayınlanmadı, dakikada bir bakıyorum. Yayınlanınca kendisi kurulacak.');
      } catch (e) { yazi('Şu an ulaşılamadı (' + String(e.message || e).slice(0, 80) + '). Birazdan yeniden denenecek.'); }
      await new Promise(r => setTimeout(r, SURE.ara));
    }
  }
}
