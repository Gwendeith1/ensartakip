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
      const ANA = f => JSON.stringify({ w: [(f ? f + ' - ' : '') + '|| Esbi || Logo Asistan    DB: TIGERDB'] });
      const DY = f => JSON.stringify({ w: [(f ? f + ' - ' : '') + '|| Esbi || Logo Asistan    DB: TIGERDB', 'İrsaliye / Fatura Tipi'] });
      // 23183: diyalog → Vazgeç → tekrar diyalog → seçim → sonraki fiş
      for (const l of [ANA('SIPARIS-ES30760 -TAMER KONYA'), DY('SIPARIS-ES30760 -TAMER KONYA'), ANA('SIPARIS-ES30760 -TAMER KONYA'), DY('SIPARIS-ES30760 -TAMER KONYA'), ANA('SIPARIS-ES30759 -Özgür Enes Elibol')]) { T.logoIzleSatir(l); await bekle(50); }
      // 23182 (EST, havale bekliyor)
      for (const l of [DY('SIPARIS-EST23182 -Serkan Çetin'), ANA('')]) { T.logoIzleSatir(l); await bekle(50); }
      // 23184: yalnızca sekme değişti (diyalog yok) → işaretlenmemeli
      T.logoIzleSatir(ANA('SIPARIS-ES30759 -Özgür Enes Elibol')); T.logoIzleSatir(ANA(''));
      const S2 = T.sipYukle(); const o = n => ({ fatura: S2[n].fatura && S2[n].fatura.d, cikti: (S2[n].cikti || []).map(x => x.b), logo: S2[n].logoFatura && S2[n].logoFatura.neden });
      console.log('SONUC ' + JSON.stringify({ a23183: o('23183'), a23182: o('23182'), a23184: o('23184') }, null, 1));
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0);
  });
};
