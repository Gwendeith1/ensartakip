module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    try {
      const T = global.ensarTest, S = T.sipYukle(), n = Date.now(), gun = 86400000;
      const iso = t => new Date(t).toISOString().slice(0, 10);
      const ekle = (no, o) => { S[no] = Object.assign({ no, ilk: n, cikti: [], durumlar: [], musteri: 'Müşteri ' + no, urun: 'Ürün ' + no, tutar: '845,00 TL', telefon: '+90 537 000 00 00', durum: 'Onaylandı', host: 'ensarmakina.myideasoft.com' }, o); };
      // dün gelmiş, bugün çıktı + fatura (Logo) + kargo
      ekle('23180', { tarih: new Date(n - gun).toLocaleDateString('tr-TR') + ' 21:10', ilk: n - gun, cikti: [{ z: n - 3600e3, b: 'x' }], fatura: { z: n - 3500e3, d: 'logo' }, durum: 'Kargoya Verildi', kargo: { takip: '111', firma: 'dhl', tarih: iso(n), emin: true } });
      ekle('23181', { ilk: n - gun, cikti: [{ z: n - 3000e3, b: 'x' }], fatura: { z: n - 2900e3, d: 'logo' }, durum: 'Hazırlanıyor' });
      for (let i = 0; i < 6; i++) ekle(String(23190 + i), {});
      ekle('23196', { cikti: [{ z: n - 600e3, b: 'x' }], durum: 'Hazırlanıyor' });
      ekle('23170', { ilk: n - 3 * gun, cikti: [{ z: n - 3 * gun }], fatura: { z: n - 3 * gun }, durum: 'Teslim Edildi', kargo: { takip: '222', firma: 'aras', tarih: iso(n - 2 * gun), teslim: { tarih: iso(n) } } });
      T.sipKaydetHemen();
      await bekle(1500);
      await win.webContents.executeJavaScript(`document.querySelector('[data-g=siparis]').click()`); await bekle(1500);
      win.setSize(1600, 1000); await bekle(500);
      fs.writeFileSync('/tmp/spui1.png', (await win.webContents.capturePage()).toPNG());
      const r1 = await win.webContents.executeJavaScript(`[...document.querySelectorAll('.spa')].map(b=>b.innerText.replace(/\\n+/g,' | '))`);
      await win.webContents.executeJavaScript(`document.querySelector('[data-fl="g-cikti"]').click()`); await bekle(600);
      const r2 = await win.webContents.executeJavaScript(`[...document.querySelectorAll('.sp-satir')].map(x=>x.dataset.no)`);
      fs.writeFileSync('/tmp/spui2.png', (await win.webContents.capturePage()).toPNG());
      await win.webContents.executeJavaScript(`document.querySelector('[data-gun="-1"]').click()`); await bekle(600);
      const r3 = await win.webContents.executeJavaScript(`[document.querySelector('.spb-tarih').innerText, [...document.querySelectorAll('.spa')].map(b=>b.querySelector('b').innerText).join(',')]`);
      await win.webContents.executeJavaScript(`document.querySelector('#spAracBtn').click()`); await bekle(300);
      fs.writeFileSync('/tmp/spui3.png', (await win.webContents.capturePage()).toPNG());
      console.log('SONUC ' + JSON.stringify({ r1, r2, r3 }));
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0);
  });
};
