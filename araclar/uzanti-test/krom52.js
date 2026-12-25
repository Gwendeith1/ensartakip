// Kargoları sırayla gir (2.9): her siparişte pencere açılır, doldurulur; Onayla yalnız kullanıcıdan. kos.sh krom52.js test-kargosira.js
const puppeteer = require('puppeteer-core'), fs = require('fs'), https = require('https'), UZ = process.argv[2], b2 = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const sv = https.createServer({ key: fs.readFileSync(__dirname + '/k.pem'), cert: fs.readFileSync(__dirname + '/c.pem') }, (q, r) => { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); r.end(fs.readFileSync(__dirname + '/liste6.html')); }).listen(8443);
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: false, pipe: true, enableExtensions: [UZ], args: ['--no-sandbox', '--ignore-certificate-errors', '--no-proxy-server'] });
  const p = await b.newPage(); await p.setViewport({ width: 1500, height: 900 }); const S = {};
  const pn = () => p.evaluate(() => { const e = document.getElementById('ensar-kargo-sira'); return e ? e.shadowRoot.querySelector('.p').innerText.replace(/\s*\n+\s*/g, ' | ') : null; });
  const not = () => p.evaluate(() => { const e = document.getElementById('ensar-kargo-sira'); return e ? e.shadowRoot.querySelector('.n').innerText.replace(/\n+/g, ' / ') : null; });
  const bek = async (re, ms = 12000) => { for (let i = 0; i < ms / 100; i++) { const n = await not(); if (n && re.test(n)) return n; await b2(100); } return 'ZAMAN AŞIMI: ' + await not(); };
  const bas = c => p.evaluate(c => document.getElementById('ensar-kargo-sira').shadowRoot.querySelector(c).click(), c);
  const alan = () => p.evaluate(() => [document.querySelector('.modal-container .ng-value-label').textContent, document.getElementById('shippingTrackingCode').value].join(' '));
  try {
    await b2(2500); await p.goto('https://127.0.0.1:8443/panel/orders'); await b2(5000);
    await p.evaluate(() => { BOZ[1105] = 'firma'; BOZ[1106] = 'kayit'; });
    S.dugme = await p.evaluate(() => { const g = document.getElementById('ensar-asistan-rozet'); const k = g && (g.shadowRoot || g).querySelector('.ks'); if (k) k.click(); return k && k.innerText; }); await b2(400); S.liste = await pn(); await p.screenshot({ path: '/tmp/ks1.png' });
    await bas('.bs'); S.a1 = await bek(/#1101 .*hazır/); S.a1alan = await alan(); await p.screenshot({ path: '/tmp/ks2.png' }); await b2(1500); S.kendiBasmadi = await p.evaluate(() => !LOG.some(x => /^onay/.test(x)));
    await p.click('.onayla'); S.a2 = await bek(/#1102 .*hazır/); S.a2alan = await alan(); await p.click('.vazgec'); S.vazgec = await bek(/devam/i); await bas('.dv');
    S.a5 = await bek(/#1105 .*elle düzelt/); await p.click('.vazgec'); await bek(/devam/i); await bas('.dv');
    S.a6 = await bek(/#1106 .*hazır/); await p.click('.onayla'); S.a6son = await bek(/kontrol et/); await bas('.dv');
    S.son = await bek(/yapıldı/); S.sonListe = await pn(); await p.screenshot({ path: '/tmp/ks3.png' });
    S.log = await p.evaluate(() => LOG);
  } catch (e) { S.hata = String(e.stack || e); S.n = await not().catch(() => ''); }
  console.log('KROM ' + JSON.stringify(S, null, 1)); fs.writeFileSync('/tmp/faz1', '1'); await b2(1500); await b.close(); sv.close(); process.exit(0);
})();
