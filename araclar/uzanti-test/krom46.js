// Vergi Numarası alanında 11 hane (TC) → kartta ve listede uyarı; 10 haneli vergi no ve boş alanda yok
const puppeteer = require('puppeteer-core'); const UZ = process.argv[2]; const b2 = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: false, pipe: true, enableExtensions: [UZ], args: ['--no-sandbox', '--ignore-certificate-errors', '--no-proxy-server'] });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 }); const S = {};
  const rozet = () => p.evaluate(() => { const r = document.getElementById('ensar-asistan-rozet'); return r ? (r.shadowRoot || r).querySelector('.m').innerText.replace(/\n+/g, ' | ').slice(0, 260) : 'YOK'; });
  try {
    await p.goto('https://127.0.0.1:8443/panel/orders/edit/1911?no=1911&fad=INOX%20ON%20LTD&vno=10000000146'); await b2(6000); S.tc = await rozet();
    await p.screenshot({ path: '/tmp/v-kart.png' });
    await p.goto('https://127.0.0.1:8443/panel/orders/edit/1912?no=1912&vno=4781233427'); await b2(3500); S.vkn = await rozet();
    await p.goto('https://127.0.0.1:8443/panel/orders/edit/1913?no=1913'); await b2(3500); S.bos = await rozet();
  } catch (e) { S.hata = String(e); }
  console.log('KROM ' + JSON.stringify(S, null, 1)); await b.close();
})();
