// 1.9 doldurucu: krom13 (Aras okuma) sonrası detay sayfası ve liste penceresinde "Doldur"
const puppeteer = require('puppeteer-core'), fs = require('fs'); const UZ = process.argv[2]; const b2 = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: false, pipe: true, enableExtensions: [UZ], args: ['--no-sandbox', '--ignore-certificate-errors', '--no-proxy-server', '--host-resolver-rules=MAP esasweb.araskargo.com.tr 127.0.0.1:8443'] });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 850 }); const S = {}; const L = m => console.log('ADIM', m);
  await p.goto('https://esasweb.araskargo.com.tr/FrmMain.aspx'); await b2(5000);
  // liste penceresi (firma DHL hazır gelir; 102 Aras'ta)
  L('aras'); await p.goto('https://127.0.0.1:8443/liste4'); await b2(4000); L('liste'); S.listeEtiket = await p.evaluate(() => [...document.querySelectorAll('.ensar-etiket')].map(e => e.innerText.replace(/\s+/g, ' ')));
  await p.click('.m[data-no="1102"]'); await b2(2500);
  S.listeKutu = await p.evaluate(() => { const e = document.querySelector('.ensar-doldur'); return e ? e.innerText.replace(/\n/g, ' | ') : 'YOK'; });
  await p.screenshot({ path: '/tmp/tst/310-liste-oncesi.png' });
  L('kutu '+S.listeKutu); await p.evaluate(() => document.querySelector('.ensar-kbtn').click()); await b2(1500); L('tik');
  S.listeSonra = await p.evaluate(() => ({ firma: document.getElementById('firma').value, takip: document.getElementById('takip').value, model: window.__takip, kutu: document.querySelector('.ensar-doldur').innerText.replace(/\n/g, ' | ') }));
  await p.screenshot({ path: '/tmp/tst/311-liste-sonra.png' });
  // detay sayfası
  await p.goto('https://127.0.0.1:8443/admin/order?no=1103&durum=Kargoya%20Verildi&kargo=1&ad=Zeynep%20Arslan'); await b2(4000);
  S.detayKutu = await p.evaluate(() => { const e = document.querySelector('.ensar-doldur'); return e ? e.innerText.replace(/\n/g, ' | ') : 'YOK'; }); L('detay '+S.detayKutu);
  await p.evaluate(() => document.querySelector('.ensar-kbtn').click()); await b2(1200);
  S.detaySonra = await p.evaluate(() => ({ firma: document.getElementById('firma').value, takip: document.getElementById('takip').value, kutu: (document.querySelector('.ensar-doldur')||{}).innerText, n: document.querySelectorAll('.ensar-doldur').length }));
  await p.screenshot({ path: '/tmp/tst/312-detay.png' });
  await p.goto('https://127.0.0.1:8443/admin/order?no=1106&kargo=1'); await b2(4000);
  S.eslesmeyen = await p.evaluate(() => { const e = document.querySelector('.ensar-doldur'); return e ? e.innerText.replace(/\n/g, ' | ') : 'YOK'; });
  fs.writeFileSync('/tmp/faz1', '1'); console.log('KROM', JSON.stringify(S, null, 1)); await b.close();
})().catch(e => { console.log('KROM HATA', e.message); fs.writeFileSync('/tmp/faz1', '1'); });
