// Destek kayıtları + Logo açıklaması masaüstü testi
module.exports = (win, app) => { const fs=require('fs'),path=require('path'),os=require('os'); win.setSize(1600,1000);
  const K=path.join(os.tmpdir(),'ensar-test'); fs.rmSync(K,{recursive:true,force:true}); fs.mkdirSync(K,{recursive:true});
  const iso=n=>{ const d=new Date(); d.setDate(d.getDate()+n); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
  const dun=Date.now()-86400000;
  fs.writeFileSync(path.join(K,'siparisler.json'), JSON.stringify({
    '22966':{no:'22966',musteri:'Ayşe Kaya',urun:'Bosch GSR 12V',ilk:dun,cikti:[{z:dun,b:'Kargo Bilgisini Yazdır'}],durumlar:[],durum:'Kargoya Verildi',fatura:{z:dun,d:'Hazırlanıyor',oto:true},son:dun,kargo:{firma:'dhl',takip:'1234567890',emin:true,alici:'AYŞE KAYA',tarih:iso(-1)}},
    '22967':{no:'22967',musteri:'Mehmet Demir',urun:'Makita matkap',ilk:dun,cikti:[{z:dun,b:'Kargo Bilgisini Yazdır'}],durumlar:[],durum:'Hazırlanıyor',fatura:{z:dun,d:'Hazırlanıyor',oto:true},son:dun,firmaGirili:'Aras Kargo'},
    '22968':{no:'22968',musteri:'Ali Can',urun:'Knipex pense',ilk:dun,cikti:[{z:dun,b:'Kargo Bilgisini Yazdır'}],durumlar:[],durum:'Kargoya Verildi',son:dun,firmaGirili:'Aras Kargo',takipGirili:'555'},
    '22969':{no:'22969',musteri:'Zeynep Ak',urun:'Metabo taşlama',ilk:dun,cikti:[],durumlar:[],durum:'Onaylandı',son:dun,kargo:{firma:'aras',takip:'999',emin:false,alici:'Z AK',tarih:iso(-1)}}}));
  const v={surum:2,kz:Date.now()+9e9,gorevler:[],notlar:[],pano:[],resimler:[],havaleler:[],kisayollar:[],ayar:{bildirim:{acik:true,dakika:60,ozet:true,aksam:true,ses:false,kaynak:'tarayici',bekle:true,bekleGun:2,spSaat:2},mesai:{bas:'00:00',bit:'23:59',gunler:[0,1,2,3,4,5,6],uyari:30}},
    destek:[{id:'d1',tur:'ariza',kanal:'trendyol',musteri:'Hasan Yıldız',sipNo:'TY-889',urun:'',aciklama:'Matkap şarj olmuyor',durum:'acik',takip:iso(-2),takipSaat:'',not:'',olusturma:Date.now()-3*86400000,guncelleme:Date.now(),cozum:0,gecmis:[]},
      {id:'d2',tur:'sikayet',kanal:'ensarshop',musteri:'Ayşe Kaya',sipNo:'22966',urun:'',aciklama:'Kutu ezik geldi',durum:'donuldu',takip:iso(0),takipSaat:'',not:'',olusturma:Date.now()-86400000,guncelleme:Date.now(),cozum:0,gecmis:[]},
      {id:'d3',tur:'yorum',kanal:'hepsiburada',musteri:'Veli Ok',sipNo:'',urun:'',aciklama:'2 yıldız verdi',durum:'cozuldu',takip:'',takipSaat:'',not:'',olusturma:Date.now()-5*86400000,guncelleme:Date.now(),cozum:Date.now(),gecmis:[]}]};
  fs.writeFileSync(path.join(K,'ensar-is-takip.json'), JSON.stringify(v));
  const hatalar=[]; win.webContents.on('console-message',(e,l,m)=>{ if(l>=2 && !m.includes('Security Warning')) hatalar.push(m); });
  win.webContents.once('did-finish-load', async () => { const b=ms=>new Promise(r=>setTimeout(r,ms)); const J=s=>win.webContents.executeJavaScript(s); const S={}; const V=`JSON.parse(localStorage.getItem('ensar_isler_v2'))`;
    const foto = async ad => fs.writeFileSync('/tmp/tst/'+ad+'.png',(await win.webContents.capturePage()).toPNG());
    try{
    await b(2500);
    S.bildirimler = await J(`[...document.querySelectorAll('#bildirimler .bld')].map(x=>x.innerText.replace(/\\n+/g,' | ').slice(0,200))`);
    S.sekmeSay = await J(`document.getElementById('destekSay').hidden?'gizli':document.getElementById('destekSay').textContent`);
    await J(`document.querySelectorAll('.bld .x').forEach(x=>x.click()); document.getElementById('logo').click()`); await b(500);
    S.anaSayac = await J(`[...document.querySelectorAll('.ana-say button')].map(x=>x.innerText.replace(/\\n/g,' '))`);
    S.anaDs = await J(`document.querySelectorAll('.ana-ds').length`);
    await foto('d1-ana');
    await J(`document.querySelector('.sekme[data-g=destek]').click()`); await b(400);
    S.liste1 = await J(`[...document.querySelectorAll('.ds-satir')].map(x=>x.innerText.replace(/\\s+/g,' ').slice(0,120))`);
    await foto('d2-destek');
    // form ile ekle: EnsarShop sipariş no → müşteri otomatik
    await J(`(()=>{ const s=document.getElementById('dSipNo'); s.value='22967'; s.dispatchEvent(new Event('input')); })()`); await b(100);
    S.otoMusteri = await J(`document.getElementById('dMusteri').value`);
    S.sipBilgi = await J(`document.getElementById('dSipBilgi').innerText`);
    await J(`(()=>{ const a=document.getElementById('dAciklama'); a.value='Yanlış uç gönderilmiş'; a.dispatchEvent(new Event('input')); document.getElementById('dTur').value='eksik'; document.getElementById('dTur').dispatchEvent(new Event('change')); document.getElementById('dEkle').click(); })()`); await b(300);
    S.eklenen = await J(`(()=>{ const d=${V}.destek[0]; return {m:d.musteri,s:d.sipNo,t:d.tur,k:d.kanal,urun:d.urun,takip:d.takip}; })()`);
    // dönüldü / çözüldü / ertele
    await J(`document.querySelector('.ds-satir[data-id=d1] [data-da=ertele]').click()`); await b(200);
    S.ertele = await J(`${V}.destek.find(x=>x.id==='d1').takip`);
    await J(`document.querySelector('.ds-satir[data-id=d2] [data-da=cozuldu]').click()`); await b(200);
    S.coz = await J(`(()=>{ const d=${V}.destek.find(x=>x.id==='d2'); return d.durum+'|'+!!d.cozum; })()`);
    await J(`document.getElementById('toastGeri').click()`); await b(200);
    S.geriAl = await J(`${V}.destek.find(x=>x.id==='d2').durum`);
    // düzenle penceresi
    await J(`document.querySelector('.ds-satir[data-id=d2] [data-da=duzen]').click()`); await b(300);
    await foto('d3-pencere');
    await J(`document.getElementById('dsNot').value='Yeni kutu kargolandı'; document.querySelector('#dsDurumC [data-v=cozuldu]').click(); document.getElementById('dsKaydet').click()`); await b(300);
    S.duzen = await J(`(()=>{ const d=${V}.destek.find(x=>x.id==='d2'); return [d.durum,d.not,d.gecmis.map(g=>g.m).join(',')]; })()`);
    // arama
    await J(`(()=>{ const a=document.getElementById('ara'); a.value='şarj'; a.dispatchEvent(new Event('input')); })()`); await b(400);
    S.araListe = await J(`document.querySelectorAll('.ds-satir').length`);
    await J(`(()=>{ const a=document.getElementById('ara'); a.value=''; a.dispatchEvent(new Event('input')); document.dispatchEvent(new KeyboardEvent('keydown',{key:'f',ctrlKey:true,bubbles:true})); })()`); await b(200); await J(`(()=>{ const g=document.getElementById('aramaGiris'); g.value='TY-889'; g.dispatchEvent(new Event('input')); })()`); await b(300);
    S.genelArama = await J(`document.getElementById('aramaSonuc').innerText.replace(/\\s+/g,' ').slice(0,160)`);
    await J(`document.getElementById('aramaPerde').classList.remove('acik')`);
    // rapor + gün sonu
    await J(`document.getElementById('raporBtn').click()`); await b(400); S.rapor = await J(`document.getElementById('raporMetin').value.split('🛠')[1]||'YOK'`);
    await J(`document.querySelector('#raporPerde [data-kapat]').click(); document.getElementById('logo').click()`); await b(300); await J(`document.getElementById('anaGunSonu').click()`); await b(500);
    S.gunSonu = await J(`[...document.querySelectorAll('.gs-kart .gs-kb b')].map(x=>x.textContent)`);
    await foto('d6-gunsonu'); await J(`document.getElementById('gsPdf').click()`); await b(4000); const RK=path.join(K,'Raporlar'); S.pdf = fs.existsSync(RK)?fs.readdirSync(RK):'yok';
    await J(`document.querySelector('#gunsonuPerde [data-kapat]').click()`); await b(200);
    // siparişler: logo düğmeleri
    await J(`document.querySelector('.sekme[data-g=siparis]').click()`); await b(500);
    S.logo = await J(`[...document.querySelectorAll('.sp-satir')].map(r=>r.dataset.no+':'+((r.querySelector('[data-logo]')||{}).innerText||'-'))`);
    S.dsSatir = await J(`(document.querySelector('.sp-satir[data-no="22966"] .sp-ds')||{}).innerText||'yok'`);
    await J(`document.querySelector('.sp-satir[data-no="22966"] [data-logo]').click()`); await b(400);
    const {clipboard} = require('electron'); S.kopya1 = clipboard.readText();
    await J(`document.querySelector('.sp-satir[data-no="22967"] [data-logo]').click()`); await b(300);
    S.secici = await J(`(document.querySelector('.secici')||{}).innerText||'yok'`);
    await foto('d4-logo-secici');
    await J(`document.querySelector('.secici [data-lf=aras]').click()`); await b(300); S.kopya2 = clipboard.readText();
    await J(`document.querySelector('.sp-satir[data-no="22967"] [data-dsyeni]').click()`); await b(300);
    S.yeniPencere = await J(`['dsBaslik','dsMusteri','dsSipNo','dsUrun'].map(i=>{ const e=document.getElementById(i); return e.value!==undefined&&e.tagName!=='H2'?e.value:e.textContent; })`);
    await J(`document.querySelector('#destekPerde [data-kapat]').click()`);
    await foto('d5-siparis');
    await b(1500);
    S.dosya = JSON.parse(fs.readFileSync(path.join(K,'ensar-is-takip.json'),'utf8')).destek.length;
    } catch(e){ S.HATA = String(e && e.stack || e); }
    S.hatalar = hatalar;
    console.log('SONUC', JSON.stringify(S,null,1)); app.cikiliyor=true; app.exit(0); }); };
