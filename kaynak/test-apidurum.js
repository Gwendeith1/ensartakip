// IdeaSoft'ta elle Teslim Edildi yapılmış sipariş: Aras sayfasından doğrulama (sessiz) ve API listesi durumu günceller
module.exports = (win, app) => {
  const http = require('http');
  win.webContents.once('did-finish-load', async () => {
    const R = {};
    const sv = http.createServer((q, r) => {
      r.setHeader('Content-Type', 'application/json');
      if (q.url.startsWith('/oauth/v2/token')) return r.end(JSON.stringify({ access_token: 't', refresh_token: 'r2', expires_in: 86400 }));
      const m = /\/admin-api\/orders\/(\d+)/.exec(q.url);
      if (m) return r.end(JSON.stringify({ id: +m[1], status: 'delivered', customerFirstname: 'Alaattin', customerSurname: 'Yakın', finalAmount: 500, orderItems: [] }));
      r.end('[]');
    }).listen(8770);
    try {
      const T = global.ensarTest;
      Object.assign(T.apiAyar(), { clientId: 'x', clientSecret: 'y', magaza: 'test.myideasoft.com', refresh: 'r', acik: true });
      T.sipIsle({ no: '23167', musteri: 'Alaattin Yakın', durum: 'Kargoya Verildi' });
      T.sipIsle({ no: '23168', musteri: 'Güray Yıldız', durum: 'Kargoya Verildi' });
      T.LP.son = '99999';
      const v = await T.sipUrlIsle({ no: '23167', dogrula: true, sessiz: true, zorla: true });
      R.dogrula = { durum: T.sipYukle()['23167'].durum, apiDegisti: v && v.apiDegisti, panelSon: T.LP.son };
      R.liste = T.apiFirmaIsle([{ id: 23168, status: 'delivered', shippingCompanyName: 'Aras Kargo' }]);
      R.liste23168 = T.sipYukle()['23168'].durum;
      T.sipIsle({ no: '23209', hesap: 'Ali İzci', durum: 'Hazırlanıyor' });
      T.apiFirmaIsle([{ id: 23209, status: 'being_prepared', shippingAddress: { firstname: 'Ali', surname: 'İzci', location: { name: 'İstanbul' } }, billingAddress: { firstname: 'Ali', surname: 'İzci', companyName: 'AGT KAFETERYA VE GIDA İŞLETMECİLİĞİ TİCARET LİMİTED ŞİRKETİ' } }]);
      const s9 = T.sipYukle()['23209']; R.adlar = { alici: s9.alici, il: s9.il, faturaAd: s9.faturaAd };
    } catch (e) { R.hata = e.stack; }
    sv.close(); console.log('SONUC ' + JSON.stringify(R)); app.cikiliyor = true; app.exit(0);
  });
};
