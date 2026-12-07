module.exports = (win, app) => { win.webContents.once('did-finish-load', async () => { await new Promise(r=>setTimeout(r,2500));
  const s = global.ensarTest.sipYukle(); const d = await win.webContents.executeJavaScript('window.ensar.uzantiDurum()');
  console.log('SONUC', JSON.stringify({kayitlar:Object.keys(s), yedektenAcildi:d.yedektenAcildi, bozukSaklandi: require('fs').readdirSync(require('path').join(require('os').tmpdir(),'ensar-test')).filter(f=>f.includes('bozuk'))})); app.cikiliyor=true; app.exit(0); }); };
