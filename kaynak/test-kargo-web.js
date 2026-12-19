module.exports = (win, app) => {
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    try { const T = global.ensarTest, S = T.sipYukle(), n = Date.now(), gun = new Date(n).toLocaleDateString('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric'});
      S['30001'] = { no:'30001', ilk:n, son:n, cikti:[{z:n-3600e3,b:'kargo'}], durumlar:[], musteri:'Ahmet Yılmaz', alici:'Ahmet Yılmaz', durum:'Hazırlanıyor', tarih:'' };
      S['30002'] = { no:'30002', ilk:n, son:n, cikti:[], durumlar:[], musteri:'Kübra Altan', alici:'Kübra Altan', durum:'Hazırlanıyor', tarih:'' };
      T.sipKaydetHemen();
      const r = await T.kargoIsle({ firma:'aras', bas:gun, bit:gun, gonderiler:[{takip:'6090000001',alici:'AHMET YILMAZ',sehir:'',tarih:gun},{takip:'6090000002',alici:'MURAT ALTAN',sehir:'',tarih:gun},{takip:'6090000003',alici:'ENBİR KAYNAK',sehir:'BURSA',tarih:gun}] });
      const v = T.kargoOzet ? T.kargoOzet() : ((r && r.veri) || r); console.log('SONUC', JSON.stringify(r).slice(0,200), JSON.stringify(v.okuma), v.gonderi, JSON.stringify((v.gonderiler||[]).map(g=>[g.takip,g.no,g.web])));
    } catch(e){ console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0); });
};
