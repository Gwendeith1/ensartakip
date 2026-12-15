module.exports = (win, app) => {
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    try {
      await bekle(1200);
      const T = global.ensarTest, S = T.sipYukle(), z = Date.now();
      S['23183'] = { no: '23183', ilk: z, cikti: [], durumlar: [], musteri: 'Tamer Konya', tutar: '340,00 TL', durum: 'Onaylandı' };
      S['23182'] = { no: '23182', ilk: z, cikti: [], durumlar: [], musteri: 'Serkan Çetin', durum: 'Onay Bekliyor', havale: { durum: 'bekliyor' } };
      S['23184'] = { no: '23184', ilk: z, cikti: [], durumlar: [], musteri: 'Özgür Enes Elibol', durum: 'Onaylandı' };
      T.sipKaydetHemen();
      const ANA = '|| Esbi || Logo Asistan    DB: TIGERDB      Şirket: 225      Dönem: 01     v.1.0.0.369';
      const W = (...l) => JSON.stringify({ w: l.concat([ANA]) }), SK = ad => JSON.stringify({ neden: 'diyalog', sekme: ad, sekmeler: ['OĞUZ ÖZKAP', 'Satış Siparişleri', ad], dugum: 120, sure: 300 });
      const oyna = async l => { for (const x of l) { T.logoIzleSatir(x); await bekle(60); } };
      await oyna([W('Ürün Seç'), SK('SIPARIS-ES30760 -TAMER KONYA'), W('İrsaliye / Fatura Tipi'), W(), SK('SIPARIS-ES30760 -TAMER KONYA'), W('İrsaliye / Fatura Tipi'), W('Fatura Kayıt'), W()]);
      await oyna([SK('SIPARIS-EST23182 -Serkan Çetin'), W('İrsaliye / Fatura Tipi'), W('Fatura Kayıt'), W()]);
      await oyna([SK('SIPARIS-ES30759 -Özgür Enes Elibol'), W('İrsaliye / Fatura Tipi'), W()]);
      const S2 = T.sipYukle(); const o = n => ({ fatura: S2[n].fatura && S2[n].fatura.d, cikti: (S2[n].cikti || []).length, neden: S2[n].logoFatura && S2[n].logoFatura.neden });
      console.log('SONUC ' + JSON.stringify({ a23183: o('23183'), a23182: o('23182'), a23184: o('23184') }));
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0);
  });
};
