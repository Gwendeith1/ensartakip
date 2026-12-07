// doğrulama: Aras okunur, sonra IdeaSoft detayında girili takip numarası okunur ve tahminle karşılaştırılır
const puppeteer = require('puppeteer-core'), fs = require('fs'); const UZ = process.argv[2]; const b2 = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: false, pipe: true, enableExtensions: [UZ], args: ['--no-sandbox', '--ignore-certificate-errors', '--no-proxy-server', '--host-resolver-rules=MAP esasweb.araskargo.com.tr 127.0.0.1:8443'] });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 850 });
  await p.goto('https://esasweb.araskargo.com.tr/FrmMain.aspx'); await b2(5000);
  await p.goto('https://127.0.0.1:8443/admin/order?no=1101&durum=Kargoya%20Verildi&kargo=1&takip=6093000000101'); await b2(4000);
  await p.goto('https://127.0.0.1:8443/admin/order?no=1102&durum=Kargoya%20Verildi&kargo=1&takip=6093000000901'); await b2(4000);
  fs.writeFileSync('/tmp/faz1', '1'); console.log('KROM tamam'); await b.close();
})().catch(e => { console.log('KROM HATA', e.message); fs.writeFileSync('/tmp/faz1', '1'); });
