// Ref No ORDER-… → Ziraat Bankası etiketi (liste satırı + sipariş kartı); NT… olanda yok
const puppeteer = require('puppeteer-core'); const UZ = process.argv[2]; const b2 = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: false, pipe: true, enableExtensions: [UZ], args: ['--no-sandbox', '--ignore-certificate-errors', '--no-proxy-server'] });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 }); const S = {};
  const rozet = () => p.evaluate(() => { const r = document.getElementById('ensar-asistan-rozet'); return r ? (r.shadowRoot || r).querySelector('.m').innerText.replace(/\n+/g, ' | ').slice(0, 400) : 'YOK'; });
  try {
    await p.goto('https://127.0.0.1:8443/panel/orders/edit/1901?no=1901&ref=ORDER-26351Lj9EAxfaug1991'); await b2(6000); S.kartZiraat = await rozet();
    await p.screenshot({ path: '/tmp/z-kart.png' });
    await p.goto('https://127.0.0.1:8443/panel/orders/edit/1902?no=1902'); await b2(3000); S.kartNT = await rozet();
    await p.goto('https://127.0.0.1:8443/admin/orders'); await b2(1500);
    await p.evaluate(() => { const td = [...document.querySelectorAll('td')].find(t => t.textContent === 'NT38262P00043722909'); td.textContent = 'ORDER-26351Oh3EAirscx3614'; });
    await b2(3000);
    S.n = await p.evaluate(() => document.querySelectorAll('.ensar-etiket').length + ' ' + (document.body.innerText.match(/ORDER-\S+/)||[''])[0]); S.satirlar = await p.evaluate(() => [...document.querySelectorAll('tbody tr')].map(tr => tr.querySelector('a').textContent + ': ' + [...tr.querySelectorAll('.ensar-cip')].map(x => x.innerText).join('|')));
    await p.screenshot({ path: '/tmp/z-liste.png' });
  } catch (e) { S.hata = String(e); }
  console.log('KROM ' + JSON.stringify(S, null, 1)); await b.close();
})();
