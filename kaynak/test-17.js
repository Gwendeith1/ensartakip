module.exports = (win, app) => {
  const fs = require('fs'), path = require('path'), os = require('os');
  const bekle = ms => new Promise(r => setTimeout(r, ms)); const hatalar = [];
  win.webContents.on('console-message', (e, l, m) => { if (l >= 2 && !m.includes('Security Warning')) hatalar.push(m); });
  win.setSize(1600, 1000);
  {
    const gun = n => { const d = new Date(); d.setDate(d.getDate()+n); d.setHours(10,0,0,0); return d; };
    const iso = n => { const d = gun(n); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
    const ts = (n,h=10,m=0) => { const d = gun(n); d.setHours(h,m,0,0); return d.getTime(); };
    const dow = (new Date().getDay()+6)%7; // pazartesi=0
    let i = 0; const v = {surum:2,kz:Date.now()+9e9,gorevler:[],notlar:[],pano:[],resimler:[],havaleler:[],kisayollar:[],rutinler:[],rutinGun:{}};
    const ek = (baslik,o) => v.gorevler.push(Object.assign({id:'t'+(i++),baslik,not:'',oncelik:'orta',kategori:'',durum:'yapilacak',bekleme:'',beklemeBas:null,sonTarih:'',sonSaat:'',plan:'',sure:'',marka:'',link:'',tekrar:'',altlar:[],olusturma:ts(-9),bitis:null,sira:-i,gecmis:[],calisma:[]},o));
    const kat = ['Pazaryeri','Ürün açma','Kargo','Muhasebe'];
    for (let d = -dow; d <= 0; d++) for (let k = 0; k < ((d*7+13)%4)+1; k++) ek(`İş ${d}/${k}`,{durum:'bitti',bitis:ts(d,9+k*2),kategori:kat[(k+d+8)%4],olusturma:ts(d,8),calisma:[{bas:ts(d,9+k*2,0),bit:ts(d,9+k*2,25+k*10)}]});
    for (let d = -dow-7; d <= -dow-1; d++) for (let k = 0; k < 2; k++) ek(`Geçen ${d}/${k}`,{durum:'bitti',bitis:ts(d,11),kategori:kat[k],olusturma:ts(d,8),calisma:[{bas:ts(d,13),bit:ts(d,13,40)}]});
    ek('Styri ürünlerin hepsi açılacak',{kategori:'Ürün açma',calisma:[{bas:ts(-1,14),bit:ts(-1,16,30)}],durum:'devam'});
    v.rutinler = ['Amazon','Hepsiburada','Trendyol','Pazarama','N11'].map((a,k)=>({id:'r'+k,ad:a}));
    for (let d = -dow; d < 0; d++) { const o = {}; v.rutinler.forEach((r,k)=>{ if((k+d+10)%4) o[r.id]=ts(d,9,k*5); }); v.rutinGun[iso(d)] = o; }
    v.rutinGun[iso(0)] = {r0:ts(0,9,3), r1:ts(0,9,10)};
    v.havaleler = [{id:'h1',kimden:'Yılmaz Hırdavat',tutar:12500,beklenen:iso(0),odemeler:[{tutar:5000,zaman:ts(-1,15),gonderen:'Yılmaz',teyit:'Kadir'}],olusturma:ts(-5)},
      {id:'h2',kimden:'Demir Yapı',tutar:3400,odemeler:[{tutar:3400,zaman:ts(-dow,11)}],olusturma:ts(-6)}];
    const k = path.join(os.tmpdir(),'ensar-test'); fs.mkdirSync(k,{recursive:true}); fs.writeFileSync(path.join(k,'ensar-is-takip.json'), JSON.stringify(v));
  }
  win.webContents.once('did-finish-load', async () => {
    const J = s => win.webContents.executeJavaScript(s); const S = {};
    try {
      await bekle(1800); await J(`document.querySelectorAll('.bld .x').forEach(x=>x.click())`);
      S.serit = await J(`document.querySelector('.rutin').innerText.replace(/\\n/g,' ')`);
      await J(`document.querySelector('[data-rt=r2]').click()`); await bekle(200);
      S.seritSonra = await J(`document.querySelector('.rutin .rt-hal small').textContent`);
      S.kayit = await J(`Object.keys(JSON.parse(localStorage.getItem('ensar_isler_v2')).rutinGun[Object.keys(JSON.parse(localStorage.getItem('ensar_isler_v2')).rutinGun).sort().pop()])`);
      fs.writeFileSync('/tmp/tst/170-rutin.png', (await win.webContents.capturePage({x:0,y:250,width:1600,height:300})).toPNG());
      // düzenle
      await J(`document.querySelector('[data-rtduz]').click()`); await bekle(300);
      await J(`document.getElementById('rtYeni').value='Kargo çıkışları'; document.getElementById('rtEkle').click();`); await bekle(100);
      fs.writeFileSync('/tmp/tst/171-rutin-duzenle.png', (await win.webContents.capturePage()).toPNG());
      await J(`document.getElementById('rtKaydet').click()`); await bekle(300);
      S.rutinSayi = await J(`document.querySelectorAll('.rutin [data-rt]').length`);
      // akşam bildirimi metni
      // özet
      await J(`document.getElementById('ozetBtn').click()`); await bekle(500);
      S.kutular = await J(`[...document.querySelectorAll('.oz-kutu')].map(x=>x.innerText.replace(/\\n/g,' | '))`);
      // hover
      const r = await J(`(()=>{ const s=document.querySelectorAll('.oz-cubuklar .s')[0]; const b=s.getBoundingClientRect(); return {x:b.left+b.width/2, y:b.bottom-10}; })()`);
      win.webContents.sendInputEvent({type:'mouseMove', x:Math.round(r.x), y:Math.round(r.y)}); await bekle(300);
      S.ipucu = await J(`document.getElementById('ipucu').hidden ? 'gizli' : document.getElementById('ipucu').innerText`);
      fs.writeFileSync('/tmp/tst/172-ozet.png', (await win.webContents.capturePage()).toPNG());
      await J(`document.getElementById('ozGeri').click()`); await bekle(300);
      S.gecen = await J(`[document.getElementById('ozHafta').textContent, ...[...document.querySelectorAll('.oz-kutu b')].map(x=>x.textContent)]`);
      fs.writeFileSync('/tmp/tst/173-ozet-gecen.png', (await win.webContents.capturePage()).toPNG());
    } catch (e) { S.HATA = e.message; }
    S.hatalar = hatalar; console.log('SONUC ' + JSON.stringify(S, null, 1)); app.cikiliyor = true; app.exit(0);
  });
};
