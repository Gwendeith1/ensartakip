module.exports = (win, app) => {
  const fs = require('fs');
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const hatalar = [];
  win.webContents.on('console-message', (e, l, m) => { if (l >= 2 && !m.includes('Security Warning')) hatalar.push(m); });
  win.webContents.once('did-finish-load', async () => {
    try {
      await bekle(1500);
      await win.webContents.executeJavaScript(`document.querySelectorAll('.bld .x').forEach(x=>x.click())`);
      win.hide();
      global.ensarTest.notGoster(); await bekle(1800);
      const np = global.ensarTest.notPen();
      await np.webContents.executeJavaScript(`(async()=>{ const t=document.getElementById('yeni'); t.value='Kadir Abi: Metabo fiyatları cuma güncellenecek'; document.getElementById('kaydet').click(); await new Promise(r=>setTimeout(r,400)); t.value='Aras iade kargosu 14:00\\'te alınacak'; document.dispatchEvent(new KeyboardEvent('keydown',{key:'x'})); t.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',ctrlKey:true,bubbles:true})); })()`);
      await bekle(1200);
      const anaNotlar = await win.webContents.executeJavaScript(`JSON.parse(localStorage.getItem('ensar_isler_v2')).notlar.map(n=>n.metin)`);
      const senkron = global.ensarTest.notListe().map(n => n.metin);
      await np.webContents.executeJavaScript(`(async()=>{ const a=document.getElementById('ara'); a.value='metabo'; a.dispatchEvent(new Event('input')); })()`); await bekle(300);
      fs.writeFileSync('/tmp/tst/120-hizli-not.png', (await np.webContents.capturePage()).toPNG());
      const gorunen = await np.webContents.executeJavaScript(`document.querySelectorAll('.not').length`);
      await np.webContents.executeJavaScript(`(async()=>{ document.querySelector('.not [data-a=duzen]').click(); await new Promise(r=>setTimeout(r,150)); const t=document.querySelector('[data-duz]'); t.value='Kadir Abi: Metabo fiyatları PAZARTESİ güncellenecek'; document.querySelector('.not [data-a=kaydet]').click(); await new Promise(r=>setTimeout(r,100)); document.getElementById('ara').value=''; document.getElementById('ara').dispatchEvent(new Event('input')); document.querySelector('.not [data-a=sabit]').click(); })()`);
      await bekle(1200);
      const sonra = await win.webContents.executeJavaScript(`JSON.parse(localStorage.getItem('ensar_isler_v2')).notlar.map(n=>(n.sabit?'📌':'')+n.metin)`);
      np.hide(); global.ensarTest.notGoster(); await bekle(800);
      fs.writeFileSync('/tmp/tst/121-hizli-not-liste.png', (await np.webContents.capturePage()).toPNG());
      console.log('SONUC ' + JSON.stringify({ anaNotlar, senkron, gorunen, sonra, hatalar }));
    } catch (e) { console.log('TEST HATASI', e && e.stack || e); }
    app.cikiliyor = true; app.exit(0);
  });
};
