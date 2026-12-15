// SPA geçişi: adres 1902'ye geçer, ekranda bir süre 1901 kalır, sonra yeni içerik gizli çizilip class ile açılır
const puppeteer = require('puppeteer-core'); const UZ = process.argv[2]; const b2 = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: false, pipe: true, enableExtensions: [UZ], args: ['--no-sandbox', '--ignore-certificate-errors', '--no-proxy-server'] });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 }); const S = {};
  const rozet = () => p.evaluate(() => { const r = document.getElementById('ensar-asistan-rozet'); return r ? (r.shadowRoot || r).querySelector('.m').innerText.replace(/\n+/g, ' | ').slice(0, 700) : 'YOK'; });
  try {
    await p.goto('https://127.0.0.1:8443/panel/orders/edit/1901?no=1901&ad=Ali%20Veli'); await b2(2500); S.ilk = await rozet();
    const t0 = Date.now();
    await p.evaluate(() => { history.pushState({}, '', '/panel/orders/edit/1902?no=1902'); document.body.appendChild(document.createElement('span')); setTimeout(() => { document.documentElement.classList.add('yuk'); const a = document.getElementById('app'); a.innerHTML = a.innerHTML.split('1901').join('1902'); setTimeout(() => document.documentElement.classList.remove('yuk'), 3000); }, 400); });
    let ok = 0; for (let i = 0; i < 300 && !ok; i++) { const r = await rozet(); if (/#1902/.test(r) && /okuma/.test(r) && !/betik/.test(r)) { ok = Date.now() - t0; S.son = r; } else await b2(100); }
    S.okumaMs = ok;
  } catch (e) { S.hata = String(e); }
  console.log('KROM ' + JSON.stringify(S, null, 1)); await b.close();
})();
