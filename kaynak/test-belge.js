module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.on('console-message', (e, l, m) => { if (l >= 2) console.log('KONSOL', m); });
  win.webContents.once('did-finish-load', async () => {
    try {
      const T = global.ensarTest, S = T.sipYukle(), n = Date.now();
      S['23209'] = { no: '23209', ilk: n, cikti: [], durumlar: [], musteri: 'Deneme Müşteri', alici: 'Deneme Müşteri', urun: 'KNIPEX 8603180 Cobra Pense', tutar: '2.345,50 TL', telefon: '+90 555 000 00 00', durum: 'Hazırlanıyor', tarih: new Date(n).toLocaleDateString('tr-TR') + ' 10:20', kargoUcret: 150, kdvTutar: 365.92, firmaGirili: 'Aras Kargo', odeme: 'Havale/EFT',
        kalemler: [{ ad: 'KNIPEX 86 03 180 Pense Anahtar 180 mm', adet: 1, stok: 'KNP.8603180', tutar: 1329.58 }, { ad: 'WERA 05073661001 Tornavida Seti', adet: 2, stok: 'WR.073661', tutar: 500 }],
        ek: { sevk: { ad: 'Deneme Müşteri', tel: '+90 555 000 00 00', eposta: 'deneme@ornek.com', adres: 'Örnek Mah. Deneme Sok. No:5 D:3', ilce: 'Kadıköy', il: 'İstanbul' }, fatura: { ad: 'DENEME YAPI LTD. ŞTİ.', vergiNo: '1234567890', vergiDairesi: 'Göztepe', adres: 'Örnek Mah.', ilce: 'Kadıköy', il: 'İstanbul' } } };
      T.sipKaydetHemen(); await bekle(1500);
      win.setSize(1600, 1000); await bekle(400);
      const js = c => win.webContents.executeJavaScript(c);
      await js(`document.querySelector('[data-g=siparis]').click()`); await bekle(1200);
      await js(`document.querySelector('.sp-satir[data-no="23209"] [data-belge]').click()`); await bekle(900);
      fs.writeFileSync('/tmp/belge1.png', (await win.webContents.capturePage()).toPNG());
      const sonuc = {};
      for (const t of ['kargo', 'odeme', 'mailorder', 'haftalik', 'serbest']) {
        await js(`document.querySelector('[data-bt="${t}"]').click()`); await bekle(700);
        sonuc[t] = await js(`(()=>{const d=document.getElementById('belgeOn').contentDocument; return (d.querySelector('h1')||{innerText:'(başlıksız)'}).innerText+' | '+d.body.innerText.length})()`);
        fs.writeFileSync('/tmp/belge-' + t + '.html', await js(`ensarBelge.html()`)); await js(`window.ensar.pdfKaydet({html:ensarBelge.html(), ad:'b-${t}.pdf', alt:'Ensar Makina San. ve Tic. Ltd. Şti.'})`);
      }
      await js(`document.querySelector('[data-bt="siparis"]').click()`); await bekle(500);
      fs.writeFileSync('/tmp/belge-siparis.html', await js(`ensarBelge.html()`));
      await js(`document.querySelector('[data-bk="ucret"]').click()`); await bekle(500);
      sonuc.ucretsiz = await js(`!/₺/.test(ensarBelge.html())`);
      await js(`document.querySelector('[data-bt="kargo"]').click()`); await bekle(400);
      await js(`(()=>{const t=document.querySelector('[data-bf="adres"]'); t.value='Yeni Mah. Yeni Cad. No:9'; t.dispatchEvent(new Event('input',{bubbles:true}));})()`); await bekle(600);
      fs.writeFileSync('/tmp/belge2.png', (await win.webContents.capturePage()).toPNG());
      sonuc.pdf = await js(`window.ensar.pdfKaydet({html:ensarBelge.html(), ad:'test-belge.pdf', alt:'x'})`);
      console.log('SONUC ' + JSON.stringify(sonuc));
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0);
  });
};
