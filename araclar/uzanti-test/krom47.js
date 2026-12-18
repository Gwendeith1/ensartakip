// Fatura ≠ teslimat: yalnız ADRES farkı uyarı; ad farkında uyarı yok. Sevk adresi kopyalama düğmeleri.
const puppeteer = require('puppeteer-core'); const UZ = process.argv[2]; const b2 = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: false, pipe: true, enableExtensions: [UZ], args: ['--no-sandbox', '--ignore-certificate-errors', '--no-proxy-server'] });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 1000 }); const S = {};
  const rozet = () => p.evaluate(() => { const r = document.getElementById('ensar-asistan-rozet'); const m = r ? (r.shadowRoot || r).querySelector('.m') : null; return m ? { metin: m.innerText.replace(/\n+/g, ' | ').slice(0, 420), kop: [...m.querySelectorAll('.kop')].map(x => x.textContent + '=' + x.dataset.t.replace(/\n/g, '⏎').slice(0, 70)) } : 'YOK'; });
  try {
    await p.goto('https://127.0.0.1:8443/panel/orders/edit/1921?no=1921&fad=Mustafa%20Ayd%C4%B1n%20-%20May%20Otomasyon'); await b2(6000); S.adFarki = await rozet();
    await p.goto('https://127.0.0.1:8443/panel/orders/edit/1922?no=1922&fadr=Yuvak%C3%B6y%20Mah.%203701.%20Cad.%20No%3A16%3Cbr%3EYenimahalle%2FAnkara%2FT%C3%BCrkiye'); await b2(3500); S.adresFarki = await rozet();
    await p.screenshot({ path: '/tmp/sevk-kart.png' });
  } catch (e) { S.hata = String(e); }
  console.log('KROM ' + JSON.stringify(S, null, 1)); await b.close();
})();
