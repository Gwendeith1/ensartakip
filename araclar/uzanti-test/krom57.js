// 2.15: eşleşmeyen gönderi etiketi. kos.sh krom57.js ./test-kim.js
const puppeteer = require('puppeteer-core'), fs = require('fs'), UZ = process.argv[2], b2 = ms => new Promise(r => setTimeout(r, ms));
(async () => { const S = {}; const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: false, pipe: true, enableExtensions: [UZ], args: ['--no-sandbox', '--ignore-certificate-errors', '--no-proxy-server', '--host-resolver-rules=MAP esasweb.araskargo.com.tr 127.0.0.1:8443'] });
  try { const p = await b.newPage(); await p.setViewport({ width: 1500, height: 850 }); await p.goto('https://esasweb.araskargo.com.tr/FrmMain.aspx'); await b2(6000);
    const F = async () => { for (const f of p.frames()) if (await f.evaluate(() => !!document.querySelector('.ensar-kt')).catch(() => 0)) return f; }, rz = () => p.evaluate(() => { const k = document.getElementById('ensar-asistan-kargo'); return k ? k.shadowRoot.querySelector('.m').innerText.replace(/\n/g, ' | ') : 'YOK'; });
    let f = await F(); const et = () => f.evaluate(() => [...document.querySelectorAll('.ensar-kt')].map(x => x.textContent)); S.et = await et(); S.rozet = await rz();
    const ac = i => f.evaluate(i => { const x = document.querySelectorAll('.ensar-kt.g-yok')[i]; x.click(); const k = document.getElementById('ensar-kim'); return k ? k.innerText.replace(/\n+/g, ' | ') : 'MENÜ YOK'; }, i);
    S.menu = await ac(0); await b2(300); await p.screenshot({ path: '/tmp/ui/kim1.png' });
    const bas = y => f.evaluate(y => { const x = [...document.querySelectorAll('#ensar-kim button')].find(q => q.textContent.includes(y)); x.click(); }, y);
    await bas('bizim değil'); await b2(1200); await ac(0); await bas('Faturası var'); await b2(1200); S.sonra = await et(); S.rozet2 = await rz(); await p.screenshot({ path: '/tmp/ui/kim2.png' });
    await p.reload(); await b2(6000); f = await F(); S.yeniden = await et();
  } catch (e) { S.hata = String(e.stack || e); } console.log('KROM ' + JSON.stringify(S, null, 1)); fs.writeFileSync('/tmp/faz1', '1'); await b.close(); process.exit(0); })();
