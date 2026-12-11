// İyileştirme testi: arama, rozetler, kısayollar, ekran görüntüsü alır, konsol hatalarını toplar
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
    const tus = (k,o={}) => J(`document.dispatchEvent(new KeyboardEvent('keydown',Object.assign({key:${JSON.stringify(k)},bubbles:true},${JSON.stringify(o)})))`);
    const tik = sel => J(`(()=>{ const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return false; e.click(); return true; })()`);
    const yaz = async (sel,v) => J(`(()=>{ const e=document.querySelector(${JSON.stringify(sel)}); e.focus(); e.value=${JSON.stringify(v)}; e.dispatchEvent(new Event('input',{bubbles:true})); })()`);
    try{ await bk(2500); await J(`document.querySelectorAll('.bld .x').forEach(x=>x.click())`);
      // rozetler
      S.rozet = await J(`['listeSay','havaleSay','destekSay','siparisSay'].map(i=>{ const k=document.getElementById(i); return i+':'+(k.hidden?'-':k.textContent+' '+k.className+' | '+k.title); })`);
      S.ipucu = await J(`document.querySelector('.sekme[data-g=havale]').title`);
      // B1: havalelerde arama yaz, Liste'ye geç
      await tik('.sekme[data-g=havale]'); await bk(300);
      S.statsHavale = await J(`getComputedStyle(document.getElementById('stats')).display`);
      S.hizliHavale = await J(`document.querySelector('.hizli').className+' alt:'+getComputedStyle(document.querySelector('.hizli-alt')).display`);
      await J(`document.getElementById('hizliGiris').focus()`); await bk(100);
      S.hizliOdak = await J(`getComputedStyle(document.querySelector('.hizli-alt')).display`);
      await J(`document.activeElement.blur()`); await J(`document.body.dispatchEvent(new MouseEvent('mousedown',{bubbles:true}))`); await bk(400);
      S.hizliBlur = await J(`getComputedStyle(document.querySelector('.hizli-alt')).display`);
      await foto('i-havale');
      await yaz('#ara','Yılmaz'); await bk(300);
      S.havaleAramaSatir = await J(`document.querySelectorAll('.havale-satir').length`);
      await tik('.sekme[data-g=liste]'); await bk(300);
      S.listeAra = await J(`document.getElementById('ara').value`); S.listeGorev = await J(`document.querySelectorAll('.gorev').length`);
      S.statsListe = await J(`getComputedStyle(document.getElementById('stats')).display`);
      S.hizliListe = await J(`getComputedStyle(document.querySelector('.hizli-alt')).display`);
      await yaz('#ara','Knipex'); await bk(300); S.listeFiltre = await J(`document.querySelectorAll('.gorev').length`);
      await tik('.sekme[data-g=ana]'); await bk(300);
      S.anaKart = await J(`document.querySelectorAll('.gorevler .gorev, .ana-kol .gorev, [data-id].gorev').length`);
      await tik('.sekme[data-g=kanban]'); await bk(200); S.kanbanAra = await J(`document.getElementById('ara').value`);
      // '/' ana sayfada genel aramayı açar
      await tik('.sekme[data-g=ana]'); await bk(200); await J(`document.activeElement.blur()`); await tus('/'); await bk(200);
      S.slashAna = await J(`document.getElementById('aramaPerde').classList.contains('acik')`);
      // Komut: yeni destek
      await yaz('#aramaGiris','yeni destek'); await bk(150);
      S.komutIlk = await J(`document.querySelector('.arama-oge.sec .b').textContent`);
      await J(`document.querySelector('.arama-oge.sec').click()`); await bk(300);
      S.destekModal = await J(`document.getElementById('destekPerde').classList.contains('acik')`);
      await J(`document.querySelectorAll('.perde.acik [data-kapat]').forEach(x=>x.click())`); await bk(200);
      // sipariş arama
      await tus('f',{ctrlKey:true}); await bk(200); await yaz('#aramaGiris','22907'); await bk(150);
      S.spSonuc = await J(`[...document.querySelectorAll('.arama-grup')].map(x=>x.textContent).join(' | ')+' :: '+document.querySelector('.arama-oge.sec .b').textContent`);
      await foto('i-arama');
      await J(`document.querySelector('.arama-oge.sec').click()`); await bk(400);
      S.spGor = await J(`document.body.dataset.gor+' ara='+document.getElementById('spAra').value+' satir='+document.querySelectorAll('.sp-satir,[data-no]').length`);
      await tus('f',{ctrlKey:true}); await bk(150); await yaz('#aramaGiris','Mehmet'); await bk(150);
      S.spMusteri = await J(`[...document.querySelectorAll('.arama-grup')].map(x=>x.textContent).join(' | ')`);
      await tus('Escape'); await bk(100);
      await tus('f',{ctrlKey:true}); await bk(150); await yaz('#aramaGiris','gün sonu'); await bk(150);
      S.gunSonuKomut = await J(`document.querySelector('.arama-oge.sec .b').textContent`); await tus('Escape'); await bk(100);
      await tus('f',{ctrlKey:true}); await bk(150); await yaz('#aramaGiris',''); await bk(100);
      S.bosMetin = await J(`document.getElementById('aramaSonuc').innerText.slice(0,200)`); await tus('Escape'); await bk(100);
      // '/' siparişlerde sipariş aramasına odaklanır
      await J(`document.activeElement.blur()`); await tus('/'); await bk(100); S.slashSip = await J(`document.activeElement.id`);
      // sipariş arama yazarken
      await yaz('#spAra','Ayşe'); await bk(400); S.spAraOdak = await J(`document.activeElement.id+' '+document.getElementById('spAra').value+' satir='+document.querySelectorAll('[data-no]').length`);
      // Ctrl+2 -> Liste
      await J(`document.activeElement.blur()`); await tus('2',{ctrlKey:true, code:'Digit2'}); await bk(200); S.ctrl2 = await J(`document.body.dataset.gor`);
      await tus('8',{ctrlKey:true, code:'Digit8'}); await bk(200); S.ctrl8 = await J(`document.body.dataset.gor`);
      await tik('.sekme[data-g=destek]'); await bk(300); await foto('i-destek');
      await tik('.sekme[data-g=siparis]'); await bk(300); await foto('i-siparis');
      await tik('.sekme[data-g=ana]'); await bk(300); await foto('i-ana');
      const t0=Date.now(); S.siparis20 = Math.round(await J(`(()=>{ const t=performance.now(); for(let k=0;k<20;k++) document.querySelector('.sekme[data-g=siparis]').click(); return performance.now()-t; })()`));
    } catch(e){ S.HATA=String(e&&e.stack||e); }
    S.hatalar=hatalar; console.log('SONUC', JSON.stringify(S,null,1)); app.cikiliyor=true; app.exit(0); }); };
