module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    try {
      await bekle(1500); win.setSize(1500, 1100);
      const js = c => win.webContents.executeJavaScript(c);
      await js(`document.querySelector('[data-g=destek]').click()`); await bekle(500);
      await js(`(()=>{ const v=(i,x)=>{ const e=document.getElementById(i); e.value=x; e.dispatchEvent(new Event('input',{bubbles:true})); }; v('dMusteri','Çoklu Test'); v('dAciklama','deneme'); v('dIlgi','Ahmet, Mehmet'); document.getElementById('dEkle').click(); })()`); await bekle(500);
      const r0 = await js(`[...document.querySelectorAll('.ds-satir')].filter(x=>x.innerText.includes('Çoklu Test')).map(x=>x.querySelector('.ds-ilgi').innerText)`);
      await js(`document.querySelector('.ds-satir [data-da="duzen"]').click()`); await bekle(400);
      const r1 = await js(`[...document.querySelectorAll('.ilgi-cip')].map(x=>x.innerText)`);
      win.webContents.focus(); await js(`document.getElementById('dsIlgi').focus()`);
      for (const ch of 'İbrahim Nizam') win.webContents.sendInputEvent({ type: 'char', keyCode: ch });
      win.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'Enter' }); win.webContents.sendInputEvent({ type: 'keyUp', keyCode: 'Enter' }); await bekle(300);
      const acik = await js(`document.getElementById('destekPerde').classList.contains('acik') || getComputedStyle(document.getElementById('destekPerde')).display!=='none'`);
      const r2 = await js(`[...document.querySelectorAll('.ilgi-cip')].map(x=>x.innerText)`);
      await js(`document.querySelector('.ilgi-cip [data-ix="0"]').click()`); await bekle(100);
      fs.writeFileSync('/tmp/ilgi2.png', (await win.webContents.capturePage()).toPNG());
      await js(`document.getElementById('dsKaydet').click()`); await bekle(400);
      const r3 = await js(`document.querySelector('.ds-satir .ds-ilgi').innerText`);
      console.log('SONUC ' + JSON.stringify({ r0, r1, acik, r2, r3 }));
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0);
  });
};
