// Tüm görünümleri gezer, ekran görüntüsü alır, konsol hatalarını toplar
module.exports = (win, app) => { const fs=require('fs'),path=require('path'),os=require('os'); win.setSize(1500,950);
  const K=path.join(os.tmpdir(),'ensar-test'); fs.rmSync(K,{recursive:true,force:true}); fs.mkdirSync(K,{recursive:true});
  const iso=n=>{ const d=new Date(); d.setDate(d.getDate()+n); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
  const dun=Date.now()-86400000, b=iso(0); let i=0;
  const sip={}; for(let n=0;n<40;n++){ const no=String(22900+n), z=Date.now()-n*5*3600e3; sip[no]={no,musteri:['Ayşe Kaya','Mehmet Demir','Ali Can','Zeynep Ak','Hasan Yıldız'][n%5],urun:'Ürün '+n,tutar:(100+n*13)+',00 TL',ilk:z,cikti:n%3?[{z,b:'Kargo Bilgisini Yazdır'}]:[],durumlar:[],durum:['Onaylandı','Hazırlanıyor','Kargoya Verildi','Teslim Edildi'][n%4],fatura:n%3&&n%4?{z,d:'Hazırlanıyor',oto:true}:null,son:z,kargo:n%4>1?{firma:n%2?'dhl':'aras',takip:'T'+n,emin:true,alici:'X',tarih:iso(-1)}:undefined}; }
  fs.writeFileSync(path.join(K,'siparisler.json'), JSON.stringify(sip));
  const v={surum:2,kz:Date.now()+9e9,gorevler:[],notlar:[],pano:[],resimler:[],havaleler:[],kisayollar:[],destek:[]};
  const ek=(baslik,o)=>v.gorevler.push(Object.assign({id:'t'+(i++),baslik,not:'',oncelik:'orta',kategori:'',durum:'yapilacak',bekleme:'',beklemeBas:null,sonTarih:'',sonSaat:'',plan:'',sure:'',marka:'',link:'',tekrar:'',altlar:[],olusturma:Date.now(),bitis:null,sira:-i,gecmis:[]},o));
  ek('Kargo takip numaraları girilecek',{oncelik:'yuksek',plan:b}); ek('2 Aralık faturaları kesilecek',{oncelik:'acil',sonTarih:iso(-1)});
  ek('Hüseyin Abi ile Wokin incelenecek',{durum:'devam'}); ek('Metabo fiyat listesi',{durum:'bekliyor',bekleme:'Kadir Abi',beklemeBas:Date.now()-2*86400000});
  ek('Knipex siparişi verilecek',{plan:iso(1)}); ek('Depo sayımı',{sonTarih:iso(3),oncelik:'yuksek',altlar:[{t:'Raf A',ok:true},{t:'Raf B',ok:false}]}); ek('Bitti örnek',{durum:'bitti',bitis:Date.now()});
  v.notlar=[{id:'n1',metin:'Sıradan not',gorseller:[],renk:'sari',olusturma:Date.now(),guncelleme:Date.now()},{id:'n2',metin:'Sabit not',gorseller:[],renk:'mavi',sabit:true,olusturma:Date.now(),guncelleme:Date.now()}];
  v.havaleler=[{id:'h1',kimden:'Yılmaz Hırdavat',tutar:12500,beklenen:iso(-1),odemeler:[],olusturma:Date.now(),gecmis:[]},{id:'h2',kimden:'Can Yapı',tutar:3000,beklenen:b,odemeler:[],olusturma:Date.now(),gecmis:[]}];
  v.kisayollar=[{id:'k1',baslik:'Şirket IBAN',grup:'IBAN',metin:'Ensar Makina\nTR33 0006 1005 1978 6457 8413 26',kullanim:3}];
  v.destek=[{id:'d1',tur:'ariza',kanal:'trendyol',musteri:'Hasan Yıldız',sipNo:'TY-889',aciklama:'Matkap şarj olmuyor',durum:'acik',takip:iso(-1),takipSaat:'',not:'',olusturma:dun,cozum:0,gecmis:[]}];
  fs.writeFileSync(path.join(K,'ensar-is-takip.json'), JSON.stringify(v));
  const hatalar=[]; win.webContents.on('console-message',(e,l,m)=>{ if(l>=2 && !m.includes('Security Warning')) hatalar.push(m.slice(0,300)); });
  win.webContents.once('did-finish-load', async () => { const bk=ms=>new Promise(r=>setTimeout(r,ms)); const J=s=>win.webContents.executeJavaScript(s); const S={};
    const foto = async ad => fs.writeFileSync('/tmp/tst/g-'+ad+'.png',(await win.webContents.capturePage()).toPNG());
    try{ await bk(2500); await foto('00-acilis'); await J(`document.querySelectorAll('.bld .x').forEach(x=>x.click())`);
      const zaman={};
      for(const g of ['ana','liste','kanban','plan','arsiv','notlar','havale','destek','siparis','kisayol']){ const t0=Date.now(); await J(`document.querySelector('.sekme[data-g=${g}]').click()`); zaman[g]=Date.now()-t0; await bk(450); await foto(g); }
      S.zaman=zaman;
      const t1=Date.now(); await J(`(()=>{ const t=performance.now(); for(let k=0;k<20;k++) document.querySelector('.sekme[data-g=siparis]').click(); return performance.now()-t; })()`).then(x=>S.siparis20=Math.round(x));
      S.ana20 = Math.round(await J(`(()=>{ const t=performance.now(); for(let k=0;k<20;k++) document.querySelector('.sekme[data-g=ana]').click(); return performance.now()-t; })()`));
      S.liste20 = Math.round(await J(`(()=>{ const t=performance.now(); for(let k=0;k<20;k++) document.querySelector('.sekme[data-g=liste]').click(); return performance.now()-t; })()`));
      for(const [id,ad] of [['raporBtn','rapor'],['ayarBtn','ayar']]){ const e = await J(`!!document.getElementById('${id}')`); if(!e) continue; await J(`document.getElementById('${id}').click()`); await bk(500); await foto(ad); await J(`document.querySelectorAll('.perde.acik [data-kapat]').forEach(x=>x.click())`); await bk(200); }
      S.yanBtn = await J(`[...document.querySelectorAll('.yan-btn')].map(b=>b.id+':'+b.innerText.trim())`);
      for(const id of ['ozetBtn','gunSonuBtn','kyBtn']){ const e = await J(`!!document.getElementById('${id}')`); if(!e) continue; await J(`document.getElementById('${id}').click()`); await bk(600); await foto(id); await J(`document.querySelectorAll('.perde.acik [data-kapat]').forEach(x=>x.click()); document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))`); await bk(200); }
      await J(`document.querySelector('.sekme[data-g=liste]').click()`); await bk(300); await J(`document.querySelector('.gorev .icerik').click()`); await bk(500); await foto('gorev-modal');
    } catch(e){ S.HATA=String(e&&e.stack||e); }
    S.hatalar=hatalar; console.log('SONUC', JSON.stringify(S,null,1)); app.cikiliyor=true; app.exit(0); }); };
