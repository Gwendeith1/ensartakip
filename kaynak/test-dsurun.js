module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    try {
      await bekle(1500); win.setSize(1500, 1200);
      const js = c => win.webContents.executeJavaScript(c);
      await js(`document.querySelector('[data-g=destek]').click()`); await bekle(500);
      await js(`(()=>{ const v=(i,x)=>{ const e=document.getElementById(i); e.value=x; e.dispatchEvent(new Event('input',{bubbles:true})); }; v('dMusteri','Test Müşteri'); v('dAciklama','x'); v('dUrun','Opak Düz Tornavida, 1/4 Cırcır Kol, 1/2 Mafsal'); document.getElementById('dEkle').click(); })()`); await bekle(500);
      await js(`document.querySelector('.ds-satir [data-da="duzen"]').click()`); await bekle(500);
      const tagOnce = await js(`[...document.querySelectorAll('#dsUrunCp .ilgi-cip')].map(x=>x.innerText)`);
      await js(`(()=>{ const g=document.getElementById('dsUrun'); g.value='1/2 Uzun Torx Lokma T50'; g.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})); })()`); await bekle(100);
      await js(`document.getElementById('dsAciklama').value=''; document.querySelector('#dsAcHazir [data-h="Hasarlı geldi"]').click(); document.querySelector('#dsAcHazir [data-h="Eksik parça"]').click();`); await bekle(100);
      const ac = await js(`document.getElementById('dsAciklama').value`);
      await js(`document.querySelector('#dsServisC [data-v="gidecek"]').click()`); await bekle(100);
      const gor = await js(`[...document.querySelectorAll('#destekPerde .ds-sv')].filter(x=>x.style.display!=='none').map(x=>x.querySelector('label').innerText)`);
      await js(`document.getElementById('dsSvYer').value='Opak servis'`);
      fs.writeFileSync('/tmp/ds1.png', (await win.webContents.capturePage()).toPNG());
      await js(`document.getElementById('dsKaydet').click()`); await bekle(500);
      const satir = await js(`document.querySelector('.ds-satir').innerText`);
      const btn = await js(`[...document.querySelectorAll('.ds-satir [data-da]')].map(b=>b.dataset.da)`);
      fs.writeFileSync('/tmp/ds2.png', (await win.webContents.capturePage()).toPNG());
      await js(`document.querySelector('.ds-satir [data-da="svgonder"]').click()`); await bekle(400);
      await js(`document.getElementById('dsKaydet').click()`); await bekle(400);
      await js(`document.querySelector('.ds-satir [data-da="duzen"]').click()`); await bekle(400);
      const gecmis = await js(`document.getElementById('dsGecmis').innerText`);
      const kayit = await js(`JSON.stringify((()=>{const d=veri.destek[0];return {urun:d.urun,urunler:d.urunler,aciklama:d.aciklama,servis:d.servis}})())`).catch(e=>'veri erişilemedi');
      console.log('SONUC ' + JSON.stringify({ tagOnce, ac, gor, satir, btn, gecmis, kayit }, null, 1));
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0);
  });
};
