module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    try {
      const T = global.ensarTest; let S = T.sipYukle(); const z = Date.now();
      S['1701'] = { no: '1701', ilk: z, cikti: [], durumlar: [], musteri: 'Ali Veli', odeme: 'Havale/EFT', durum: 'Onay Bekliyor', havale: { durum: 'bekliyor', z } };
      S['1702'] = { no: '1702', ilk: z, cikti: [], durumlar: [], musteri: 'Ayşe Demir', durum: 'Onaylandı' };
      T.sipKaydetHemen();
      for (let i = 0; i < 90 && !fs.existsSync('/tmp/faz0'); i++) await bekle(500);
      S = T.sipYukle(); T.logoFaturaIsle({ cari: 'ES1', ad: 'Ayşe Demir' }); fs.writeFileSync('/tmp/faz0ok', '1');
      for (let i = 0; i < 90 && !fs.existsSync('/tmp/faz1'); i++) await bekle(1000);
      const S2 = T.sipYukle(); console.log('SONUC ' + JSON.stringify({ d1701: S2['1701'].durum, d1702: S2['1702'].durum, f1702: S2['1702'].fatura }));
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0);
  });
};
