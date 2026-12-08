module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms)); const hh=[]; win.webContents.on('console-message',(e,l,m)=>{ if(l>=3) hh.push(m); });
  win.webContents.once('did-finish-load', async () => {
    try { await bekle(2500);
      const a = await win.webContents.executeJavaScript(`(document.getElementById('mgSaat')||{}).innerText`);
      await bekle(2100);
      const b = await win.webContents.executeJavaScript(`({t:(document.getElementById('mgSaat')||{}).innerText, cubuk:(document.getElementById('mgCubuk')||{style:{}}).style.width, p:document.querySelector('.sel p').innerText})`);
      fs.writeFileSync('/tmp/tst/420.png', (await win.webContents.capturePage()).toPNG());
      console.log('SONUC', JSON.stringify({a, b}), JSON.stringify(hh));
    } catch (e) { console.log('TEST HATA', e.message, JSON.stringify(hh)); }
    app.cikiliyor = true; app.exit(0);
  });
};
