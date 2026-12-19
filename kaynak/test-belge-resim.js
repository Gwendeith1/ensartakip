module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.on('console-message', (e, l, m) => { if (l >= 2 && !/Security/.test(m)) console.log('KONSOL', m); });
  win.webContents.once('did-finish-load', async () => {
    try { await bekle(1500); win.setSize(1600, 1000); await bekle(300);
      const js = c => win.webContents.executeJavaScript(c);
      const set = (k,v) => js(`(()=>{const t=document.querySelector('[data-bf="${k}"]'); t.value=${JSON.stringify(v)}; t.dispatchEvent(new Event('input',{bubbles:true}));})()`);
      const res = async ad => { const b64 = await js(`ensarBelge.resim().then(b=>b.arrayBuffer()).then(a=>{let s='';const u=new Uint8Array(a);for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)})`); fs.writeFileSync('/tmp/'+ad+'.png', Buffer.from(b64,'base64')); };
      for (const [fr, ad] of [['Aras Kargo','aras'],['DHL eCommerce','dhl']]) {
        await js(`ensarBelge.ac('kargo',{bos:true})`); await bekle(400);
        await set('ad','Hülya GÜNGÖR'); await set('adres','Deniz Sokak, Bizim TÖYKO Sitesi, Gül Adası, No.8'); await set('ilce','Didim'); await set('il','Aydın'); await set('tel','+90 505 896 07 22'); await set('kargoFirma', fr); await set('odemeTipi','Gönderici ödemeli'); await set('parca','1');
        await bekle(400); await js(`window.ensar.pdfKaydet({html:ensarBelge.html(), ad:'et-${ad}.pdf', alt:'x'})`);
        await js(`ensarBelge.gorunum('tel')`); await bekle(500); await res('res-'+ad);
        await js(`ensarBelge.gorunum('a4')`);
      }
      await js(`ensarBelge.ac('odeme',{bos:true})`); await bekle(300); await set('ad','Mete Tamis'); await set('tel','+90 537 000 00 00'); await set('durum','Bekleniyor'); await set('beklenen', '4166.15'); await bekle(300);
      await js(`ensarBelge.gorunum('tel')`); await bekle(600); await res('res-odeme');
      fs.writeFileSync('/tmp/res-ui.png', (await win.webContents.capturePage()).toPNG());
      console.log('SONUC tamam');
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0);
  });
};
