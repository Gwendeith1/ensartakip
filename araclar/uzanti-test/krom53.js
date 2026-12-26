// 2.9.2: uzun sepette Kargo Firması + geç gelen bölüm + hediye çeki. kos.sh krom53.js ./test-firma.js
const puppeteer = require('puppeteer-core'), fs = require('fs'), https = require('https'), UZ = process.argv[2], b2 = ms => new Promise(r => setTimeout(r, ms));
(async () => { const S = {};
  const sv = https.createServer({ key: fs.readFileSync(__dirname + '/k.pem'), cert: fs.readFileSync(__dirname + '/c.pem') }, (q, r) => { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); r.end(fs.readFileSync(__dirname + '/sayfa6.html')); }).listen(8443);
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: false, pipe: true, enableExtensions: [UZ], args: ['--no-sandbox', '--ignore-certificate-errors', '--no-proxy-server'] });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 1000 });
  const say = () => p.evaluate(() => { const g = document.getElementById('ensar-asistan-rozet'); return g ? g.shadowRoot.querySelector('.m, .r').innerText.replace(/\n+/g, ' | ').slice(0, 420) : null; });
  try { await b2(2500); await p.goto('https://127.0.0.1:8443/sayfa.html?no=1801&ad=Ali%20Veli&ref=ORDER-9'); await b2(3500); S.kart = await say(); S.firma = /SHOP - ARAS - 1801/.test(S.kart); await p.screenshot({ path: '/tmp/fr1.png' });
    // Sipariş Detayı bölümü 3,5 sn geç geliyor: ilk okuma firmasız, sonra tamamlanmalı
    await p.goto('https://127.0.0.1:8443/sayfa.html?no=1802&ad=Can%20Er&gec=1'); await b2(2300); S.gecOnce = /belli değil/.test(await say()); await b2(5000); S.gecSonra = /SHOP - ARAS - 1802/.test(await say());
  } catch (e) { S.hata = String(e.stack || e); } console.log('KROM ' + JSON.stringify(S, null, 1)); fs.writeFileSync('/tmp/faz1', '1'); await b2(1500); await b.close(); sv.close(); process.exit(0); })();
