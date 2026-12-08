module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    try {
      await bekle(1500);
      const S = global.ensarTest.sipYukle(); const b = {}; for (const n in S) if (S[n].benzer) b[n] = S[n].benzer;
      const r = await win.webContents.executeJavaScript(`(async()=>{ document.querySelector('[data-g=siparis]').click(); await new Promise(r=>setTimeout(r,800));
        const chip = (document.querySelector('[data-fl=benzer]')||{}).innerText; document.querySelector('[data-fl=benzer]').click(); await new Promise(r=>setTimeout(r,300));
        const i = document.getElementById('spAra'); i.value='3009'; i.dispatchEvent(new Event('input',{bubbles:true})); await new Promise(r=>setTimeout(r,500));
        return { chip, aramaSonuc: [...document.querySelectorAll('.sp-satir')].map(s=>s.dataset.no) }; })()`);
      console.log('SONUC', JSON.stringify({ benzer: b, r }));
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0);
  });
};
