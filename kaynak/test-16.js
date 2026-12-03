module.exports = (win, app) => {
  const fs = require('fs');
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const hatalar = [];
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
    const J = s => win.webContents.executeJavaScript(s);
    const VR = "JSON.parse(localStorage.getItem('ensar_isler_v2'))";
    const sonuc = {};
    try {
      await bekle(1800);
      await J(`document.querySelectorAll('.bld .x').forEach(x=>x.click())`);
      // 1) akıllı ekleme
      const ornek = ["yarın 14:00 Aras'ı ara", "cuma faturalar acil", "15 aralığa kadar teklif gönder", "Metabo siparişi haftaya salı", "saat 9.30 toplantı", "Kadir Abi'ye fiyat listesi önemli", "Sıradan bir iş", "3 gün sonra depo sayımı", "Pazartesi günü bankaya git", "20.12 Knipex kampanyası"];
      sonuc.algi = [];
      for (const o of ornek) { sonuc.algi.push(o + '  =>  ' + await J(`(()=>{ const i=document.getElementById('hizliGiris'); i.value=${JSON.stringify(o)}; i.dispatchEvent(new Event('input')); const a=document.getElementById('algi'); return a.hidden?'(yok)':a.innerText.replace(/\\n/g,' '); })()`)); }
      await J(`(()=>{ const i=document.getElementById('hizliGiris'); i.value="yarın 14:00 Aras'ı ara"; i.dispatchEvent(new Event('input')); })()`);
      await bekle(200); fs.writeFileSync('/tmp/tst/150-akilli.png', (await win.webContents.capturePage({x:0,y:60,width:1600,height:200})).toPNG());
      await J(`document.getElementById('hizliGiris').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}))`); await bekle(300);
      // yok say testi
      await J(`(()=>{ const i=document.getElementById('hizliGiris'); i.value="Acil durum çantası kontrol"; i.dispatchEvent(new Event('input')); document.querySelector('#algi [data-yok]').click(); i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'})); })()`); await bekle(300);
      sonuc.eklenen = await J(VR+`.gorevler.slice(-2).map(g=>({b:g.baslik,p:g.plan,s:g.sonTarih,ss:g.sonSaat,o:g.oncelik}))`);
      // 2) sağ tık → yarın
      await J(`document.querySelector('.sekme[data-g=liste]').click()`); await bekle(300);
      await J(`(()=>{ const c=[...document.querySelectorAll('.gorev')].find(x=>x.textContent.includes('Depo sayımı')); const r=c.getBoundingClientRect(); c.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,clientX:r.left+200,clientY:r.top+20})); })()`); await bekle(300);
      fs.writeFileSync('/tmp/tst/151-sagmenu.png', (await win.webContents.capturePage()).toPNG());
      sonuc.menuVar = await J(`!!document.querySelector('.sag-menu')`);
      await J(`document.querySelectorAll('.sag-menu [data-plan]')[1].click()`); await bekle(300);
      sonuc.depoPlan = await J(VR+`.gorevler.find(g=>g.baslik==='Depo sayımı').plan`);
      // 3) ctrl+tık iki kart → toplu "Bugüne"
      await J(`(()=>{ ['Knipex','Metabo'].forEach(k=>{ const c=[...document.querySelectorAll('.gorev')].find(x=>x.textContent.includes(k)); c.querySelector('.icerik').dispatchEvent(new MouseEvent('click',{bubbles:true,ctrlKey:true})); }); })()`); await bekle(300);
      sonuc.toplu = await J(`document.getElementById('toplu').hidden ? 'gizli' : document.getElementById('toplu').innerText.replace(/\\n/g,' ')`);
      fs.writeFileSync('/tmp/tst/152-toplu.png', (await win.webContents.capturePage()).toPNG());
      await J(`document.querySelector('#toplu [data-t=bugun]').click()`); await bekle(300);
      sonuc.topluPlan = await J(VR+`.gorevler.filter(g=>/Knipex|Metabo/.test(g.baslik)).map(g=>g.plan)`);
      sonuc.secimKaldi = await J(`document.querySelectorAll('.gorev.secili').length`);
      await J(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))`); await bekle(200);
      sonuc.secimEsc = await J(`document.querySelectorAll('.gorev.secili').length`);
      // 4) çift tık başlık
      await J(`(()=>{ const c=[...document.querySelectorAll('.gorev')].find(x=>x.textContent.includes('Kargo takip')); c.querySelector('.baslik').dispatchEvent(new MouseEvent('dblclick',{bubbles:true})); })()`); await bekle(200);
      sonuc.duzenModalAcik = await J(`document.getElementById('gorevPerde').classList.contains('acik')`);
      await J(`(()=>{ const b=document.querySelector('.baslik[contenteditable]'); b.textContent='Kargo takip numaraları girilecek (Aras + Yurtiçi)'; b.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})); })()`); await bekle(300);
      sonuc.yeniBaslik = await J(VR+`.gorevler.some(g=>g.baslik==='Kargo takip numaraları girilecek (Aras + Yurtiçi)')`);
      // 5) odak
      await J(`(()=>{ const c=[...document.querySelectorAll('.gorev')].find(x=>x.textContent.includes('Wokin')); c.querySelector('[data-act=odak]').click(); })()`); await bekle(2200);
      sonuc.odakAcik = await J(`document.getElementById('odakPerde').classList.contains('acik')`);
      fs.writeFileSync('/tmp/tst/153-odak.png', (await win.webContents.capturePage()).toPNG());
      await J(`document.getElementById('odakKucuk').click()`); await bekle(1200);
      sonuc.hap = await J(`document.getElementById('odakHap').hidden ? 'gizli' : document.getElementById('odakHap').innerText.replace(/\\n/g,' ')`);
      await J(`document.querySelector('.sekme[data-g=ana]').click()`); await bekle(500);
      fs.writeFileSync('/tmp/tst/154-hap-ana.png', (await win.webContents.capturePage()).toPNG());
      await bekle(30000);
      await J(`document.querySelector('#odakHap button').click()`); await bekle(400);
      sonuc.calisma = await J(VR+`.gorevler.find(g=>g.baslik.includes('Wokin')).calisma?.length||0`);
      sonuc.odakSonra = await J(VR+`.ayar.odak`);
      // 6) gün sonu
      await J(`document.getElementById('anaGunSonu').click()`); await bekle(400);
      sonuc.gsSatir = await J(`document.querySelectorAll('.gs-satir').length`);
      await J(`(()=>{ const s=[...document.querySelectorAll('.gs-satir')].find(x=>x.textContent.includes('faturaları')); s.querySelector('[data-k=hafta]').click(); })()`); await bekle(200);
      await J(`(()=>{ const s=[...document.querySelectorAll('.gs-satir')].find(x=>x.textContent.includes('Knipex')); if(s) s.querySelector('[data-k=bitti]').click(); })()`); await bekle(200);
      fs.writeFileSync('/tmp/tst/155-gunsonu.png', (await win.webContents.capturePage()).toPNG());
      await J(`document.getElementById('gsUygula').click()`); await bekle(500);
      sonuc.gsSonra = await J(VR+`.gorevler.filter(g=>/faturaları|Knipex|Metabo|Kargo/.test(g.baslik)).map(g=>g.baslik.slice(0,14)+'|'+g.durum+'|'+g.plan)`);
      sonuc.gunSonu = await J(VR+`.ayar.gunSonu`);
      // rapor sayaç satırı
      await J(`document.getElementById('raporBtn').click()`); await bekle(500);
      sonuc.rapor = await J(`(document.getElementById('raporMetin')||document.querySelector('#raporPerde textarea')||{value:''}).value.split('\\n').filter(l=>/Sayaç|⏲/.test(l))`);
    } catch (e) { sonuc.HATA = (e && e.message) || String(e); }
    sonuc.hatalar = hatalar;
    console.log('SONUC ' + JSON.stringify(sonuc, null, 1));
    app.cikiliyor = true; app.exit(0);
  });
};
