module.exports = (win, app) => { win.webContents.once('did-finish-load', async () => { const b=ms=>new Promise(r=>setTimeout(r,ms));
  require('fs').writeFileSync('/tmp/faz2','1'); let s;
  for(let i=0;i<40;i++){ await b(1000); s=global.ensarTest.sipYukle()['22900']; if(s) break; }
  await b(1500); s=global.ensarTest.sipYukle()['22900'];
  console.log('SONUC', JSON.stringify(s && {cikti:s.cikti.map(c=>c.b), ilk:s.ilk})); app.cikiliyor=true; app.exit(0); }); };
