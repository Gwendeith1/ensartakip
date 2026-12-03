module.exports = (win, app) => {
  const fs = require('fs'), { clipboard } = require('electron');
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const hatalar = [];
  win.webContents.on('console-message', (e, l, m) => { if (l >= 2 && !m.includes('Security Warning')) hatalar.push(m); });
  win.webContents.once('did-finish-load', async () => {
    try {
      await bekle(1500);
      await win.webContents.executeJavaScript(`(async()=>{
        document.querySelectorAll('.bld .x').forEach(x=>x.click());
        document.querySelector('[data-g=kisayol]').click(); await new Promise(r=>setTimeout(r,200));
        document.querySelector('[data-yeni=Mesaj]').click(); await new Promise(r=>setTimeout(r,200));
        document.getElementById('kyKaydet').click(); await new Promise(r=>setTimeout(r,300));
        // ana pencerede doldur + kopyala
        document.querySelector('.ky-kart [data-ka=kopyala].btn').click(); await new Promise(r=>setTimeout(r,300));
        document.querySelector('[data-dg="müşteri"]').value='Ayşe Hanım'; document.querySelector('[data-dg="takip no"]').value='AR-555';
        document.querySelector('[data-dg="müşteri"]').dispatchEvent(new Event('input'));
        document.getElementById('dgKopyala').click(); await new Promise(r=>setTimeout(r,400)); return {acik:document.getElementById('degiskenPerde').classList.contains('acik'), uyari:document.getElementById('dgUyari').textContent, perdeler:[...document.querySelectorAll('.perde.acik')].map(x=>x.id), toast:document.getElementById('toastMetin').textContent}; })()`).then(r=>console.log('ANA '+JSON.stringify(r)));
      await bekle(600);
      const anaPano = clipboard.readText();
      global.ensarTest.hizliGoster(); await bekle(1800);
      const hp = global.ensarTest.hizli();
      await hp.webContents.executeJavaScript(`(()=>{ document.querySelector('.oge').click(); })()`); await bekle(300);
      await hp.webContents.executeJavaScript(`(()=>{ const g=[...document.querySelectorAll('#form [data-dg]')]; g[0].value='Veli Bey'; g[1].value='AR-777'; g[0].dispatchEvent(new Event('input')); })()`);
      await bekle(200);
      fs.writeFileSync('/tmp/tst/104-hizli-form.png', (await hp.webContents.capturePage()).toPNG());
      await hp.webContents.executeJavaScript(`document.getElementById('kop').click()`); await bekle(900);
      const hizliPano = clipboard.readText();
      hp.hide(); await bekle(300);
      const id = global.ensarTest.liste()[0].id;
      global.ensarTest.hizliGoster(id); await bekle(1200);
      const tepsiForm = await hp.webContents.executeJavaScript(`({form: !document.getElementById('form').hidden, alan: document.querySelectorAll('#form [data-dg]').length, baslik: document.querySelector('#form h3') ? document.querySelector('#form h3').textContent : ''})`);
      const pencereBaslik = win.getTitle();
      console.log('SONUC ' + JSON.stringify({ anaPano, hizliPano, tepsiForm, pencereBaslik, hatalar }));
    } catch (e) { console.log('TEST HATASI', e && e.stack || e); }
    app.cikiliyor = true; app.exit(0);
  });
};
