module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    try {
      for (let i = 0; i < 90 && !fs.existsSync('/tmp/faz1'); i++) await bekle(1000);
      await bekle(2000);
      const S = global.ensarTest.sipYukle();
      const r = await win.webContents.executeJavaScript(`(async()=>{ document.querySelector('[data-g=siparis]').click(); await new Promise(r=>setTimeout(r,800));
        const chip = (document.querySelector('[data-fl=benzer]')||{}).innerText; const s = document.querySelector('.sp-satir[data-no="2001"]');
        const bz = s ? (s.querySelector('.sp-not')||{}).innerText : 'YOK';
        document.querySelector('[data-fl=kesle]').click(); await new Promise(r=>setTimeout(r,600));
        const bas = [...document.querySelectorAll('.sp-gun h4')].map(h=>h.innerText.replace(/\\n/g,' '));
        const gorev = [...document.querySelectorAll('body *')].length;
        return { chip, bz, bas, bld: [...document.querySelectorAll('#bildirimler .bld')].map(e=>e.innerText.slice(0,90)) }; })()`);
      fs.writeFileSync('/tmp/tst/391.png', (await win.webContents.capturePage()).toPNG());
      console.log('SONUC', JSON.stringify({ benzer2001: S['2001'].benzer, sorun1111: S['1111'].kargo && S['1111'].kargo.sorun, arama1111: S['1111'].arama || null, r }));
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0);
  });
};
