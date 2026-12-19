module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.on('console-message', (e, l, m) => { if (l >= 2 && !/Security/.test(m)) console.log('KONSOL', m); });
  win.webContents.once('did-finish-load', async () => {
    try {
      const T = global.ensarTest, S = T.sipYukle(), n = Date.now();
      S['23209'] = { no: '23209', ilk: n, cikti: [], durumlar: [], musteri: 'Deneme Müşteri', alici: 'Deneme Müşteri', urun: 'x', tutar: '2.345,50 TL', telefon: '+90 555 000 00 00', durum: 'Hazırlanıyor', tarih: new Date(n).toLocaleDateString('tr-TR') + ' 10:20', kargoUcret: 150, kdvTutar: 365.92, firmaGirili: 'DHL', odeme: 'Havale/EFT',
        kalemler: [{ ad: 'KNIPEX 86 03 180 Pense Anahtar 180 mm', adet: 1, stok: 'KNP.8603180', tutar: 1329.58 }, { ad: 'WERA 05073661001 Tornavida Seti', adet: 2, stok: 'WR.073661', tutar: 500 }],
        ek: { sevk: { ad: 'Hülya GÜNGÖR', tel: '+90 505 896 07 22', adres: 'Deniz Sokak, Bizim TÖYKO Sitesi, Gül Adası, No.8', ilce: 'Didim', il: 'Aydın' }, fatura: { ad: 'DENEME YAPI LTD. ŞTİ.', vergiNo: '1234567890', vergiDairesi: 'Göztepe' } } };
      T.sipKaydetHemen(); await bekle(1500); win.setSize(1600, 1000); await bekle(300);
      const js = c => win.webContents.executeJavaScript(c);
      await js(`ensarBelge.veri().kisayollar.push({id:'t1', grup:'IBAN', metin:'Alıcı: ENSAR MAKİNA LTD ŞTİ.\\nIBAN: TR00 0000 0000 0000 0000 0000 00'}); 1`).catch(()=>{});
      const set = (k,v) => js(`(()=>{const t=document.querySelector('[data-bf="${k}"]'); t.value=${JSON.stringify(v)}; t.dispatchEvent(new Event('input',{bubbles:true}));})()`);
      const res = async ad => { const b64 = await js(`ensarBelge.resim().then(b=>b.arrayBuffer()).then(a=>{let s='';const u=new Uint8Array(a);for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)})`); fs.writeFileSync('/tmp/t-'+ad+'.png', Buffer.from(b64,'base64')); };
      const ikisi = async ad => { await js(`ensarBelge.gorunum('a4')`); await bekle(300); await res(ad+'-a4'); await js(`ensarBelge.gorunum('tel')`); await bekle(300); await res(ad+'-tel'); await js(`ensarBelge.gorunum('a4')`); };
      await js(`ensarBelge.ac('siparis',{no:'23209'})`); await bekle(500);
      await js(`(()=>{const s=document.querySelector('[data-bb]'); s.value='Güncellenmiş sipariş'; s.dispatchEvent(new Event('input',{bubbles:true}));})()`); await set('oncekiTutar','1900'); await bekle(300);
      await ikisi('siparis');
      await js(`ensarBelge.ac('odeme',{no:'23209'})`); await bekle(500); await set('durum','Bekleniyor'); await set('aciklama','23209 Deneme'); await bekle(300); await ikisi('odeme');
      await js(`ensarBelge.ac('kargo',{no:'23209'})`); await bekle(500); await set('parca','1'); await bekle(300); await ikisi('kargo');
      await js(`document.querySelector('[data-bk="a6"]').click()`); await bekle(400); await res('kargo-a6');
      await js(`window.ensar.pdfKaydet({html:ensarBelge.html(), ad:'a6.pdf', alt:'x'})`);
      await js(`ensarBelge.ac('mailorder',{no:'23209'})`); await bekle(400); await set('tutar','2345.5'); await bekle(300); await ikisi('mail');
      await js(`ensarBelge.ac('haftalik',{bos:true})`); await bekle(400); await ikisi('haftalik');
      console.log('SONUC tamam');
    } catch (e) { console.log('TEST HATA', e.stack); }
    app.cikiliyor = true; app.exit(0);
  });
};
