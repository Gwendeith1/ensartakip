module.exports = (win, app) => {
  const fs = require('fs');
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const hatalar = []; const log = [];
  win.webContents.on('console-message', (e, l, m) => { if (l >= 2 && !m.includes('Security Warning')) hatalar.push(m); });
  win.webContents.once('did-finish-load', async () => {
    try {
      for (let i = 0; i < 40 && global.ensarTest.durum().durum !== 'hazir'; i++) { await bekle(500); log.push(global.ensarTest.durum().durum + (global.ensarTest.durum().yuzde != null ? ':' + global.ensarTest.durum().yuzde : '')); }
      await bekle(800);
      const d1 = global.ensarTest.durum();
      const acik = await win.webContents.executeJavaScript(`document.getElementById('guncellemePerde').classList.contains('acik')`);
      fs.writeFileSync('/tmp/tst/80-guncelleme.png', (await win.webContents.capturePage()).toPNG());
      const yuklendi = new Promise(r => win.webContents.once('did-finish-load', r));
      await win.webContents.executeJavaScript(`document.getElementById('gSimdi').click()`);
      await yuklendi; await bekle(1800);
      const sonra = await win.webContents.executeJavaScript(`({surum: document.querySelector('meta[name=ensar-surum]').content, isaret: !!document.getElementById('test121'), yenilik: document.getElementById('guncellemePerde').classList.contains('acik') && !!document.getElementById('gTamam'), url: location.href.slice(-30)})`);
      fs.writeFileSync('/tmp/tst/81-yenilikler.png', (await win.webContents.capturePage()).toPNG());
      // tekrar denetle -> güncel olmalı
      const d2 = await global.ensarTest.guncellemeKontrol(true);
      console.log('SONUC ' + JSON.stringify({ log: log.slice(0, 8), durum1: d1.durum, tur: d1.tur, notSayisi: (d1.notlar || []).length, pencereAcik: acik, sonra, durum2: d2.durum, hatalar }));
    } catch (e) { console.log('TEST HATASI', e && e.stack || e); }
    app.cikiliyor = true; app.exit(0);
  });
};
