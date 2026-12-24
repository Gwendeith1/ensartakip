// 2.0: eski sipariş süzgeci + arşiv, virman, kargo kârı, sıradaki, "numara doğru", API yalnız elle, geliştirici modu (sahte veri)
module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms)), R = {};
  win.webContents.once('did-finish-load', async () => {
    try { const T = global.ensarTest, n = Date.now(), G = (g = 0) => new Date(n - g * 864e5).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
      T.ayar.gelistirici = false; T.ayar.virmanBas = new Date(n - 5 * 864e5).toISOString().slice(0, 10); T.ayar.arsivEski = []; T.ayar.sipGun = 30; T.ayar.api = {};
      const js = c => win.webContents.executeJavaScript(c).catch(() => { throw new Error('JS: ' + c); }), foto = async a => fs.writeFileSync('/tmp/' + a + '.png', (await win.webContents.capturePage()).toPNG());
      const S = T.sipYukle(); for (const k in S) delete S[k];
      // arşiv: 2 eski (biri çıktılı → kalır), 1 kapalı 200 günlük
      const y = (no, o) => Object.assign({ no: String(no), ilk: n, son: n, cikti: [], durumlar: [], url: 'https://x.myideasoft.com/panel/orders/edit/' + no }, o);
      const V = { 1362: y(1362, { tarih: '11.11.22 15:25', durum: 'Onay Bekliyor', havale: { durum: 'bekliyor' } }), 1400: y(1400, { tarih: '12.11.22 15:25', durum: 'Onaylandı', cikti: [{ z: n, b: 'kargo' }] }), 900: y(900, { tarih: G(200) + ' 10:00', ilk: n - 200 * 864e5, durum: 'Teslim Edildi' }), 40001: y(40001, { tarih: G(0) + ' 10:00', durum: 'Onaylandı' }) };
      R.arsiv = [T.sipArsivle(V), Object.keys(V), T.ayar.arsivEski];
      // liste: 2 haneli yıl eski, bugünkü yeni
      const l = T.sipListeIsle([{ no: '2224', tarih: '09.01.23 23:07', durum: 'Onay Bekliyor', musteri: 'Eski Müşteri', odeme: 'Havale' }, { no: '40010', ref: 'ORDER-26351Aa', tarih: G(0) + ' 09:10', tutar: '1.250,00 TL', durum: 'Onaylandı', musteri: 'Ali Veli' }, { no: '40011', ref: 'ORDER-26351Bb', tarih: G(20) + ' 09:10', tutar: '900,00 TL', durum: 'Onaylandı', musteri: 'Can Tan' }]);
      R.liste = [l['2224'], !!S['2224'], !!S['40010']]; R.sayfa = [T.sipIsle({ no: '6608', tur: 'gorus', tarih: '01/10/2023 00:33:10', durum: 'Onay Bekliyor' }), !!S['6608']];
      T.sipIsle({ no: '6608', tur: 'cikti', buton: 'Kargo', tarih: '01/10/2023 00:33:10', durum: 'Onaylandı' }); R.ciktiAlinca = !!S['6608']; delete S['6608'];
      R.virman = T.virmanListe().bekleyen.map(x => x.no);
      // kargo
      const K = T.kargoYukle(); K.G = {}; K.ogren = {}; const ad = ['Ahmet Yılmaz', 'Burak Demir', 'Cemil Kaya'];
      ad.forEach((a, i) => { S[40020 + i] = y(40020 + i, { musteri: a, alici: a, telefon: '0532 000 00 0' + i, durum: 'Hazırlanıyor', cikti: [{ z: n - 36e5, b: 'kargo' }], fatura: { z: n - 3e6, el: true }, tarih: G(0) + ' 09:00', kargoUcret: ['189,00', '90,00', '150,00'][i], urun: 'Örnek ürün ' + i }); });
      S[40030] = y(40030, { musteri: 'KUZEY AYDINLATMA', alici: 'KUZEY AYDINLATMA', durum: 'Kargoya Verildi', takipGirili: '6090000050', firmaGirili: 'Aras Kargo', tarih: G(0) + ' 09:00', cikti: [{ z: n - 36e5, b: 'kargo' }], fatura: { z: n - 3e6, el: true } });
      const g = ad.map((a, i) => ({ takip: '609000001' + i, alici: a, sehir: '', tarih: G(0), desi: '1 2', ucret: ['101,50', '161,09', '120,00'][i] })).concat([{ takip: '6090000050', alici: 'SELİM BALCI', sehir: '', tarih: G(0), desi: '1 1', ucret: '99' }]);
      for (let i = 0; i < 6; i++) g.push({ takip: '60900002' + i + '0', alici: 'TOPTAN ' + i, sehir: '', tarih: G(1), desi: '1 2', ucret: '100,00' });
      let o = await T.kargoIsle({ firma: 'aras', bas: G(3), bit: G(0), gonderiler: g });
      R.gir = o.girilecek; R.uyari = o.takipUyari; R.sira = T.siraBilgi('40020'); const m = T.kargoMaliyet(30); R.mal = [m.n, m.alinan, m.odenen, m.fark, m.zarar]; R.pahali = T.desiUyarilari().uyarilar.map(x => [x.no, x.neden]);
      T.sipIsle({ no: '40030', tur: 'takipDogru' }); T.kargoUygula(); R.dogru = [S[40030].takipUyari, S[40030].kargo && S[40030].kargo.takip, Object.keys(K.ogren.ad || {}).length]; o = T.kargoOzet(); R.uyariSonra = o.takipUyari;
      R.durum = T.sistemDurum().esleme; T.sipKaydetHemen();
      // arayüz
      win.setSize(1440, 960); win.webContents.reload(); await new Promise(r => win.webContents.once('did-finish-load', r)); await bekle(2500);
      await js("window.__h=[];window.onerror=(m)=>{window.__h.push(m)};document.querySelector('[data-g=siparis]').click()"); await bekle(1200); await foto('v1');
      await js("document.getElementById('spVirmanBtn').click()"); await bekle(800); await foto('v2'); await js("document.querySelector('[data-vr]').click()"); await bekle(900); R.virmanSonra = T.virmanListe().bekleyen.length + '/' + T.virmanListe().girilen.length; await js("document.querySelector('#virmanPerde [data-kapat]').click()");
      await js("ensarV2.maliyetAc()"); await bekle(700); await foto('v3'); await js("document.querySelector('#maliyetPerde [data-kapat]').click()");
      await js("document.getElementById('gelBtn').click()"); await bekle(700); await js("document.getElementById('gelAnahtar').click()"); await bekle(500); T.sipListeIsle([{ no: '40010', tarih: G(0) + ' 09:10', durum: 'Onaylandı', musteri: 'Ali Veli' }]); T.sipIsle({ no: '40010', tur: 'cikti', buton: 'Kargo bilgisi' }); await bekle(600); R.gel = [T.ayar.gelistirici, T.GEL.l.length]; await foto('v4');
      // Logo üstü işaret penceresi
      T.LP.on = true; T.LP.r = { x: 50, y: 50, width: 900, height: 600 }; T.gelLogo('cari', [{ ad: 'Tck No', deger: '1', x: 200, y: 200, w: 140, h: 24 }, { ad: 'Vergi No', deger: '(boş)', x: 200, y: 260, w: 140, h: 24, tur: 'bos' }]); await bekle(1500); T.gelLogo('fis', [{ ad: 'Fiş satırları', deger: '2 satır', x: 80, y: 320, w: 800, h: 200, tur: 'tablo' }]); await bekle(700);
      R.pen = !!(T.GEL.pen && T.GEL.pen.isVisible()); fs.writeFileSync('/tmp/v5.png', (await T.GEL.pen.webContents.capturePage()).toPNG()); T.gelAyarla(false); R.kapali = [T.GEL.pen, T.GEL.l.length]; T.LP.on = false;
      await js("document.querySelector('#gelPerde [data-kapat]').click()"); R.mesaj = await js("ensarV2.kargoMesaj({no:'1',alici:'AYŞE KAYA',kargo:{firma:'dhl',takip:'77'}},'yolda')"); R.jsHata = await js('window.__h');
      await js("spFiltreTest=0;[...document.querySelectorAll('[data-fl=kesle]')][0].click()"); await bekle(700); await foto('v6');
    } catch (e) { R.hata = e.stack; }
    console.log('SONUC ' + JSON.stringify(R, null, 1)); app.cikiliyor = true; app.exit(0);
  });
};
