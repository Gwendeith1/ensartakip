module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    try { await bekle(1500); win.setSize(1600, 1100); const js = c => win.webContents.executeJavaScript(c);
      win.webContents.on('console-message', (e, l, m) => { if (l >= 2) console.log('KONSOL', m); });
      await js(`document.querySelector('[data-g=destek]').click()`); await bekle(600);
      await js(`document.querySelector('.dsm-sekmeler [data-df="tumu"]').click()`); await bekle(300);
      await js(`[...document.querySelectorAll('.dsm-kart')].find(k=>!k.classList.contains('kapali')).click()`); await bekle(300);
      const durum0 = await js(`document.querySelector('#dsmSag .dsm-aysub').innerText`);
      await js(`(document.querySelector('#dsmSag .dsm-eylem [data-da="cozuldu"]')).click()`); await bekle(400);
      const geriVar = await js(`(()=>{ const b=document.querySelector('#dsmSag [data-geri]'); return b && !b.hidden ? b.innerText : 'yok'; })()`);
      const durum1 = await js(`document.querySelector('#dsmSag .dsm-aysub').innerText`);
      await js(`document.querySelector('#dsmSag [data-geri]').click()`); await bekle(400);
      const durum2 = await js(`document.querySelector('#dsmSag .dsm-aysub').innerText`);
      const say1 = await js(`document.querySelectorAll('#dsmSag .dsm-tli').length`);
      await js(`document.querySelector('#dsmSag [data-tld="sil"]').click()`); await bekle(300);
      const say2 = await js(`document.querySelectorAll('#dsmSag .dsm-tli').length`);
      await js(`document.querySelector('#dsmSag [data-tld="duz"]').click()`); await bekle(300);
      await js(`document.getElementById('soruGiris').value='Düzeltilmiş satır'; document.getElementById('soruTamam').click()`); await bekle(300);
      const ilkSatir = await js(`document.querySelector('#dsmSag .dsm-tlm').innerText`);
      fs.writeFileSync('/tmp/dsG.png', (await win.webContents.capturePage()).toPNG());
      await js(`document.querySelector('#dsmSag [data-geri]').click()`); await bekle(300);
      await js(`document.querySelector('#dsmSag [data-geri]').click()`); await bekle(300);
      const say3 = await js(`document.querySelectorAll('#dsmSag .dsm-tli').length`);
      console.log('SONUC ' + JSON.stringify({durum0, geriVar, durum1, durum2, say1, say2, ilkSatir, say3}));
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0); });
};
