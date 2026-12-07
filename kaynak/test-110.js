module.exports = (win, app) => { const fs=require('fs'),path=require('path'),os=require('os'); win.setSize(1600,1000);
  win.webContents.once('did-finish-load', async () => { const b=ms=>new Promise(r=>setTimeout(r,ms)); const J=s=>win.webContents.executeJavaScript(s); const S={}; const VR="JSON.parse(localStorage.getItem('ensar_isler_v2'))";
    for(let i=0;i<80 && !fs.existsSync('/tmp/faz1');i++) await b(1000); await b(1000);
    S.gorev = await J(VR+`.gorevler.filter(g=>g.sipNo).map(g=>({b:g.baslik,s:g.sonTarih+' '+g.sonSaat,o:g.oncelik,not:g.not}))`);
    // saati geçmiş arama → bildirim
    const d=new Date(Date.now()-60000), saat=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
    global.ensarTest.aramaKur('22909',{konu:'Kargo saati teyit',saat}); await b(800);
    await J(`document.querySelectorAll('.bld .x').forEach(x=>x.click())`);
    win.webContents.send('uyandi'); await b(1200);
    S.bildirim = await J(`[...document.querySelectorAll('#bildirimler .bld')].map(x=>x.innerText.replace(/\\n/g,' | '))`);
    await J(`document.querySelector('.sekme[data-g=siparis]').click()`); await b(400);
    fs.writeFileSync('/tmp/tst/202-siparis-arama.png',(await win.webContents.capturePage()).toPNG());
    // programdan arama penceresi
    await J(`[...document.querySelectorAll('.sp-satir')].find(r=>r.dataset.no==='22909').querySelector('[data-ara]').click()`); await b(400);
    fs.writeFileSync('/tmp/tst/203-arama-perde.png',(await win.webContents.capturePage()).toPNG());
    await J(`document.querySelector('#aramaPerde [data-kapat]').click()`);
    // bitti → siparişe işlensin
    await J(`document.querySelector('.sekme[data-g=liste]').click()`); await b(300);
    await J(`(()=>{ const c=[...document.querySelectorAll('.gorev')].find(x=>x.textContent.includes('#22909')); c.querySelector('[data-act=tik]').click(); })()`); await b(800);
    S.aramaBitti = !!global.ensarTest.sipYukle()['22909'].arama.bitti;
    global.ensarTest.sipKaydetHemen();
    S.yedek = fs.readdirSync(path.join(os.tmpdir(),'ensar-test','Yedekler')).filter(f=>f.startsWith('siparisler-'));
    console.log('SONUC', JSON.stringify(S,null,1)); app.cikiliyor=true; app.exit(0); }); };
