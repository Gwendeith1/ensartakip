// 2.0: geliştirici işaretleri (sipariş sayfası + liste), sıradaki sipariş düğmesi, eski sipariş notu
const puppeteer = require('puppeteer-core'); const UZ = process.argv[2]; const b2 = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: false, pipe: true, enableExtensions: [UZ], args: ['--no-sandbox', '--ignore-certificate-errors', '--no-proxy-server'] });
  const p = await b.newPage(); await p.setViewport({ width: 1500, height: 950 }); const S = {};
  const gel = () => p.evaluate(() => { const g = document.getElementById('ensar-gelistirici'); if (!g) return 'YOK'; const r = g.shadowRoot; return { kutu: [...r.querySelectorAll('.k span')].map(x => x.textContent).slice(0, 25), panel: r.querySelector('header em').textContent, yok: [...r.querySelectorAll('dd.yok')].map(x => x.previousElementSibling.textContent) }; });
  const rozet = () => p.evaluate(() => { const r = document.getElementById('ensar-asistan-rozet'); return r ? (r.shadowRoot || r).querySelector('.m').innerText.replace(/\n+/g, ' | ').slice(0, 500) : 'YOK'; });
  try {
    await p.goto('https://127.0.0.1:8443/panel/orders/edit/1901?no=1901'); await b2(9000); S.kart = await rozet(); S.gel = await gel(); await p.screenshot({ path: '/tmp/g1.png' });
    await p.goto('https://127.0.0.1:8443/admin/orders'); await b2(7000); S.gelListe = await gel(); await p.screenshot({ path: '/tmp/g2.png' });
    S.etiket = await p.evaluate(() => [...document.querySelectorAll('.ensar-etiket')].slice(0, 6).map(x => x.innerText.replace(/\n/g, ' ')));
  } catch (e) { S.hata = String(e); }
  console.log('KROM ' + JSON.stringify(S, null, 1)); await b.close();
})();
