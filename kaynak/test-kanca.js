// Logo kanca: Cari Kart'ta TC doğru alana yazılıp kaydedilince (BİLGİ) vergi no=TC uyarısı kalkar; yanlışta kalkmaz
module.exports = (win, app) => {
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    const R = {};
    try {
      const T = global.ensarTest;
      T.sipIsle({ no: '24001', musteri: 'Ali Veli', vergiNo: '35191383946', vergiTc: 'tc', durum: 'Onaylandı' });
      T.sipIsle({ no: '24002', musteri: 'Ayşe Kaya', vergiNo: '10000000146', vergiTc: 'tc', durum: 'Onaylandı' });
      let cevap = [[41, 'Tck No', '', 100, 300, 60, 18], [42, '', '', 170, 298, 170, 22], [41, 'Vergi No', '', 100, 360, 60, 18], [42, '', '35191383946', 170, 358, 170, 22]];
      T.LZ_API.oku = (k, cb) => { setTimeout(() => cb({ ogeler: cevap, ms: 40 }), 50); return true; };
      // yanlış: Vergi No alanına yapıştırılmış
      T.lzKanca(['Cari Kart', '|| Esbi || Logo Asistan']); await bekle(2200);
      T.lzKanca(['Cari Kart', 'BİLGİ', '|| Esbi || Logo Asistan']); await bekle(300);
      R.yanlis = !!T.sipYukle()['24001'].vergiTcCozuldu;
      T.lzKanca(['Cari Kart', '|| Esbi || Logo Asistan']); await bekle(2200);
      // doğru: Tck No'da, Vergi No boş
      cevap = [[41, 'Tck No', '', 100, 300, 60, 18], [42, '', '35191383946', 170, 298, 170, 22], [41, 'Vergi No', '', 100, 360, 60, 18], [42, '', '', 170, 358, 170, 22]];
      T.lzKanca(['Cari Kart', '|| Esbi || Logo Asistan']); await bekle(300);
      T.lzKanca(['Cari Kart', 'BİLGİ', '|| Esbi || Logo Asistan']); await bekle(300);
      R.dogru = T.sipYukle()['24001'].vergiTcCozuldu;
      R.baskaSiparis = !!T.sipYukle()['24002'].vergiTcCozuldu;
    } catch (e) { R.hata = e.stack; }
    console.log('SONUC ' + JSON.stringify(R)); app.cikiliyor = true; app.exit(0);
  });
};
