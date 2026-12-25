// krom52 için program tarafı (uydurma veri): 1101 DHL, 1102 Aras, 1104 emin değil, 1105/1106 bozuk sayfa, 1107 müşteri başka kargo seçmiş
module.exports = (win, app) => { const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => { try { const T = global.ensarTest, S = T.sipYukle(), z = Date.now(), K = T.kargoYukle(); K.G = {}; for (const k in S) delete S[k];
    const ek = (no, musteri, firma, takip, o) => { S[no] = Object.assign({ no, musteri, ilk: z, son: z, cikti: [{ z, b: 'x' }], fatura: { z }, durumlar: [], durum: 'Hazırlanıyor', kargo: { firma, takip, alici: musteri.toLocaleUpperCase('tr'), tarih: '2026-12-25', emin: true } }, o || {}); };
    ek('1101', 'Ayşe Demir', 'dhl', '111111111111', { firmaSecili: 'dhl' }); ek('1102', 'Mert Kaya', 'aras', '2222222222222'); ek('1103', 'Zeynep Arslan', 'aras', '3333333333333'); ek('1104', 'Emre Çelik', 'aras', '4444444444444'); S['1104'].kargo.emin = false; ek('1105', 'Fatma Şahin', 'aras', '5555555555555'); ek('1106', 'Hakan Öz', 'aras', '6666666666666'); ek('1107', 'Can Er', 'aras', '7777777777777', { firmaSecili: 'dhl' }); T.sipKaydetHemen();
    for (let i = 0; i < 130 && !fs.existsSync('/tmp/faz1'); i++) await bekle(1000);
    const S2 = T.sipYukle(); console.log('SONUC ' + JSON.stringify({ doldur: Object.fromEntries(Object.keys(S2).map(k => [k, S2[k].doldur ? !!S2[k].doldur.ok : null])), d1101: S2['1101'].durum }));
    } catch (e) { console.log('TEST HATA', e.stack); } app.cikiliyor = true; app.exit(0); }); };
