module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    try {
      await bekle(1500);
      const S = global.ensarTest.sipYukle();
      const r = await win.webContents.executeJavaScript(`(async()=>{ document.querySelector('[data-g=siparis]').click(); await new Promise(r=>setTimeout(r,800));
        return [...document.querySelectorAll('.sp-satir')].map(s=>{ const h=s.querySelector('div:nth-child(4)'), a=s.querySelector('.ak'); const ar=[...a.children].map(c=>c.getBoundingClientRect().left); return { no:s.dataset.no, hap:h.innerText.replace(/\\n/g,' | '), cakisma: h.getBoundingClientRect().right > Math.min(...ar)+1 }; }); })()`);
      fs.writeFileSync('/tmp/tst/380.png', (await win.webContents.capturePage()).toPNG());
      console.log('SONUC', JSON.stringify({ s22877: { durum: S['22877'].durum, url: S['22877'].url, ref: S['22877'].ref || null, faturaSor: !!S['22877'].faturaSor }, yabanciSilindi: !S['9001'], r }));
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0);
  });
};
