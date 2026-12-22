// 1.42: absürt desi / ücret uyarısı. ENSAR_GERCEK=<klasör> verilirse gerçek kopyayla yalnız özet yazar.
module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms)), R = {};
  win.webContents.once('did-finish-load', async () => {
    try { const T = global.ensarTest, S = T.sipYukle(), n = Date.now(), gun = new Date(n).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const js = c => win.webContents.executeJavaScript(c).catch(() => { throw new Error("JS: " + c); });
      R.ayir = ['3 129', '1 1', '2', '1 2,5', ''].map(x => T.desiAyir(x)); R.ucret = ['161,09', '1.250,50 TL', '161,09 900,00', ''].map(T.ucretSay);
      const ad = ['Ahmet Yılmaz', 'Burak Demir', 'Cemil Kaya', 'Derya Aslan', 'Emre Şahin'];
      ad.forEach((a, i) => { const no = String(30001 + i); S[no] = { no, ilk: n, son: n, cikti: [{ z: n - 3600e3, b: 'kargo' }], durumlar: [], musteri: a, alici: a, durum: 'Hazırlanıyor', tarih: gun + ' 09:00', urun: i === 0 ? 'Örnek Tezgah Testere' : 'Örnek Pense x2', tutar: i === 0 ? '9.000,00 TL' : '900,00 TL', url: '' }; });
      T.sipKaydetHemen();
      const G = ad.map((a, i) => ({ takip: '609000000' + i, alici: a.toLocaleUpperCase('tr'), sehir: '', tarih: gun, desi: ['1 80', '1 1', '1 1', '1 12', '1 2'][i], ucret: ['', '161,09', '161,09', '', '1.250,00'][i] }));
      G.push({ takip: '6090000099', alici: 'TOPTAN FİRMA', sehir: '', tarih: gun, desi: '17 510' });
      const r = await T.kargoIsle({ firma: 'aras', bas: gun, bit: gun, gonderiler: G, baslik: 'A | B' });
      R.uyari = T.desiUyarilari().uyarilar.map(x => [x.no, x.neden]); R.oz = (r.desi || []).length; R.baslik = T.kargoYukle().okuma.aras.baslik;
      await T.kargoIsle({ firma: 'aras', bas: gun, bit: gun, gonderiler: G }); // ikinci kez bildirim çıkmamalı
      win.setSize(1400, 950); await js("document.querySelector('[data-g=siparis]').click()"); await bekle(1200);
      R.cip = await js("(document.getElementById('spDesiBtn')||{}).innerText"); fs.writeFileSync('/tmp/d1.png', (await win.webContents.capturePage()).toPNG());
      await js("document.getElementById('spDesiBtn').click()"); await bekle(1500); fs.writeFileSync('/tmp/d2.png', (await win.webContents.capturePage()).toPNG());
      await js("document.querySelector('[data-desiok]').click()"); await bekle(900); R.sonra = T.desiUyarilari().uyarilar.length;
      await js("document.getElementById('kDesiE').value='10';document.getElementById('kUcretE').value='2000';document.getElementById('kEsikBtn').click()"); await bekle(900);
      R.esik = T.desiUyarilari().esik; R.sonra2 = T.desiUyarilari().uyarilar.map(x => [x.no, x.neden]);
    } catch (e) { R.hata = e.stack; }
    console.log('SONUC ' + JSON.stringify(R)); app.cikiliyor = true; app.exit(0);
  });
};
