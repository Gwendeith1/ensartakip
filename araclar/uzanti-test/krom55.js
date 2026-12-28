// 2.12: Trendyol paneli okuma. kos.sh krom55.js ./test-trendyol.js (ENSAR_STOK_TABAN gerekir)
const puppeteer = require('puppeteer-core'), fs = require('fs'), https = require('https'), UZ = process.argv[2], b2 = ms => new Promise(r => setTimeout(r, ms));
(async () => { const S = {}, A = 'https://partner.trendyol.com';
  const sv = https.createServer({ key: fs.readFileSync(__dirname + '/k.pem'), cert: fs.readFileSync(__dirname + '/c.pem') }, (q, r) => { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); r.end(fs.readFileSync(__dirname + '/trendyol.html')); }).listen(8443);
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: false, pipe: true, enableExtensions: [UZ], args: ['--no-sandbox', '--ignore-certificate-errors', '--no-proxy-server', '--host-resolver-rules=MAP partner.trendyol.com 127.0.0.1:8443'] });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 }); const pan = () => p.evaluate(() => { const g = document.getElementById('ensar-trendyol'); return g ? g.shadowRoot.querySelector('.k').innerText.replace(/\n+/g, ' | ').slice(0, 700) : null; });
  try { await b2(2500); await p.goto(A + '/orders/shipment-packages/processing'); await b2(3500); S.isleme = await pan();
    await p.evaluate(() => [...document.querySelectorAll('button')].filter(x => /Sticker/.test(x.textContent))[1].click()); await b2(2500); S.etiket = await pan(); await p.screenshot({ path: '/tmp/ty1.png' });
    await p.goto(A + '/orders/shipment-packages/shipped'); await b2(2500); S.tasima = (await pan() || '').slice(0, 120);
    await p.goto(A + '/orders/shipment-packages/processing?ikinci=1'); await b2(2500); S.ikinci = (await pan() || '').slice(0, 160);
    await p.goto(A + '/product-listing/on-sale'); await b2(13000); S.urun = await pan(); await p.screenshot({ path: '/tmp/ty2.png' });
    await p.evaluate(() => { const i = document.querySelector('.product-list-item-0 .td:nth-child(6) input'); i.value = '1 ₺'; i.dispatchEvent(new Event('input', { bubbles: true })); }); await b2(2500);
    await p.goto(A + '/dashboard'); await b2(2000); S.baskaSayfa = await pan();
  } catch (e) { S.hata = String(e.stack || e); } console.log('KROM ' + JSON.stringify(S, null, 1)); fs.writeFileSync('/tmp/faz1', '1'); await b2(1500); await b.close(); sv.close(); process.exit(0); })();
