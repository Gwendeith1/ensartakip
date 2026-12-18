// panel: yılsız liste tarihi, şirket ünvanı kısaltması, tahsilat satırları
module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    const R = {};
    try {
      const T = global.ensarTest, L = require('./app/logo-izle.js');
      T.sipIsle({ no: '23274', musteri: 'yiğitcan er', faturaAd: 'HYDRA ELEKTROMEKANİK SAN VE TİC LTD ŞTİ', ref: 'ORDER-26352GhvHAkqyow1398', tarih: '18 Ara 09:12', tutar: '1.458,00 TL', kargoUcret: '155,00', kdvTutar: '217,17', kargoSecili: 'Aras Kargo', durum: 'Onaylandı', url: 'https://ensarmakina.myideasoft.com/panel/orders/edit/23274' });
      T.LP.fis = L.fisCoz('FATURA-ES2065-HYDRA ELEKTROMEKANİK SANAYİ VE TİCARET LİMİTED ŞİRKETİ'); T.LP.fisZ = Date.now();
      T.lpEkran('1|0|100|60|1600|1000'); await bekle(1500);
      const d = T.lpDurum(); R.durum = d.durum; R.tarih = d.s.tarihGun;
      fs.writeFileSync('/tmp/lpD.png', (await T.LP.pencere.webContents.capturePage()).toPNG());
    } catch (e) { R.hata = e.stack; }
    console.log('SONUC ' + JSON.stringify(R)); app.cikiliyor = true; app.exit(0);
  });
};
