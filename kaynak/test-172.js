module.exports = (win, app) => {
  const fs = require('fs'), path = require('path'), os = require('os');
  const b = ms => new Promise(r => setTimeout(r, ms)); const hatalar = [];
  win.webContents.on('console-message', (e, l, m) => { if (l >= 2 && !m.includes('Security Warning')) hatalar.push(m); });
  { const iso = n => { const d = new Date(); d.setDate(d.getDate()+n); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
    const v = {surum:2,kz:Date.now()+9e9,gorevler:[{id:'t1',baslik:'Styri ürünleri',not:'',oncelik:'orta',kategori:'',durum:'yapilacak',bekleme:'',beklemeBas:null,sonTarih:'',sonSaat:'',plan:iso(-2),sure:'',marka:'',link:'',tekrar:'',altlar:[],olusturma:Date.now()-5e8,bitis:null,sira:0,gecmis:[]}],notlar:[],pano:[],resimler:[],havaleler:[],kisayollar:[],
      ayar:{mesai:{bas:'08:00',bit:'18:00',gunler:[0,1,2,3,4,5,6],uyari:30}}};
    const k = path.join(os.tmpdir(),'ensar-test'); fs.mkdirSync(k,{recursive:true}); fs.writeFileSync(path.join(k,'ensar-is-takip.json'), JSON.stringify(v)); }
  win.webContents.once('did-finish-load', async () => {
    const J = s => win.webContents.executeJavaScript(s); const S = {};
    try {
      await b(2500);
      S.gun = await J(`new Date().toString().slice(0,24)`);
      S.bildirimler = await J(`[...document.querySelectorAll('#bildirimler .bld')].map(x=>x.querySelector('p').innerText.split('\\n')[0])`);
      S.gunler = await J(`JSON.parse(localStorage.getItem('ensar_isler_v2')).ayar.mesai.gunler`);
      await J(`document.querySelectorAll('#bildirimler .bld').forEach(x=>x.dataset.gun='2026-12-05')`);
      win.webContents.send('uyandi'); await b(800);
      S.eskiSonra = await J(`document.querySelectorAll('#bildirimler .bld').length`);
      await J(`document.querySelector('.sekme[data-g=liste]').click()`); await b(200);
      await J(`document.getElementById('logo').click()`); await b(300);
      S.logo = await J(`document.querySelector('.sekme.aktif, .sekme.sec, .sekme.secili')?.dataset.g || [...document.querySelectorAll('.sekme')].find(x=>getComputedStyle(x).backgroundColor!=='rgba(0, 0, 0, 0)')?.dataset.g`);
      S.anaVar = await J(`!!document.querySelector('.ana-bas')`);
    } catch (e) { S.HATA = e.message; }
    S.hatalar = hatalar; console.log('SONUC ' + JSON.stringify(S)); app.cikiliyor = true; app.exit(0);
  });
};
