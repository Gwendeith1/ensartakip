module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  const hatalar = []; win.webContents.on('console-message', (e, l, m) => { if (l >= 2) hatalar.push(m); });
  win.webContents.once('did-finish-load', async () => {
    try {
      await bekle(64000); // bildirim döngüsü dakikada bir
      const r = await win.webContents.executeJavaScript(`(async()=>{ document.querySelector('[data-g=siparis]').click(); await new Promise(r=>setTimeout(r,800));
        const hap = no => { const s = document.querySelector('.sp-satir[data-no="'+no+'"]'); return s ? s.querySelector('div:nth-child(4)').innerText.replace(/\\n/g,' | ') : 'YOK'; };
        const chip = (document.querySelector('[data-fl=ciktisiz]')||{}).innerText;
        return { bld: [...document.querySelectorAll('#bildirimler .bld')].map(e=>e.innerText.slice(0,80)), h50: hap('22950'), h51: hap('22951'), h09: hap('22909'), chip }; })()`);
      fs.writeFileSync('/tmp/tst/360.png', (await win.webContents.capturePage()).toPNG());
      console.log('SONUC', JSON.stringify(r), JSON.stringify(hatalar));
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0);
  });
};
