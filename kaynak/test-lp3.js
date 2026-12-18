// Logo yanı paneli: sipariş seçimi, ünvan, kopyalama, Logo fiş tablosu ↔ site toplamı, hesap penceresi, sürüklemede boyut
module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms)), { clipboard } = require('electron');
  win.webContents.once('did-finish-load', async () => {
    const R = {};
    try {
      const T = global.ensarTest, L = require('./app/logo-izle.js');
      T.sipIsle({ no: '23262', musteri: 'Kaan Ahmet Atacar', faturaAd: 'İNOX ON ENDÜSTRİYEL MUTFAK EKİPMANLARI LİMİTED ŞİRKETİ', faturaFark: 'adres', faturaAdres: 'Yuvaköy Mah. 3701. Cad. No:16/G Yenimahalle/Ankara/Türkiye', teslimAdres: 'Uşak Havalimanı Kılcan Mücavir Mah. Merkez / Uşak / Türkiye', ek: { fatura: { ad: 'İNOX ON ENDÜSTRİYEL MUTFAK EKİPMANLARI LİMİTED ŞİRKETİ', adres: 'Yuvaköy Mah. 3701. Cad. No: 16/G İnoxOn Endüstriyel Mutfak', ilce: 'Yenimahalle', il: 'Ankara', tel: '+90 (542) 206 65 20', eposta: 'kaan@ornek.com', vergiNo: '4781233427', vergiDairesi: 'İvedik Vergi Dairesi', tc: '', efatura: 'Evet' }, sevk: { ad: 'VOLKAN KADEM', adres: 'Uşak Havalimanı Kılcan Mücavir Mah. Gazi Bulvarı, Havaalanı Sitesi No:205-A, polis noktasının olduğu kapı', ilce: 'Merkez', il: 'Uşak', tel: '+90 (532) 518 27 17' } }, alici: 'Kaan Ahmet Atacar', il: 'Ankara', telefon: '+90 (542) 000 00 00', odeme: 'Kredi Kartı',
        ref: 'ORDER-26351Oh3EAirscx3614', tarih: '17/12/2026 14:35:27', tutar: '1.505,00 TL', kargoUcret: '155,00', kdvTutar: '148,56', kargoSecili: 'DHL eCommerce', durum: 'Onaylandı', vergiNo: '10000000146', vergiTc: 'tc',
        kalemler: [{ ad: 'STARLINE STL-1006 Köpük Nitril Eldiven 8', adet: 4, stok: 'STL-1006.8', tutar: '818,18' }, { ad: 'STARLINE STL-1006 Köpük Nitril Eldiven 9', adet: 2, stok: 'STL-1006.9', tutar: '409,09' }],
        url: 'https://ensarmakina.myideasoft.com/panel/orders/edit/23262' });
      T.LP.fis = L.fisCoz('SIPARIS-EST23262 -İNOX ON ENDÜSTRİYEL MUTFAK EKİPMANLARI LİMİTED ŞİRKETİ'); T.LP.fisZ = Date.now();
      const sut = ['STOK KODU', 'STOK CİNSİ', 'MİKTAR', 'BİRİM FİYAT', 'BİRİM', 'TUTAR', 'İSK.%', 'İSK2.%', 'İSK3.%', 'KDV', 'KDV DURUMU', 'TOPLAM TUTAR'];
      const fis = (b1, t1, top1) => JSON.stringify({ ms: 380, dugum: 120, kaynak: 'hafiza', sutun: sut, satir: [
        `STL-1006.8;STARLINE STL-1006 KÖPÜK NİTRİL ELDİVEN;4;${b1};ÇİFT;${t1};0,00;0,00;0,00;10;HARIC;${top1}`,
        'STL-1006.9;STARLINE STL-1006 KÖPÜK NİTRİL ELDİVEN;2;204,54545;ÇİFT;409,0900;0,00;0,00;0,00;10;HARIC;450,0000',
        'NA;KARGO GÖNDERİM BEDELİ;1;129,16667;ADET;129,1700;0,00;0,00;0,00;20;HARIC;155,0000', ';;0;0,00000;;0,0000;0,00;0,00;0,00;0;;0,0000'] });
      T.lpEkran('1|0|100|60|1600|1000'); await bekle(1200);
      const W = () => T.LP.pencere, js = c => W().webContents.executeJavaScript(c), foto = async n => fs.writeFileSync('/tmp/' + n + '.png', (await W().webContents.capturePage()).toPNG());
      for (let i = 0; i < 30 && !(await js("!!document.getElementById('akis')").catch(() => false)); i++) await bekle(200);
      await js("localStorage.clear(); localStorage.setItem('lpSekme','\"fat\"')"); await bekle(200);
      T.lpFisSatir(fis('210,00000', '840,0000', '924,0000')); await bekle(800);
      await foto('u1');
      await js("document.querySelector('[data-tur=aciklama]').click()"); await bekle(250); await foto('u2'); await bekle(600);
      await js("document.querySelector('[data-tur=kargo]').click()"); await bekle(700);
      T.lpFisSatir(fis('204,54545', '818,1800', '900,0000')); await bekle(700); await foto('u3');
      await js("document.querySelector('#sek [data-s=cari]').click()"); await bekle(600); await foto('u4');
      await js("document.getElementById('mini').click()"); await bekle(700); await foto('u5'); R.miniBoy = W().getBounds().height;
      await js("document.getElementById('mini').click()"); await bekle(400);
      R.adimlar = await js("[...document.querySelectorAll('.adim')].map(a=>a.className.replace('adim ','')+':'+a.textContent).join(' | ')");
    } catch (e) { R.hata = e.stack; }
    console.log('SONUC ' + JSON.stringify(R)); app.cikiliyor = true; app.exit(0);
  });
};
