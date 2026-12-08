module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    try {
      await bekle(1500);
      const r = await win.webContents.executeJavaScript(`(async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)); document.querySelector('[data-g=siparis]').click(); await w(600);
        const n0 = document.querySelectorAll('.sp-satir').length;
        const i = document.getElementById('spAra'); i.value='99999'; i.dispatchEvent(new Event('input',{bubbles:true})); await w(300);
        const bos = document.querySelector('.bos') && document.querySelector('.bos').innerText; const serit = !!document.getElementById('spAraTemizle2');
        document.getElementById('spAraTemizle').click(); await w(300); const n1 = document.querySelectorAll('.sp-satir').length;
        const j = document.getElementById('spAra'); j.value='3001'; j.dispatchEvent(new Event('input',{bubbles:true})); await w(300);
        document.querySelector('[data-fl=bek]').click(); await w(300); const araSonra = document.getElementById('spAra').value;
        return { n0, bos, serit, n1, araSonra }; })()`);
      fs.writeFileSync('/tmp/tst/400.png', (await win.webContents.capturePage()).toPNG());
      console.log('SONUC', JSON.stringify(r));
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0);
  });
};
