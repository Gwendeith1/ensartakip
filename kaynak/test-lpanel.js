// Logo yanı paneli: sipariş seçimi, ünvan karşılaştırma, açıklama/kargo kopyalama, ekran görüntüleri
module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms)), { clipboard } = require('electron');
  win.webContents.once('did-finish-load', async () => {
    const R = {};
    try {
      const T = global.ensarTest, L = require('./app/logo-izle.js');
      T.sipIsle({ no: '23261', musteri: 'Gizem Alka', alici: 'Gizem Alka', ref: 'ORDER-26351OWaGAwudjn3184', tutar: '2.252,00 TL', kargoUcret: '155,00', kargoSecili: 'DHL eCommerce', durum: 'Onaylandı', url: 'https://ensarmakina.myideasoft.com/panel/orders/edit/23261' });
      T.sipIsle({ no: '23254', musteri: 'Mustafa A', ref: 'NT38262P0004409190', tutar: '4.210,00 TL', kargoUcret: '180,00', durum: 'Onaylandı', url: 'https://ensarmakina.myideasoft.com/panel/orders/edit/23254' });
      // son açılan IdeaSoft siparişi 23254, Logo'da Gizem Alka faturası açık → uyarı
      T.LP.fis = L.fisCoz('FATURA-ES30789-GİZEM ALKA'); T.LP.fisZ = Date.now();
      T.lpEkran('1|0|100|80|1500|900'); await bekle(1500);
      const W = () => T.LP.pencere;
      R.d1 = { durum: T.lpDurum().durum, no: T.lpDurum().s.no, oneri: T.lpDurum().oneri && T.lpDurum().oneri.no, gorunur: W().isVisible(), b: W().getBounds() };
      fs.writeFileSync('/tmp/lp1.png', (await W().webContents.capturePage()).toPNG());
      // öneriye geç
      await W().webContents.executeJavaScript("document.querySelector('[data-sec]').click()"); await bekle(800);
      R.d2 = { durum: T.lpDurum().durum, no: T.lpDurum().s.no };
      fs.writeFileSync('/tmp/lp2.png', (await W().webContents.capturePage()).toPNG());
      await W().webContents.executeJavaScript("[...document.querySelectorAll('[data-kop]')][0].click()"); await bekle(300);
      R.kop1 = clipboard.readText(); R.logoKopya = !!T.sipYukle()['23261'].logoKopya;
      await W().webContents.executeJavaScript("[...document.querySelectorAll('[data-kop]')][1].click()"); await bekle(300);
      R.kop2 = clipboard.readText();
      // Logo arka plana gitti → gizlenir
      T.lpEkran('0|0|100|80|1500|900'); await bekle(300); R.gizli = !W().isVisible();
      // fiş okunamadı + son sipariş
      T.LP.fis = null; T.lpEkran('1|0|100|80|1500|900'); await bekle(800);
      R.d3 = T.lpDurum().durum;
      fs.writeFileSync('/tmp/lp3.png', (await W().webContents.capturePage()).toPNG());
    } catch (e) { R.hata = e.stack; }
    console.log('SONUC ' + JSON.stringify(R)); app.cikiliyor = true; app.exit(0);
  });
};
