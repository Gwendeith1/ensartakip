module.exports = (win, app) => {
  const fs = require('fs'), path = require('path');
  const { clipboard, nativeImage } = require('electron');
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const hatalar = [];
  win.webContents.on('console-message', (e, level, msg) => { if (level >= 2) hatalar.push(msg); });
  win.webContents.once('did-finish-load', async () => {
    try {
      await bekle(1800);
      const r1 = await win.webContents.executeJavaScript(`(async()=>{
        document.querySelectorAll('.bld .x').forEach(x=>x.click());
        const g=document.getElementById('hizliGiris'); g.value='Masaüstü testi görevi'; document.getElementById('hizliBtn').click();
        await new Promise(r=>setTimeout(r,1500));
        return {ensar:!!window.ensar, gorev:document.querySelectorAll('.gorev').length, gosterge:document.querySelector('#kayitGosterge span').textContent, bant:document.getElementById('kurulumBant').innerHTML.length, programSekme:!document.getElementById('programSekmeBtn').hidden};
      })()`);
      clipboard.writeText('Pano testi metni 123'); await bekle(2600);
      clipboard.writeImage(nativeImage.createFromPath(path.join(__dirname, 'build', 'icon.png'))); await bekle(2600);
      const r2 = await win.webContents.executeJavaScript(`(async()=>{
        document.querySelector('[data-g=notlar]').click(); await new Promise(r=>setTimeout(r,1000));
        return {pano:document.querySelectorAll('.pano-oge').length, img:[...document.querySelectorAll('.pano-oge img')].map(i=>!!i.src)};
      })()`);
      // soru kutusu (prompt yerine) testi
      const r3 = await win.webContents.executeJavaScript(`(async()=>{
        document.querySelector('[data-g=liste]').click(); await new Promise(r=>setTimeout(r,300));
        document.querySelector('.gorev .icerik').click(); await new Promise(r=>setTimeout(r,300));
        const k=document.getElementById('iKat'); k.value='__yeni'; k.dispatchEvent(new Event('change')); await new Promise(r=>setTimeout(r,200));
        const acik = document.getElementById('soruPerde').classList.contains('acik');
        document.getElementById('soruGiris').value='Test Kategori'; document.getElementById('soruTamam').click(); await new Promise(r=>setTimeout(r,100));
        const sec = k.value; document.getElementById('mKaydet').click();
        return {acik, sec};
      })()`);
      await bekle(1500);
      const k = path.join(app.getPath('temp'), 'ensar-test');
      const dosya = JSON.parse(fs.readFileSync(path.join(k, 'ensar-is-takip.json'), 'utf8'));
      const gorsel = fs.existsSync(path.join(k, 'Gorseller')) ? fs.readdirSync(path.join(k, 'Gorseller')) : [];
      const yedek = fs.existsSync(path.join(k, 'Yedekler')) ? fs.readdirSync(path.join(k, 'Yedekler')) : [];
      await win.webContents.executeJavaScript(`document.querySelector('[data-g=notlar]').click()`); await bekle(600);
      fs.writeFileSync('/tmp/tst/50-electron.png', (await win.webContents.capturePage()).toPNG());
      await win.webContents.executeJavaScript(`document.getElementById('ayarBtn').click(); setTimeout(()=>document.querySelector('[data-t=program]').click(),200)`); await bekle(800);
      fs.writeFileSync('/tmp/tst/51-program.png', (await win.webContents.capturePage()).toPNG());
      const basliklar = await win.webContents.executeJavaScript(`[...document.querySelectorAll('.gorev .baslik')].map(x=>x.textContent)`);
      const dg = dosya.gorevler.map(g=>g.baslik+'|'+g.olusturma);
      console.log('SONUC ' + JSON.stringify({basliklar, dg,  r1, r2, r3, dosyaGorev: dosya.gorevler.length, dosyaPano: dosya.pano.length, gorsel, yedek, hatalar }));
    } catch (e) { console.log('TEST HATASI', e && e.stack || e); }
    app.cikiliyor = true; app.exit(0);
  });
};
