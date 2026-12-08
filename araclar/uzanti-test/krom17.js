// 1.14: kargo sorunu (DHL Teslim Edilemedi) + aynı müşteri uyarısı (yazdırırken)
const puppeteer = require('puppeteer-core'), fs = require('fs'); const UZ = process.argv[2]; const b2 = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: false, pipe: true, enableExtensions: [UZ], args: ['--no-sandbox', '--ignore-certificate-errors', '--no-proxy-server', '--host-resolver-rules=MAP esasweb.araskargo.com.tr 127.0.0.1:8443, MAP onlinesube.dhlecommerce.com.tr 127.0.0.1:8443'] });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 850 }); const S = {};
  await p.goto('https://esasweb.araskargo.com.tr/FrmMain.aspx'); await b2(4500);
  await p.goto('https://onlinesube.dhlecommerce.com.tr/'); await b2(4500);
  S.dhlRozet = await p.evaluate(() => { const k = document.getElementById('ensar-asistan-kargo'); return k ? k.shadowRoot.querySelector('.m').innerText.replace(/\n/g, ' | ') : 'YOK'; });
  await p.goto('https://127.0.0.1:8443/admin/order?no=2002&durum=Onaylandı&ad=Hasan%20Y%C4%B1ld%C4%B1z'); await b2(3500);
  S.rozet2002 = await p.evaluate(() => document.getElementById('ensar-asistan-rozet').shadowRoot.querySelector('.m').innerText.replace(/\n/g, ' | '));
  await p.click('#kargo'); await b2(1200);
  S.modal = await p.evaluate(() => { const m = document.getElementById('ensar-asistan-rozet').shadowRoot.querySelector('.perde'); return m ? m.innerText.replace(/\n/g, ' | ') : 'YOK'; });
  await p.screenshot({ path: '/tmp/tst/390.png' });
  fs.writeFileSync('/tmp/faz1', '1'); console.log('KROM', JSON.stringify(S, null, 1)); await b.close();
})().catch(e => { console.log('KROM HATA', e.message); fs.writeFileSync('/tmp/faz1', '1'); });
