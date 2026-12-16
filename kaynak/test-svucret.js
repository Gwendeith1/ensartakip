module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    try {
      await bekle(1500); win.setSize(1500, 1100);
      const js = c => win.webContents.executeJavaScript(c);
      await js(`document.querySelector('[data-g=destek]').click()`); await bekle(500);
      await js(`(()=>{ const v=(i,x)=>{ const e=document.getElementById(i); e.value=x; e.dispatchEvent(new Event('input',{bubbles:true})); }; v('dMusteri','Feruh Yalçın'); v('dAciklama','Darbe yapmıyor'); v('dUrun','JCB-RH 850 X'); document.getElementById('dEkle').click(); })()`); await bekle(500);
      await js(`document.querySelector('.ds-satir [data-da="duzen"]').click()`); await bekle(500);
      const tik = (k, v) => js(`document.querySelector('#${k} [data-v="${v}"]').click()`);
      await tik('dsServisC', 'serviste'); await bekle(100);
      const gorunur1 = await js(`[...document.querySelectorAll('#destekPerde .ds-sv')].filter(x=>x.style.display!=='none').map(x=>x.querySelector('label').innerText)`);
      await js(`document.getElementById('dsSvYer').value='JCB Yetkili Servis'`);
      await tik('dsSvUC', 'ucretli'); await bekle(100);
      await js(`document.getElementById('dsSvUcret').value='1.250 TL'; document.getElementById('dsSvNeden').value='Garanti dışı, kullanıcı hatası (düşürülmüş)'`);
      await tik('dsSvMC', 'anlatildi'); await bekle(100);
      const gorunur2 = await js(`[...document.querySelectorAll('#destekPerde .ds-sv')].filter(x=>x.style.display!=='none').map(x=>x.querySelector('label').innerText)`);
      fs.writeFileSync('/tmp/sv1.png', (await win.webContents.capturePage()).toPNG());
      await js(`document.getElementById('dsKaydet').click()`); await bekle(500);
      const rozet1 = await js(`[...document.querySelector('.ds-satir .etiketler').querySelectorAll('.etiket')].map(x=>x.innerText)`);
      // müşteri onayladı
      await js(`document.querySelector('.ds-satir [data-da="duzen"]').click()`); await bekle(400);
      await tik('dsSvMC', 'onay'); await js(`document.getElementById('dsKaydet').click()`); await bekle(400);
      const rozet2 = await js(`[...document.querySelector('.ds-satir .etiketler').querySelectorAll('.etiket')].map(x=>x.innerText)`);
      await js(`document.querySelector('.ds-satir [data-da="duzen"]').click()`); await bekle(400);
      const gecmis = await js(`document.getElementById('dsGecmis').innerText`);
      fs.writeFileSync('/tmp/sv2.png', (await win.webContents.capturePage()).toPNG());
      console.log('SONUC ' + JSON.stringify({ gorunur1, gorunur2, rozet1, rozet2, gecmis }, null, 1));
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0);
  });
};
