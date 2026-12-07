module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    try {
      await bekle(1500);
      const r = await win.webContents.executeJavaScript(`(async()=>{ document.querySelector('[data-g=siparis]').click(); await new Promise(r=>setTimeout(r,800));
        const s = document.querySelector('.sp-satir[data-no="22880"]'); const h = s && s.querySelector('div:nth-child(4)'), a = s && s.querySelector('.ak');
        const hr = h.getBoundingClientRect(), ar = a.getBoundingClientRect(); return { hap: h.innerText.replace(/\\n/g,' | '), cakisma: hr.right > ar.left + 1, hR: Math.round(hr.right), aL: Math.round(ar.left) }; })()`);
      fs.writeFileSync('/tmp/tst/350.png', (await win.webContents.capturePage()).toPNG());
      console.log('SONUC', JSON.stringify(r));
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0);
  });
};
