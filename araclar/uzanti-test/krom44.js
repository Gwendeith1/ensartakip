// isim aynı, adres farklı → yalnızca adres uyarısı; isim+adres aynı (yazım farklı) → uyarı yok; isim farklı adres aynı → yalnız ad
const puppeteer = require('puppeteer-core'); const UZ = process.argv[2]; const b2 = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: false, pipe: true, enableExtensions: [UZ], args: ['--no-sandbox', '--ignore-certificate-errors', '--no-proxy-server'] });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 }); const S = {};
  const ff = () => p.evaluate(() => { const r = document.getElementById('ensar-asistan-rozet'); const k = r && (r.shadowRoot || r).querySelector('.ff'); return k ? k.innerText.replace(/\n+/g, ' | ') : 'UYARI YOK'; });
  const ad = encodeURIComponent('Ali Veli');
  try {
    await b2(2500);
    await p.goto(`https://127.0.0.1:8443/sayfa.html?no=1801&ad=${ad}&fad=${ad}&fadr=${encodeURIComponent('Yenidoğan Mah. 12. Sok. No:3<br>Talas/Kayseri/Türkiye')}`); await b2(3500); S.adresFarkli = await ff();
    await p.goto(`https://127.0.0.1:8443/sayfa.html?no=1802&ad=${ad}&fad=${ad}`); await b2(3500); S.ayni = await ff();
    await p.goto(`https://127.0.0.1:8443/sayfa.html?no=1803&ad=${ad}&fad=${encodeURIComponent('Veli Ltd Şti')}`); await b2(3500); S.adFarkli = await ff();
    await p.goto(`https://127.0.0.1:8443/sayfa.html?no=1804&ad=${ad}&fad=${ad}&fadr=${encodeURIComponent('Mimarsinan Mah. No:7<br>Kocasinan/Kayseri/Türkiye')}`); await b2(3500); S.noFarkli = await ff();
  } catch (e) { S.hata = String(e); }
  console.log('KROM ' + JSON.stringify(S, null, 1)); await b.close();
})();
