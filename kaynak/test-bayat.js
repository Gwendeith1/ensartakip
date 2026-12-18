// Açık kalmış eski sekmenin bayat durumu, daha yeni bilgiyi (API/başka sekme) ezmemeli; sayfa yenilenince (yeni gözlem) kabul edilmeli
module.exports = (win, app) => {
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    const R = {};
    try {
      const T = global.ensarTest, S = () => T.sipYukle()['22827'];
      const T0 = Date.now();
      T.sipIsle({ no: '22827', durum: 'Hazırlanıyor', gz: T0 });              // eski sekme açıldığında
      await bekle(1200);
      T.sipIsle({ no: '22827', durum: 'Teslim Edildi', tur: 'api' });          // API: doğru durum
      R.api = S().durum;
      for (let i = 0; i < 5; i++) T.sipIsle({ no: '22827', durum: 'Hazırlanıyor', gz: T0 }); // eski sekme yeniden okutuldu (aynı gözlem)
      R.bayatSonra = S().durum; R.gecmis = S().durumlar.map(x => x.d).join(' → ');
      T.sipIsle({ no: '22827', durum: 'Teslim Edildi', tur: 'liste', gz: T0 });  // aynı durum, sorun yok
      await bekle(1200);
      T.sipIsle({ no: '22827', durum: 'Kargoya Verildi', gz: Date.now() });     // sayfa yenilendi, gerçekten değişmiş
      R.yeni = S().durum;
    } catch (e) { R.hata = e.stack; }
    console.log('SONUC ' + JSON.stringify(R)); app.cikiliyor = true; app.exit(0);
  });
};
