const puppeteer = require('puppeteer-core'), https = require('https'), fs = require('fs'); const UZ = process.argv[2]; const b2 = ms => new Promise(r => setTimeout(r, ms));
https.createServer({ key: fs.readFileSync(__dirname + '/k.pem'), cert: fs.readFileSync(__dirname + '/c.pem') }, (q, r) => { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); r.end(`<h2>Ürün</h2><div><label for=ad>Ürün Adı</label><input id=ad value=""></div><div><label for=kod>Stok Kodu</label><input id=kod value="K1"></div><div><label for=d>Desi</label><input id=d></div><div><label for=s>Marka</label><select id=s><option>Seç<option>BOSCH</select></div><input type=password id=pw><input type=file id=f><iframe srcdoc="<body contenteditable>eski</body>" id=fr></iframe><button id=kaydet>Kaydet</button>`); }).listen(8444);
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: false, pipe: true, enableExtensions: [UZ], args: ['--no-sandbox', '--ignore-certificate-errors', '--no-proxy-server', '--host-resolver-rules=MAP test.myideasoft.com 127.0.0.1:8444'] });
  const p = await b.newPage(); await p.setViewport({ width: 1200, height: 800 }); const S = {};
  const g = f => p.evaluate(f => { const r = document.getElementById('ensar-is-kaydi'); if (!r) return 'YOK'; const s = r.shadowRoot; if (f) { s.getElementById(f).click(); return 'tık'; } return s.querySelector('.k').innerText.replace(/\n+/g, ' | '); }, f);
  try {
    await b2(2500); await p.goto('https://test.myideasoft.com/panel/orders/edit/5'); await b2(2000); S.siparisteDugme = await g();
    await p.goto('https://test.myideasoft.com/panel/products/edit/501'); await b2(2000); S.once = await g(); await p.screenshot({ path: '/tmp/i1.png' });
    await g('bas'); await b2(900); S.soru = await g(); await p.screenshot({ path: '/tmp/i4.png' }); await g('tamam'); await b2(1800); S.acik = await g(); await p.screenshot({ path: '/tmp/i2.png' });
    await p.click('#ad'); await p.type('#ad', 'BOSCH Deneme', { delay: 30 }); await p.keyboard.press('Tab'); await b2(1500);
    await p.click('#pw'); await p.type('#pw', 'GIZLISIFRE'); await p.click('#d'); await p.type('#d', '0.5'); await p.select('#s', 'BOSCH');
    const fr = await (await p.$('#fr')).contentFrame(); await fr.click('body'); await fr.type('body', ' yeni açıklama'); await p.click('#kaydet'); await b2(4500);
    await p.evaluate(() => history.pushState({}, '', '/panel/products/edit/502')); await b2(1000);
    await p.evaluate(() => history.pushState({}, '', '/panel/orders/edit/9')); await b2(900); await p.click('#kod'); await p.type('#kod', 'MUSTERIADI'); await p.click('#d'); await b2(300);
    await p.evaluate(() => history.pushState({}, '', '/panel/products/edit/502')); await b2(4000);
    await g('dur'); await b2(1200); S.kart = await g(); await p.screenshot({ path: '/tmp/i3.png' });
  } catch (e) { S.hata = String(e.stack); }
  console.log('KROM ' + JSON.stringify(S, null, 1)); fs.writeFileSync('/tmp/faz1', '1'); await b.close(); process.exit(0);
})();
