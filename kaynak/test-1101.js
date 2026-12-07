module.exports = (win, app) => { const fs=require('fs'),path=require('path'),os=require('os'); win.setSize(1600,1000);
  const K=path.join(os.tmpdir(),'ensar-test'); fs.mkdirSync(K,{recursive:true}); const dun=Date.now()-86400000;
  fs.writeFileSync(path.join(K,'siparisler.json'), JSON.stringify({'22905':{no:'22905',musteri:'Adem Cengiz',urun:'Knipex Cobra',ilk:dun-3600e3,cikti:[{z:dun-3600e3,b:'Kargo Bilgisini Yazdır'}],durumlar:[],durum:'Hazırlanıyor',fatura:{z:dun,d:'Hazırlanıyor',oto:true},son:dun},
    '22904':{no:'22904',musteri:'Adil Demircioğlu',ilk:dun,cikti:[{z:dun,b:'Kargo Bilgisini Yazdır'}],durumlar:[],durum:'Kargoya Verildi',fatura:{z:dun,d:'Hazırlanıyor',oto:true},son:dun}}));
  win.webContents.once('did-finish-load', async () => { const b=ms=>new Promise(r=>setTimeout(r,ms)); const J=s=>win.webContents.executeJavaScript(s); const S={};
    await b(2500); S.bildirimler = await J(`[...document.querySelectorAll('#bildirimler .bld')].map(x=>x.innerText.replace(/\\n+/g,' | ').slice(0,260))`);
    await J(`document.querySelectorAll('.bld .x').forEach(x=>x.click()); document.querySelector('.sekme[data-g=siparis]').click()`); await b(400);
    fs.writeFileSync('/tmp/tst/206-kargo-siparis.png',(await win.webContents.capturePage()).toPNG());
    S.satir = await J(`[...document.querySelectorAll('.sp-satir')].map(r=>r.innerText.replace(/\\s+/g,' ').slice(0,90))`);
    for(let i=0;i<60 && !fs.existsSync('/tmp/faz1');i++) await b(1000);
    console.log('SONUC', JSON.stringify(S,null,1)); app.cikiliyor=true; app.exit(0); }); };
