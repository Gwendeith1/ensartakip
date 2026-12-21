// 1.41: ince şerit, Cari Kart kontrolü, Ziraat ödeme tarihi, sekmelerden fiş seçimi
module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    const R = {};
    try {
      const T = global.ensarTest, L = require('./app/logo-izle.js');
      T.sipIsle({ no: '23293', musteri: 'Mehmet Sodsan', faturaAd: 'SODSAN STANDART OTO DÖŞEME SANAYİ VE TİCARET ANONİM ŞİRKETİ', ek: { fatura: { ad: 'SODSAN STANDART OTO DÖŞEME SANAYİ VE TİCARET ANONİM ŞİRKETİ', vergiNo: '7720024126', vergiDairesi: 'Sakarya', adres: 'Örnek Mah. 1', ilce: 'Erenler', il: 'Sakarya' } },
        ref: 'ORDER-26351Oh3EAirscx3614', tarih: '18/12/2026 09:41:05', tutar: '2.150,00 TL', kargoUcret: '155,00', durum: 'Onaylandı', firmaSecili: 'aras', url: 'https://ensarmakina.myideasoft.com/panel/orders/edit/23293' });
      T.lpSonGorulen && T.lpSonGorulen('23293');
      T.lpEkran('1|0|100|60|1600|1000'); await bekle(1200);
      const W = () => T.LP.pencere, js = c => W().webContents.executeJavaScript(c), foto = async n => fs.writeFileSync('/tmp/' + n + '.png', (await W().webContents.capturePage()).toPNG());
      for (let i = 0; i < 30 && !(await js("!!document.getElementById('bar')").catch(() => false)); i++) await bekle(200);
      await js("localStorage.clear()");
      // Cari Kart açık: Logo vergi no doğru
      T.LZ_API.cariBildir({ unvan: 'SODSAN STANDART OTO DÖŞEME SANAYİ VE TİCARET ANONİM ŞİRKETİ', kod: 'ES30795', vergiNo: '7720024126', tck: '', etiketTc: true, etiketVergi: true });
      await bekle(700); await foto('v1'); R.b1 = W().getBounds();
      await js("document.getElementById('mini').click()"); await bekle(800); await foto('v2'); R.b2 = W().getBounds();
      R.bar = await js("document.getElementById('bar').innerText");
      // vergi no yanlış
      T.LZ_API.cariBildir({ unvan: 'SODSAN STANDART OTO DÖŞEME SANAYİ VE TİCARET ANONİM ŞİRKETİ', kod: 'ES30795', vergiNo: '7720024125', tck: '' });
      await bekle(700); await foto('v3'); R.bar3 = await js("document.getElementById('bar').innerText");
      await js("document.querySelector('[data-buyut]').click()"); await bekle(700); await foto('v4');
      await js("document.querySelector('#sek [data-s=cari]').click()"); await bekle(500); await foto('v5');
      // başka müşterinin kartı
      T.LZ_API.cariBildir({ unvan: 'AHMET YILMAZ', kod: 'ES1', vergiNo: '', tck: '12345678950' }); await bekle(600); await foto('v6');
      R.sekme = L.sekmeSec({ aktif: '', sekmeler: ['Cari Liste', 'SIPARIS-ES30795 -SODSAN'] });
    } catch (e) { R.hata = e.stack; }
    console.log('SONUC ' + JSON.stringify(R)); app.cikiliyor = true; app.exit(0);
  });
};
