// Kargo eşle uçtan uca: sahte Aras raporu (iframe) → program; sonra IdeaSoft detay ve liste sayfasında takip numarası
const puppeteer = require('puppeteer-core'), fs = require('fs'); const UZ = process.argv[2]; const b2 = ms => new Promise(r => setTimeout(r, ms));
const rz = (p, id) => p.evaluate(id => { const k = document.getElementById(id); return k ? k.shadowRoot.querySelector('.m').innerText.replace(/\n/g, ' | ') : 'YOK'; }, id);
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: false, pipe: true, enableExtensions: [UZ], args: ['--no-sandbox', '--ignore-certificate-errors', '--no-proxy-server', '--host-resolver-rules=MAP esasweb.araskargo.com.tr 127.0.0.1:8443'] });
  const p = await b.newPage(); await p.setViewport({ width: 1500, height: 850 }); const S = {};
  await p.goto('https://esasweb.araskargo.com.tr/FrmMain.aspx'); await b2(6000);
  S.arasRozet = await rz(p, 'ensar-asistan-kargo');
  await p.screenshot({ path: '/tmp/tst/300-aras.png' });
  await p.goto('https://127.0.0.1:8443/admin/order?no=101&durum=Hazırlanıyor'); await b2(3500); S.detay101 = await rz(p, 'ensar-asistan-rozet');
  await p.screenshot({ path: '/tmp/tst/301-detay.png' });
  await p.goto('https://127.0.0.1:8443/admin/order?no=106&durum=Onaylandı'); await b2(3500); S.detay106 = await rz(p, 'ensar-asistan-rozet');
  const id = (await b.targets()).find(t => t.type() === 'service_worker').url().split('/')[2];
  const pp = await b.newPage(); await pp.goto(`chrome-extension://${id}/pencere.html`); await b2(2500); S.pencere = await pp.evaluate(() => document.getElementById('kesK').hidden ? 'gizli' : document.getElementById('kesK').innerText.replace(/\n/g, ' | '));
  fs.writeFileSync('/tmp/faz1', '1'); console.log('KROM', JSON.stringify(S, null, 1)); await b.close();
})().catch(e => { console.log('KROM HATA', e.message); fs.writeFileSync('/tmp/faz1', '1'); });
