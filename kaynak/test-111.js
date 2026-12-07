// 1.11 kargo eşle: Chrome tarafı (krom13.js) Aras raporunu okutur; bu taraf sonucu ve Siparişler → Kargo eşle ekranını kontrol eder
module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  const hatalar = []; win.webContents.on('console-message', (e, l, m) => { if (l >= 2) hatalar.push(m); });
  win.webContents.once('did-finish-load', async () => {
    try {
      for (let i = 0; i < 90 && !fs.existsSync('/tmp/faz1'); i++) await bekle(1000);
      await bekle(1000);
      const S = global.ensarTest.sipYukle();
      const ozet = {}; for (const no in S) ozet[no] = S[no].kargo ? { takip: S[no].kargo.takip, emin: S[no].kargo.emin, teslim: !!S[no].kargo.teslim, ideasoft: S[no].kargo.ideasoft, dogrulama: S[no].dogrulama } : null;
      const kapali = S['22904'] ? { kapaliGeldi: S['22904'].kapaliGeldi, fatura: !!S['22904'].fatura, kargo: S['22904'].kargo && S['22904'].kargo.takip } : null;
      const kalici = { alici106: S['1106'] && S['1106'].alici, il106: S['1106'] && S['1106'].il };
      const r = await win.webContents.executeJavaScript(`(async()=>{
        document.querySelector('[data-g=siparis]').click(); await new Promise(r=>setTimeout(r,800));
        const c = document.querySelector('[data-fl=kesle]'); const chip = c && c.innerText; c.click(); await new Promise(r=>setTimeout(r,600));
        document.querySelectorAll('details.sp-gun').forEach(d=>d.open=true); await new Promise(r=>setTimeout(r,200));
        const bas = [...document.querySelectorAll('.sp-gun h4')].map(h=>h.innerText.replace(/\\n/g,' '));
        return {chip, bas};
      })()`);
      fs.writeFileSync('/tmp/tst/302-program.png', (await win.webContents.capturePage()).toPNG());
      // "Yanlış" → 104 eşleşmesi kalkar, tekrar önerilmez
      const r2 = await win.webContents.executeJavaScript(`(async()=>{
        const s = document.querySelector('.ke-sat[data-no="1104"] [data-kh]'); if(!s) return 'yok'; s.click(); await new Promise(r=>setTimeout(r,800));
        return [...document.querySelectorAll('.sp-gun h4')].map(h=>h.innerText.replace(/\\n/g,' '));
      })()`);
      const S2 = global.ensarTest.sipYukle();
      console.log('SONUC', JSON.stringify({ kapali, ozet, kalici, r, r2, red104: S2['1104'].kargoRed, kargo104: S2['1104'].kargo || null, hatalar }, null, 1));
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0);
  });
};
