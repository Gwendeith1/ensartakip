module.exports = (win, app) => {
  const fs = require('fs'); const bekle = ms => new Promise(r => setTimeout(r, ms)); const hatalar = [];
  win.webContents.on('console-message', (e, l, m) => { if (l >= 2 && !m.includes('Security Warning')) hatalar.push(m); });
  win.setSize(1600, 950);
  {
    const path = require('path'), os = require('os');
    const iso=n=>{ const d=new Date(); d.setDate(d.getDate()+n); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
    const b=iso(0); let i=0; const v={surum:2,kz:Date.now()+9e9,gorevler:[],notlar:[],pano:[],resimler:[],havaleler:[],kisayollar:[]};
    const ek=(baslik,o)=>v.gorevler.push(Object.assign({id:'t'+(i++),baslik,not:'',oncelik:'orta',kategori:'',durum:'yapilacak',bekleme:'',beklemeBas:null,sonTarih:'',sonSaat:'',plan:'',sure:'',marka:'',link:'',tekrar:'',altlar:[],olusturma:Date.now(),bitis:null,sira:-i,gecmis:[]},o));
    ek('Kargo takip numaraları girilecek',{oncelik:'yuksek',plan:b});
    ek('2 Aralık faturaları kesilecek',{oncelik:'acil',sonTarih:iso(-1)});
    ek('Hüseyin Abi ile Wokin incelenecek',{durum:'devam'});
    ek('Metabo fiyat listesi',{durum:'bekliyor',bekleme:'Kadir Abi',beklemeBas:Date.now()-2*86400000});
    ek('Knipex siparişi verilecek',{plan:iso(1)});
    ek('Depo sayımı',{sonTarih:iso(3),oncelik:'yuksek'});
    ek('Bitti örnek',{durum:'bitti',bitis:Date.now()});
    v.notlar=[{id:'n1',metin:'Sıradan not',gorseller:[],renk:'sari',sabit:false,olusturma:Date.now(),guncelleme:Date.now()},
      {id:'n2',metin:'Sabit not örneği',gorseller:[],renk:'mavi',sabit:true,olusturma:Date.now(),guncelleme:Date.now()},
      {id:'n3',metin:"Aras kargo her gün 14:00'te geliyor, paketleri 13:30'a hazırla",gorseller:[],renk:'sari',sabit:false,sabah:true,olusturma:Date.now(),guncelleme:Date.now()}];
    v.havaleler=[{id:'h1',kimden:'Yılmaz Hırdavat',tutar:12500,beklenen:b,odemeler:[],olusturma:Date.now()}];
    const k = path.join(os.tmpdir(),'ensar-test'); fs.mkdirSync(k,{recursive:true}); fs.writeFileSync(path.join(k,'ensar-is-takip.json'), JSON.stringify(v));
  }
  win.webContents.once('did-finish-load', async () => {
    const J = s => win.webContents.executeJavaScript(s); const S = {};
    const kolonlar = `[...document.querySelectorAll('.ana-izgara .kolon')].slice(0,2).map(k=>[...k.querySelectorAll('.gorev .baslik')].map(x=>x.textContent))`;
    try {
      await bekle(1800); await J(`document.querySelectorAll('.bld .x').forEach(x=>x.click())`);
      S.once = await J(kolonlar);
      await J(`(()=>{ const c=[...document.querySelectorAll('.ana-izgara .gorev')].find(x=>x.textContent.includes('Kargo takip')); const r=c.getBoundingClientRect(); c.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,clientX:r.left+50,clientY:r.top+10})); })()`); await bekle(200);
      await J(`document.querySelector('.sag-menu [data-durum=devam]').click()`); await bekle(400);
      S.devamSonra = await J(kolonlar);
      S.sayac = await J(`[...document.querySelectorAll('.ana-say button')].map(b=>b.innerText.replace(/\\n/g,' '))`);
      fs.writeFileSync('/tmp/tst/160-ana-duzelt.png', (await win.webContents.capturePage()).toPNG());
      // Bugün'e geri bırak (drop olayı)
      await J(`(()=>{ const id=[...document.querySelectorAll('.ana-izgara .gorev')].find(x=>x.textContent.includes('Kargo takip')).dataset.id; const k=document.querySelector('[data-hedef=bugun]'); const dt=new DataTransfer(); dt.setData('text/plain',id); k.dispatchEvent(new DragEvent('dragover',{bubbles:true,dataTransfer:dt})); k.dispatchEvent(new DragEvent('drop',{bubbles:true,dataTransfer:dt})); })()`); await bekle(400);
      S.geriSonra = await J(kolonlar);
    } catch (e) { S.HATA = e.message; }
    S.hatalar = hatalar; console.log('SONUC ' + JSON.stringify(S, null, 1)); app.cikiliyor = true; app.exit(0);
  });
};
