module.exports = (win, app) => {
  const fs = require('fs');
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const hatalar = [];
  const dinle = w => w.webContents.on('console-message', (e, l, m) => { if (l >= 2 && !m.includes('Security Warning')) hatalar.push(m); });
  dinle(win);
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
    try {
      await bekle(1500);
      const ilk = await win.webContents.executeJavaScript(`gorunum`);
      await bekle(800);
      fs.writeFileSync('/tmp/tst/140-ana.png', (await win.webContents.capturePage()).toPNG());
      const kolon = await win.webContents.executeJavaScript(`[...document.querySelectorAll('.ana-izgara .kolon')].map(k=>k.querySelectorAll('.gorev,.ana-not,.ana-hv').length)`);
      // zil düğmesi
      const ozet0 = await win.webContents.executeJavaScript(`[...document.querySelectorAll('.bld')].map(x=>x.innerText).join(' ### ')`);
      await win.webContents.executeJavaScript(`document.querySelector('[data-zil]').click()`); await bekle(300);
      const VR = "JSON.parse(localStorage.getItem('ensar_isler_v2'))";
      const zilSonra = await win.webContents.executeJavaScript(VR+`.notlar.filter(n=>n.sabah).length`);
      // sabah özeti metni
      const ozet1 = await win.webContents.executeJavaScript(`[...document.querySelectorAll('.bld')].map(x=>x.innerText).join(' ### ')`);
      fs.writeFileSync('/tmp/tst/139-sabah.png', (await win.webContents.capturePage()).toPNG());
      await win.webContents.executeJavaScript(`document.querySelectorAll('.bld .x').forEach(x=>x.click())`);
      // durumlar
      await win.webContents.executeJavaScript(`document.querySelector('.sekme[data-g=kanban]').click()`); await bekle(400);
      fs.writeFileSync('/tmp/tst/141-durumlar.png', (await win.webContents.capturePage()).toPNG());
      const bi = await win.webContents.executeJavaScript(`window.ensar.bilgi()`);
      // hızlı not zil
      global.ensarTest.notGoster(); await bekle(1800);
      const np = global.ensarTest.notPen(); dinle(np);
      await np.webContents.executeJavaScript(`document.getElementById('yeni').value='Kasa sayımı her sabah'; document.getElementById('zilSec').click(); document.getElementById('kaydet').click();`);
      await bekle(1000);
      const yeniNot = await win.webContents.executeJavaScript(VR+`.notlar.map(n=>({m:n.metin,s:n.sabah}))[0]`);
      np.hide(); global.ensarTest.notGoster(); await bekle(900);
      await np.webContents.executeJavaScript(`[...document.querySelectorAll('.not')].find(x=>x.textContent.includes('Sıradan')).querySelector('[data-a=zil]').click()`);
      await bekle(700);
      const siradan = await win.webContents.executeJavaScript(VR+`.notlar.find(n=>n.metin==='Sıradan not').sabah`);
      fs.writeFileSync('/tmp/tst/142-hizli-not-zil.png', (await np.webContents.capturePage()).toPNG());
      console.log('SONUC ' + JSON.stringify({ ilk, kolon, zilSonra, ozet0, acilistaGoster: bi.acilistaGoster, yeniNot, siradan, hatalar }));
    } catch (e) { console.log('TEST HATASI', e && e.message, JSON.stringify(hatalar)); }
    app.cikiliyor = true; app.exit(0);
  });
};
