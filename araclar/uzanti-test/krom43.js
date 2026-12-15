const puppeteer = require('puppeteer-core'); const fs = require('fs'); const UZ = process.argv[2]; const b2 = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: false, pipe: true, enableExtensions: [UZ], args: ['--no-sandbox', '--ignore-certificate-errors', '--no-proxy-server'] });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 }); const S = {};
  const modal = () => p.evaluate(() => { const m = document.getElementById('ensar-asistan-modal'); return m ? (m.shadowRoot || m).querySelector('.k').innerText.replace(/\n+/g, ' | ').slice(0, 300) : null; });
  const hazirla = async () => { await p.click('#menu'); await b2(300); await p.evaluate(() => [...document.querySelectorAll('#durumMenu li')].find(l => l.textContent === 'Hazırlanıyor').click()); await b2(1500); };
  try {
    await b2(2500);
    await p.goto('https://127.0.0.1:8443/sayfa.html?no=1701&ad=Ali%20Veli&durum=Onay%20Bekliyor'); await b2(3000);
    await hazirla(); S.hvModal = await modal();
    await p.evaluate(() => { const m = document.getElementById('ensar-asistan-modal'); (m.shadowRoot || m).querySelector('.hv').click(); }); await b2(1500);
    S.hvDurum = await p.evaluate(() => document.getElementById('durum').textContent);
    await p.goto('https://127.0.0.1:8443/sayfa.html?no=1702&ad=Ay%C5%9Fe%20Demir'); await b2(3000);
    fs.writeFileSync('/tmp/faz0', '1'); for (let i = 0; i < 40 && !fs.existsSync('/tmp/faz0ok'); i++) await b2(250);
    await hazirla(); S.eskiModal = await modal(); S.eskiDurum = await p.evaluate(() => document.getElementById('durum').textContent);
  } catch (e) { S.hata = String(e); }
  console.log('KROM ' + JSON.stringify(S, null, 1)); fs.writeFileSync('/tmp/faz1', '1'); await b2(2000); await b.close();
})();
