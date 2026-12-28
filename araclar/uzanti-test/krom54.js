// 2.11: siparişe not. Listeden 3. siparişe not bırak → sipariş açılınca kartta çıkar → Yaptım. kos.sh krom54.js ./test-sipnot.js
const puppeteer = require('puppeteer-core'), fs = require('fs'), https = require('https'), UZ = process.argv[2], b2 = ms => new Promise(r => setTimeout(r, ms));
(async () => { const S = {};
  const sv = https.createServer({ key: fs.readFileSync(__dirname + '/k.pem'), cert: fs.readFileSync(__dirname + '/c.pem') }, (q, r) => { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); r.end(fs.readFileSync(__dirname + (/liste/.test(q.url) ? '/liste6.html' : '/sayfa6.html'))); }).listen(8443);
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: false, pipe: true, enableExtensions: [UZ], args: ['--no-sandbox', '--ignore-certificate-errors', '--no-proxy-server', '--host-resolver-rules=MAP deneme.myideasoft.com 127.0.0.1:8443'] });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 1000 });
  const kart = () => p.evaluate(() => { const g = document.getElementById('ensar-asistan-rozet'); return g ? g.shadowRoot.querySelector('.m, .r').innerText.replace(/\n+/g, ' | ').slice(0, 160) : null; });
  const kbas = (host, sec) => p.evaluate((h, s) => { const e = document.getElementById(h).shadowRoot.querySelector(s); if (!e) return false; e.click(); return true; }, host, sec);
  try { await b2(2500); await p.goto('https://deneme.myideasoft.com/liste.html'); await b2(4500);
    S.nolar = await p.evaluate(() => [...document.querySelectorAll('span.ensar-etiket')].map(e => e.dataset.no + ':' + !!e.querySelector('.ensar-nb')));
    const no = S.no = await p.evaluate(() => { const e = [...document.querySelectorAll('.ensar-nb')][1]; const n = e.closest('.ensar-etiket').dataset.no; e.click(); return n; });
    await b2(300); await p.keyboard.type('Adres değişecek, <yeni> adresi sor'); await p.screenshot({ path: '/tmp/nt1.png' });
    await p.keyboard.press('Enter'); await b2(1500); S.kapandi = await p.evaluate(() => !document.getElementById('ensar-not'));
    S.liste = await p.evaluate(n => { const e = document.querySelector(`.ensar-etiket[data-no="${n}"] .ensar-ntl`); return e && e.innerText; }, no); await p.screenshot({ path: '/tmp/nt2.png' });
    const q = await b.newPage(); await q.goto('https://deneme.myideasoft.com/liste.html'); await b2(3000); await p.bringToFront(); // açık kalan ikinci sekme
    await p.goto('https://deneme.myideasoft.com/sayfa.html?no=' + no + '&ad=Deneme%20Kisi'); await b2(3500); S.kart = await kart(); await p.screenshot({ path: '/tmp/nt3.png' });
    S.yaptim = await kbas('ensar-asistan-rozet', '[data-nt="1"]'); await b2(1500); S.sonra = await kart(); await p.screenshot({ path: '/tmp/nt4.png' });
    await q.bringToFront(); await b2(2500); S.ikinciSekme = await q.evaluate(n => { const e = document.querySelector(`.ensar-etiket[data-no="${n}"]`); return e && !e.querySelector('.ensar-ntl'); }, no);
    await p.bringToFront(); S.geri = await kbas('ensar-asistan-rozet', '[data-nt="0"]'); await b2(1200); S.geriKart = (await kart()).slice(0, 60);
    await kbas('ensar-asistan-rozet', '[data-nt="d"]'); await b2(300); await kbas('ensar-not', '.s'); await b2(1200); S.silindi = await kart();
    await kbas('ensar-asistan-rozet', '[data-nt="d"]'); await b2(300); await p.keyboard.type('İkinci not'); await p.keyboard.press('Enter'); await b2(1200); S.ikinci = (await kart()).slice(0, 60);
    await p.goto('https://deneme.myideasoft.com/sayfa.html?no=1999&ad=Baska%20Biri'); await b2(3000); S.baska = !/Notun/.test(await kart());
  } catch (e) { S.hata = String(e.stack || e); } console.log('KROM ' + JSON.stringify(S, null, 1)); fs.writeFileSync('/tmp/faz1', '1'); await b2(1500); await b.close(); sv.close(); process.exit(0); })();
