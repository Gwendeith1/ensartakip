// "İşimi kaydet": uzantının yolladığı kayıt dosyaya yazılıyor mu, şifre / sipariş sayfası içeriği sızıyor mu (krom49 ile)
module.exports = (win, app) => { const fs = require('fs'), path = require('path'); let n = 0; const z = setInterval(() => { if (!fs.existsSync('/tmp/faz1') && ++n < 150) return; clearInterval(z);
  const ara = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(x => x.isDirectory() ? ara(path.join(d, x.name)) : /^is-kaydi-/.test(x.name) ? [path.join(d, x.name)] : []); const R = { L: ara('/tmp/ensar-test') };
  if (R.L.length) { const t = fs.readFileSync(R.L[R.L.length - 1], 'utf8'), k = JSON.parse(t); R.sifre = t.includes('GIZLISIFRE'); R.musteri = t.includes('MUSTERI'); R.ozet = k.ozet; R.olay = k.olay.map(o => o.t + ':' + (o.ad || '') + (o.v !== undefined ? '=' + o.v : '') + (o.sn ? '(' + o.sn + ')' : '')); }
  console.log('SONUC ' + JSON.stringify(R)); app.cikiliyor = true; app.exit(0); }, 1000); };
