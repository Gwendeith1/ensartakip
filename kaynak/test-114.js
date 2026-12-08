module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    try {
      const S0 = global.ensarTest.sipYukle(); const goc = { faturaSor: !!S0['1202'].faturaSor, fatura: !!S0['1202'].fatura };
      for (let i = 0; i < 60 && !fs.existsSync('/tmp/faz1'); i++) await bekle(1000);
      await bekle(800);
      const S = global.ensarTest.sipYukle();
      const r = await win.webContents.executeJavaScript(`(async()=>{ document.querySelector('[data-g=siparis]').click(); await new Promise(r=>setTimeout(r,800));
        const hap = no => { const s = document.querySelector('.sp-satir[data-no="'+no+'"]'); return s ? s.querySelector('div:nth-child(4)').innerText.replace(/\\n/g,' | ') + ' || ' + s.querySelector('.ak').innerText.replace(/\\n/g,' ') : 'YOK'; };
        return { h1201: hap('1201'), h1202: hap('1202') }; })()`);
      fs.writeFileSync('/tmp/tst/370.png', (await win.webContents.capturePage()).toPNG());
      console.log('SONUC', JSON.stringify({ goc, s1201: { durum: S['1201'].durum, faturaSor: !!S['1201'].faturaSor, fatura: S['1201'].fatura || null }, r }));
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0);
  });
};
