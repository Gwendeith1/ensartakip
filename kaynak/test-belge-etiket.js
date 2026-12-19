module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.on('console-message', (e, l, m) => { if (l >= 2 && !/Security/.test(m)) console.log('KONSOL', m); });
  win.webContents.once('did-finish-load', async () => {
    try { await bekle(1500); win.setSize(1600, 1000); await bekle(300);
      const js = c => win.webContents.executeJavaScript(c);
      const set = (k,v) => js(`(()=>{const t=document.querySelector('[data-bf="${k}"]'); t.value=${JSON.stringify(v)}; t.dispatchEvent(new Event('input',{bubbles:true}));})()`);
      for (const [fr, ad] of [['Aras Kargo','aras'],['DHL eCommerce','dhl']]) {
        await js(`ensarBelge.ac('kargo',{bos:true})`); await bekle(400);
        await set('ad','Hülya GÜNGÖR'); await set('adres','Deniz Sokak, Bizim TÖYKO Sitesi, Gül Adası, No.8'); await set('ilce','Didim'); await set('il','Aydın'); await set('tel','+90 505 896 07 22'); await set('kargoFirma', fr); await set('odemeTipi','Gönderici ödemeli');
        if (ad==='dhl') { await set('parca','1'); await set('desi','2'); await set('icerik','1 × KNIPEX 86 03 180 Pense Anahtar'); }
        await bekle(500);
        await js(`window.ensar.pdfKaydet({html:ensarBelge.html(), ad:'et-${ad}.pdf', alt:'x'})`);
        fs.writeFileSync('/tmp/et-'+ad+'.png', (await win.webContents.capturePage()).toPNG());
      }
      await js(`document.getElementById('belgeFirmaBtn').click()`); await bekle(400);
      fs.writeFileSync('/tmp/et-firma.png', (await win.webContents.capturePage()).toPNG());
      console.log('SONUC tamam');
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0);
  });
};
