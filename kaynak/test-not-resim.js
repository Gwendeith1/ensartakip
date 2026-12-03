module.exports = (win, app) => {
  const fs = require('fs');
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const hatalar = [];
  const dinle = w => w.webContents.on('console-message', (e, l, m) => { if (l >= 2 && !m.includes('Security Warning')) hatalar.push(m); });
  dinle(win);
  win.webContents.once('did-finish-load', async () => {
    try {
      await bekle(1500);
      await win.webContents.executeJavaScript(`document.querySelectorAll('.bld .x').forEach(x=>x.click())`);
      win.hide();
      global.ensarTest.notGoster(); await bekle(1800);
      const np = global.ensarTest.notPen(); dinle(np);
      // ekran görüntüsü yapıştır
      await np.webContents.executeJavaScript(`(async()=>{
        const c=document.createElement('canvas'); c.width=640; c.height=360; const x=c.getContext('2d');
        x.fillStyle='#FFC20E'; x.fillRect(0,0,640,360); x.fillStyle='#1E1E1E'; x.font='bold 48px sans-serif'; x.fillText('EKRAN GÖRÜNTÜSÜ',60,190);
        const b=await new Promise(r=>c.toBlob(r,'image/png')); const f=new File([b],'image.png',{type:'image/png'});
        const dt=new DataTransfer(); dt.items.add(f);
        document.getElementById('yeni').dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true}));
      })()`);
      await bekle(400);
      const ekSayi = await np.webContents.executeJavaScript(`document.querySelectorAll('#ekler .ek').length`);
      fs.writeFileSync('/tmp/tst/130-not-resim-onizleme.png', (await np.webContents.capturePage()).toPNG());
      await np.webContents.executeJavaScript(`document.getElementById('yeni').value='Müşterinin dekontu'; document.getElementById('kaydet').click();`);
      await bekle(1200);
      // yalnız resim
      await np.webContents.executeJavaScript(`(async()=>{
        const c=document.createElement('canvas'); c.width=300; c.height=500; const x=c.getContext('2d'); x.fillStyle='#2F6FD6'; x.fillRect(0,0,300,500);
        const b=await new Promise(r=>c.toBlob(r,'image/png')); const dt=new DataTransfer(); dt.items.add(new File([b],'a.png',{type:'image/png'}));
        document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true}));
        await new Promise(r=>setTimeout(r,200)); document.getElementById('kaydet').click();
      })()`);
      await bekle(1500);
      const ana = await win.webContents.executeJavaScript(`JSON.parse(localStorage.getItem('ensar_isler_v2')).notlar.map(n=>({metin:n.metin,g:n.gorseller}))`);
      const dosyalar = fs.readdirSync(require('path').join(require('os').tmpdir(),'ensar-test','Gorseller'));
      np.hide(); global.ensarTest.notGoster(); await bekle(1200);
      const listeResim = await np.webContents.executeJavaScript(`[...document.querySelectorAll('.resimler img')].map(i=>!!i.src && i.naturalWidth>0)`);
      fs.writeFileSync('/tmp/tst/131-not-resim-liste.png', (await np.webContents.capturePage()).toPNG());
      // ana programda görünüyor mu
      win.show(); await win.webContents.executeJavaScript(`document.querySelector('[data-g=notlar],[data-sekme=notlar],#tabs [data-v=notlar]')?.click()`); await bekle(300);
      await win.webContents.executeJavaScript(`typeof gorunumDegis==='function' && gorunumDegis('notlar')`).catch(()=>{});
      await bekle(1200);
      const anaResim = await win.webContents.executeJavaScript(`[...document.querySelectorAll('#notListe img[data-gid]')].map(i=>i.naturalWidth)`);
      fs.writeFileSync('/tmp/tst/132-ana-notlar.png', (await win.webContents.capturePage()).toPNG());
      // hızlı kopyala yüksekliği
      win.hide(); global.ensarTest.hizliGoster && global.ensarTest.hizliGoster(); await bekle(1500);
      let hz = null;
      const hp = global.ensarTest.hizli();
      if (hp) { hz = await hp.webContents.executeJavaScript(`({liste:document.getElementById('liste').getBoundingClientRect().height, govde:innerHeight, form:document.getElementById('form').getBoundingClientRect().height})`); fs.writeFileSync('/tmp/tst/133-hizli-kopyala.png', (await hp.webContents.capturePage()).toPNG()); }
      console.log('SONUC ' + JSON.stringify({ ekSayi, ana, dosyalar, listeResim, anaResim, hz, hatalar }));
    } catch (e) { console.log('TEST HATASI', e && e.stack || e); }
    app.cikiliyor = true; app.exit(0);
  });
};
