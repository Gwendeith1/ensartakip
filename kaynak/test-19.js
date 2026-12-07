module.exports = (win, app) => { win.setSize(1600,1000); win.webContents.once('did-finish-load', async () => { const b=ms=>new Promise(r=>setTimeout(r,ms)); const J=s=>win.webContents.executeJavaScript(s);
  require('fs').writeFileSync('/tmp/faz2','1'); let s;
  for(let i=0;i<70;i++){ await b(1000); s=global.ensarTest.sipYukle()['22909']; if(s && s.cikti && s.cikti.length){ await b(5000); break; } }
  const S = { port: await J('window.ensar.uzantiDurum()'), kayit: s && {musteri:s.musteri, telefon:s.telefon, cikti:s.cikti.length, url:s.url}, hepsi: Object.values(global.ensarTest.sipYukle()).map(x=>x.no+':'+x.durum+':'+(x.cikti||[]).length) };
  await J(`document.querySelectorAll('.bld .x').forEach(x=>x.click()); document.querySelector('.sekme[data-g=siparis]').click()`); await b(500);
  require('fs').writeFileSync('/tmp/tst/196-siparis-yeni.png',(await win.webContents.capturePage()).toPNG());
  await J(`(()=>{ const i=document.getElementById('spAra'); i.value='0507 966'; i.dispatchEvent(new Event('input')); })()`); await b(300);
  S.telAra = await J(`[...document.querySelectorAll('.sp-satir .no')].map(x=>x.innerText.split('\\n')[0])`);
  console.log('SONUC', JSON.stringify(S,null,1)); app.cikiliyor=true; app.exit(0); }); };
