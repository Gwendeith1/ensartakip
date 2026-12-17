module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    try { await bekle(1500); win.setSize(1600, 1100); await bekle(300); const js = c => win.webContents.executeJavaScript(c);
      win.webContents.on('console-message', (e, l, m) => { if (l >= 2) console.log('KONSOL', m); });
      await js(`document.querySelector('[data-g=destek]').click()`); await bekle(700);
      await js(`(()=>{ const v=(i,x)=>{ const e=document.getElementById(i); e.value=x; e.dispatchEvent(new Event('input',{bubbles:true})); }; v('dMusteri','Mehmet Kaya'); v('dAciklama','Darbe yapmıyor'); v('dUrun','Bosch GBH 2-26'); v('dTel','0532 111 22 33'); document.getElementById('dUrunBekle').click(); document.getElementById('dEkle').click(); })()`); await bekle(500);
      await js(`document.querySelector('[data-df="tumu"]').click()`); await bekle(400);
      fs.writeFileSync('/tmp/dsA.png', (await win.webContents.capturePage()).toPNG());
      const ilk = await js(`document.querySelector('.dsm-kart b').innerText`);
      // kartlar arası tıkla, servisli kaydı bul
      await js(`(()=>{ const k=[...document.querySelectorAll('.dsm-kart')].find(x=>x.innerText.includes('Ahmet')); if(k) k.click(); })()`); await bekle(300);
      fs.writeFileSync('/tmp/dsB.png', (await win.webContents.capturePage()).toPNG());
      await js(`(()=>{ const k=[...document.querySelectorAll('.dsm-kart')].find(x=>x.innerText.includes('Mehmet')); k.click(); })()`); await bekle(300);
      await js(`document.querySelector('#dsmSag [data-da="geldi"]').click()`); await bekle(400);
      const ana = await js(`document.querySelector('#dsmSag .dsm-ana').innerText`);
      await js(`(()=>{ const i=document.getElementById('dsmNot'); i.value='Müşteri yarın uğrayacak'; i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})); })()`); await bekle(300);
      const tl = await js(`document.querySelector('.dsm-tl').innerText.slice(0,200)`);
      const msj = await js(`[...document.querySelectorAll('[data-ms]')].map(b=>b.innerText)`);
      fs.writeFileSync('/tmp/dsC.png', (await win.webContents.capturePage()).toPNG());
      await js(`document.querySelector('[data-gor="pano"]').click()`); await bekle(400);
      fs.writeFileSync('/tmp/dsD.png', (await win.webContents.capturePage()).toPNG());
      await js(`document.querySelector('[data-gor="liste"]').click()`); await bekle(300);
      console.log('SONUC ' + JSON.stringify({ilk, ana, tl, msj}));
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0); });
};
