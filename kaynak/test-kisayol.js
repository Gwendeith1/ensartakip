module.exports = (win, app) => {
  const fs = require('fs'), path = require('path'), { clipboard } = require('electron');
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const hatalar = [];
  win.webContents.on('console-message', (e, l, m) => { if (l >= 2 && !m.includes('Security Warning')) hatalar.push(m); });
  win.webContents.once('did-finish-load', async () => {
    try {
      await bekle(1500);
      await win.webContents.executeJavaScript(`(async()=>{
        document.querySelectorAll('.bld .x').forEach(x=>x.click());
        const ekle = async (g,b,m)=>{ document.querySelector('[data-g=kisayol]').click(); await new Promise(r=>setTimeout(r,200));
          document.querySelector('[data-yeni="'+g+'"]').click(); await new Promise(r=>setTimeout(r,200));
          document.getElementById('kyBaslik').value=b; document.getElementById('kyMetin').value=m; document.getElementById('kyKaydet').click(); await new Promise(r=>setTimeout(r,200)); };
        await ekle('IBAN','İş Bankası','Alıcı: Ensar Makina San. ve Tic. Ltd. Şti.\\nBanka: İş Bankası\\nIBAN: TR33 0006 1005 1978 6457 8413 26');
        await ekle('Adres','Aras Kargo iade adresi','Alıcı: Ensar Makina\\nAdres: Erenler / Sakarya');
        await ekle('Mesaj','Kargoya verildi','Siparişiniz bugün kargoya verildi.');
        return true; })()`);
      await bekle(800);
      const liste = global.ensarTest.liste().map(k => k.baslik);
      global.ensarTest.hizliGoster(); await bekle(2000);
      const hp = global.ensarTest.hizli();
      fs.writeFileSync('/tmp/tst/70-hizli.png', (await hp.webContents.capturePage()).toPNG());
      // ara + Enter ile IBAN (shift) kopyala
      await hp.webContents.executeJavaScript(`(()=>{ const a=document.getElementById('ara'); a.value='iş'; a.dispatchEvent(new Event('input')); document.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',shiftKey:true})); })()`);
      await bekle(900);
      const pano1 = clipboard.readText();
      global.ensarTest.hizliGoster(); await bekle(800);
      await hp.webContents.executeJavaScript(`(()=>{ document.querySelectorAll('.oge')[1].click(); })()`);
      await bekle(900);
      const pano2 = clipboard.readText();
      const sonuc = await win.webContents.executeJavaScript(`(async()=>{
        document.querySelector('[data-g=havale]').click(); await new Promise(r=>setTimeout(r,300));
        const hesap = document.querySelectorAll('#hHesap option').length;
        document.getElementById('hKimden').value='Test Müşteri'; document.getElementById('hTutar').value='2.500'; document.getElementById('hEkle').click();
        await new Promise(r=>setTimeout(r,300));
        return {hesap, havale: document.querySelectorAll('.havale-satir').length};
      })()`);
      await bekle(1200);
      const k = path.join(app.getPath('temp'), 'ensar-test');
      const d = JSON.parse(fs.readFileSync(path.join(k, 'ensar-is-takip.json'), 'utf8'));
      fs.writeFileSync('/tmp/tst/71-havale-electron.png', (await win.webContents.capturePage()).toPNG());
      console.log('SONUC ' + JSON.stringify({ liste, pano1, pano2, sonuc, dosyaKisayol: d.kisayollar.length, dosyaHavale: d.havaleler.length, kullanim: d.kisayollar.map(x => x.kullanim || 0), hatalar }));
    } catch (e) { console.log('TEST HATASI', e && e.stack || e); }
    app.cikiliyor = true; app.exit(0);
  });
};
