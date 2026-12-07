module.exports = (win, app) => {
  const fs = require('fs'), path = require('path'), os = require('os'), http = require('http');
  const b = ms => new Promise(r => setTimeout(r, ms)); const hatalar = [];
  win.webContents.on('console-message', (e, l, m) => { if (l >= 2 && !m.includes('Security Warning')) hatalar.push(m); });
  win.setSize(1600, 1000);
  const K = path.join(os.tmpdir(), 'ensar-test');
  { const iso = n => { const d = new Date(); d.setDate(d.getDate()+n); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
    const T = (id, baslik, o) => Object.assign({id,baslik,not:'',oncelik:'orta',kategori:'',durum:'yapilacak',bekleme:'',beklemeBas:null,sonTarih:'',sonSaat:'',plan:'',sure:'',marka:'',link:'',tekrar:'',altlar:[],olusturma:Date.now()-5e8,bitis:null,sira:0,gecmis:[]}, o);
    const v = {surum:2,kz:Date.now()+9e9,gorevler:[T('t1','Kargo bilgileri girilecek',{plan:iso(0)}), T('t2','Hüseyin Abi Knipex',{durum:'bekliyor',bekleme:'Hüseyin Abi',beklemeBas:Date.now()-5*86400000})],
      notlar:[],pano:[],resimler:[],havaleler:[],kisayollar:[], ayar:{mesai:{bas:'00:00',bit:'23:59',gunler:[0,1,2,3,4,5,6],uyari:1},bildirilen:{},pazarCikti:true,rutinEnsarEk:true}};
    fs.mkdirSync(K,{recursive:true}); fs.writeFileSync(path.join(K,'ensar-is-takip.json'), JSON.stringify(v));
    const dun = Date.now()-86400000;
    fs.writeFileSync(path.join(K,'siparisler.json'), JSON.stringify({
      '22884': {no:'22884',ref:'NT38262P0004373620',urun:'QBRICK System One Organizer L 2.0 Takım Çantası',tutar:'2.200,00 TL',ilk:dun,cikti:[{z:dun,b:'Kargo Bilgisini (Ürün Özellikli) Yazdır'}],durumlar:[{z:dun,d:'Onaylandı'}],durum:'Onaylandı',son:dun},
      '22870': {no:'22870',ref:'NT1111',urun:'Knipex 87 01 250 Cobra',tutar:'1.450,00 TL',ilk:dun,cikti:[{z:dun,b:'Kargo Bilgisini Yazdır'}],durumlar:[],durum:'Onaylandı',son:dun},
      '22871': {no:'22871',ref:'NT1112',urun:'Metabo SB 18 LTX',tutar:'6.900,00 TL',ilk:dun,cikti:[{z:dun+600000,b:'Kargo Bilgisini Yazdır'}],durumlar:[],durum:'Hazırlanıyor',fatura:{z:dun+3600000,d:'Hazırlanıyor',oto:true},son:dun}}));
  }
  const istek = (yol, yontem, govde, origin) => new Promise(r => { const q = http.request({host:'127.0.0.1',port:47321,path:yol,method:yontem,headers:Object.assign({'Content-Type':'application/json'}, origin?{Origin:origin}:{})}, res => { let d=''; res.on('data',c=>d+=c); res.on('end',()=>r({kod:res.statusCode,d})); }); q.on('error',e=>r({kod:0,d:e.message})); if(govde) q.write(JSON.stringify(govde)); q.end(); });
  win.webContents.once('did-finish-load', async () => {
    const J = s => win.webContents.executeJavaScript(s); const S = {};
    try {
      await b(2000);
      S.originsiz = (await istek('/durum','GET')).kod;
      S.siteden = (await istek('/siparis','POST',{no:'1',tur:'cikti'},'https://kotu-site.com')).kod;
      S.uzantidan = (await istek('/durum','GET',null,'chrome-extension://abc')).kod;
      S.uzantiKlasor = fs.existsSync(path.join(K,'Tarayici Uzantisi','manifest.json'));
      S.uzDurum = await J(`window.ensar.uzantiDurum()`);
      S.bildirimler = await J(`[...document.querySelectorAll('#bildirimler .bld')].map(x=>x.querySelector('.ust b').textContent+' || '+[...x.querySelectorAll('.dugmeler button')].map(b=>b.textContent).join('/'))`);
      // Sordum düğmesi
      await J(`(()=>{ const x=[...document.querySelectorAll('#bildirimler .bld')].find(x=>x.textContent.includes('bekliyorsun')); if(x) [...x.querySelectorAll('.dugmeler button')].find(b=>b.textContent==='Sordum').click(); })()`); await b(300);
      S.sordum = await J(`(()=>{ const g=JSON.parse(localStorage.getItem('ensar_isler_v2')).gorevler.find(g=>g.id==='t2'); return Date.now()-g.beklemeBas < 60000; })()`);
      // protokol: bitti + ertele
      global.ensarTest.protokolIsle(['exe','ensarasistan://ertele/t1']); await b(300);
      S.ertele = await J(`!!JSON.parse(localStorage.getItem('ensar_isler_v2')).ayar.ertele?.t1`);
      global.ensarTest.protokolIsle(['exe','ensarasistan://bitti/t1']); await b(400);
      S.bitti = await J(`JSON.parse(localStorage.getItem('ensar_isler_v2')).gorevler.find(g=>g.id==='t1').durum`);
      // hızlı görev penceresi
      global.ensarTest.gorevGoster(); await b(1500);
      const gp = global.ensarTest.gorevPen();
      await gp.webContents.executeJavaScript(`(()=>{ const i=document.getElementById('giris'); i.value="yarın 14:00 Hüseyin Abi'yi ara acil"; i.dispatchEvent(new Event('input')); })()`); await b(200);
      S.gorevAlgi = await gp.webContents.executeJavaScript(`document.getElementById('algi').innerText.replace(/\\n/g,' ')`);
      fs.writeFileSync('/tmp/tst/183-hizli-gorev.png', (await gp.webContents.capturePage()).toPNG());
      await gp.webContents.executeJavaScript(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}))`); await b(1200);
      S.gorevEklendi = await J(`JSON.parse(localStorage.getItem('ensar_isler_v2')).gorevler.slice(-1).map(g=>g.baslik+'|'+g.sonTarih+'|'+g.sonSaat+'|'+g.oncelik)[0]`);
      S.gorevGizli = !gp.isVisible();
      // Chrome uzantısını bekle
      console.log('HAZIR-KROM');
      let s; for (let i = 0; i < 90; i++) { await b(1000); s = global.ensarTest.sipYukle()['22890']; if (s && s.cikti && s.cikti.length) { await b(2500); break; } } s = global.ensarTest.sipYukle()['22884'];
      S.siparis = s ? {ciktiler:s.cikti.map(c=>c.b), cikti:s.cikti.length, durum:s.durum, fatura:!!s.fatura, urun:s.urun, tutar:s.tutar, ref:s.ref, tarih:s.tarih} : null;
      await b(500);
      await J(`document.querySelector('.sekme[data-g=siparis]').click()`); await b(300);
      await J(`document.querySelector('[data-fl=hepsi]').click()`); await b(300);
      fs.writeFileSync('/tmp/tst/184-siparisler.png', (await win.webContents.capturePage()).toPNG());
      S.satirlar = await J(`[...document.querySelectorAll('.sp-satir')].map(r=>r.innerText.replace(/\\s+/g,' ').slice(0,110))`);
      await J(`document.querySelector('.sekme[data-g=ana]').click()`); await b(300);
      S.anaSayac = await J(`[...document.querySelectorAll('.ana-say button')].map(b=>b.innerText.replace(/\\n/g,' '))`);
      S.dosya = fs.existsSync(path.join(K,'siparisler.json')) && Object.keys(JSON.parse(fs.readFileSync(path.join(K,'siparisler.json'),'utf8')));
    } catch (e) { S.HATA = e.message; }
    S.hatalar = hatalar; console.log('SONUC ' + JSON.stringify(S, null, 1)); app.cikiliyor = true; app.exit(0);
  });
};
