// 2.11 siparişe not: program tarafı. Tek başına: Logo paneli + Siparişler listesi; krom54 ile: uzantıdan gelen kayıt
module.exports = (win, app) => {
  const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms));
  win.webContents.once('did-finish-load', async () => {
    const R = {};
    try {
      const T = global.ensarTest;
      if (process.env.ENSAR_NOT_TEK) {
        const bg = new Date(), t = String(bg.getDate()).padStart(2, '0') + '/' + String(bg.getMonth() + 1).padStart(2, '0') + '/' + bg.getFullYear() + ' 09:41:05';
        for (const n of ['2301', '2302', '2303']) T.sipIsle({ no: n, musteri: 'Deneme Kişi ' + n, tarih: t, tutar: '2.150,00 TL', kargoUcret: '155,00', durum: 'Onaylandı', kargoSecili: 'Aras Kargo', url: 'https://ornek.myideasoft.com/panel/orders/edit/' + n });
        const js = c => win.webContents.executeJavaScript(c), sip = () => T.sipYukle()['2302'];
        await js("window.ensar.siparisIsaret('2302','not','Adres değişecek, yeni adresi <b>sor</b>')"); R.z = !!sip().notZ;
        T.lpSonGorulen('2302'); T.lpEkran('1|0|100|60|1600|1000'); await bekle(1500);
        const W = () => T.LP.pencere, pj = c => W().webContents.executeJavaScript(c), foto = async (w, n) => fs.writeFileSync('/tmp/' + n + '.png', (await w.webContents.capturePage()).toPNG());
        await pj('localStorage.clear()'); await bekle(500); const met = "(()=>{const n=document.getElementById('notb');return n.hidden?'':n.innerText.replace(/\\n+/g,' | ')})()";
        R.panel = await pj(met); await foto(W(), 'np1'); await pj("document.getElementById('mini').click()"); await bekle(900); R.mini = await pj(met); R.boy = W().getBounds().height; await foto(W(), 'np2');
        await pj("document.querySelector('#notb [data-notok]').click()"); await bekle(900); R.ok = !!sip().notOk; R.kalkti = await pj(met) === ''; R.boy2 = W().getBounds().height;
        await pj("document.querySelector('[data-buyut]').click()"); await bekle(700); R.gecmis = await pj("(document.querySelector('.ic [data-notok]')||{parentNode:{innerText:''}}).parentNode.innerText"); await foto(W(), 'np3');
        await pj("document.querySelector('.ic [data-notok]').click()"); await bekle(700); R.geri = await pj(met) !== '';
        T.lpSonGorulen('2303'); T.lpEkran('1|0|100|60|1600|1000'); await bekle(1200); R.baska = await pj(met) === '';
        await js("(()=>{const b=document.querySelector('#sekmeSiparis');b.hidden=false;b.click()})()"); await bekle(1200);
        R.prog = await js("[document.querySelectorAll('.sp-not.acik').length, document.querySelectorAll('[data-notyaz]').length, !!document.querySelector('[data-fl=notlu]')]"); await foto(win, 'np4');
        await js("document.querySelector('[data-fl=notlu]').click()"); await bekle(600); R.suz = await js("document.querySelectorAll('[data-notduz]').length+'/'+document.querySelectorAll('[data-notyaz]').length");
        await js("document.querySelector('[data-notok]').click()"); await bekle(600); R.progOk = !!sip().notOk;
        await js("window.ensar.siparisIsaret('2302','not','Yeni not')"); R.degisince = !sip().notOk; await js("window.ensar.siparisIsaret('2302','not','')"); R.sil = sip().not === undefined;
        R.eski = !!T.sipIsle({ no: '99', tarih: '01/01/2024 10:00:00', tur: 'not', not: 'eski' }).not;
      } else { for (let i = 0; i < 130 && !fs.existsSync('/tmp/faz1'); i++) await bekle(1000); R.kayit = Object.values(T.sipYukle()).filter(s => s.not !== undefined).map(s => [s.no, s.not, s.notOk]); }
    } catch (e) { R.hata = e.stack; }
    console.log('SONUC ' + JSON.stringify(R)); app.cikiliyor = true; app.exit(0);
  });
};
