module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    try {
      await bekle(1500); win.setSize(1600, 1000);
      const js = c => win.webContents.executeJavaScript(c);
      await js(`document.querySelector('[data-g=destek]').click()`); await bekle(600);
      await js(`(()=>{ const v=(i,x)=>{ const e=document.getElementById(i); e.value=x; e.dispatchEvent(new Event('input',{bubbles:true})); }; v('dMusteri','Alican Kara'); v('dAciklama','Sürekli darbe yapıyor'); v('dIlgi','İbrahim Nizam'); document.getElementById('dEkle').click(); })()`); await bekle(600);
      const r1 = await js(`[...document.querySelectorAll('.ds-ilgi')].map(x=>x.innerText)`);
      await js(`document.querySelector('.ds-satir [data-da="duzen"]').click()`); await bekle(600);
      const r2 = await js(`[document.getElementById('dsIlgi').value, document.getElementById('dsIlgiListe').innerHTML]`);
      await js(`document.getElementById('dsIlgi').value='Oğuz'`); await js(`document.getElementById('dsKaydet') && document.getElementById('dsKaydet').click()`); await bekle(500);
      const r3 = await js(`[...document.querySelectorAll('.ds-ilgi')].map(x=>x.innerText)`);
      fs.writeFileSync('/tmp/ilgi.png', (await win.webContents.capturePage()).toPNG());
      console.log('SONUC ' + JSON.stringify({ r1, r2, r3 }));
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0);
  });
};
