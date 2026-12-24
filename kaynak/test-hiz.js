// 2.2: sahte Logo okuyucusuyla tepki süresi: sekme değişimi, başka programa geçiş, Cari Kart aç/kapat (uydurma veri)
module.exports = (win, app) => { const fs = require('fs'), b2 = ms => new Promise(r => setTimeout(r, ms)), R = {}; win.webContents.once('did-finish-load', async () => { try { const T = global.ensarTest, X = require('/home/claude/ensartakip/araclar/logo-form-test.js'), LP = T.LP, n = Date.now(), S = T.sipYukle(); for (const k in S) delete S[k];
  S[99001] = Object.assign({ ilk: n, son: n, cikti: [], durumlar: [], tarih: '24/12/2026 10:11:00', ref: 'ORDER-1', durum: 'Onaylandı' }, X.s, { faturaFark: '' }); T.ayar.gelistirici = true; T.ayar.logoPanelOfs = { sag: 10, ust: 380 };
  const D = { on: true, sekme: 'genel', sayfa: '1', cari: false }, say = {}; let mesgul = Promise.resolve();
  global.ensarSahteOkuyucu = (k, cb) => { say[k] = (say[k] || 0) + 1; mesgul = mesgul.then(() => b2(k === 'iz' ? 1 : k === 'form' ? 25 : 90)).then(() => cb(k === 'iz' ? { iz: D.sekme + D.sayfa, sayfa: D.sayfa, odak: '1', cari: D.cari ? '77' : '0', on: (D.on ? '1' : '0') + '|0|0|0|1920|1000' }
    : k === 'form' ? (D.sayfa !== '1' ? { form: true, yok: true } : { form: true, ms: 25, yol: 'pencere', ogeler: X.ust.concat(X.alt, X[D.sekme]) }) : k === 'cari' ? { cari: true, ms: 25, ogeler: X.c } : D.sayfa !== '1' ? { s: 5, yok: true, ms: 5 } : Object.assign({ s: 5, ms: 90 }, X.v))); };
  T.LIZ.sonW = ['x Logo Asistan'];
  const bek = async (f, ad) => { const t = Date.now(); while (Date.now() - t < 5000) { if (f()) { R[ad] = Date.now() - t; return; } await b2(10); } R[ad] = 'OLMADI'; }, adlar = () => T.GEL.kutu.map(k => k.ad);
  await bek(() => LP.on && adlar().includes('Bakiye'), 'ilkAcilis'); await b2(1500); fs.writeFileSync('/tmp/h1.png', (await T.GEL.pen.webContents.capturePage()).toPNG());
  D.sekme = 'detay'; await bek(() => !adlar().includes('Bakiye'), 'eskiSilindi'); await bek(() => adlar().includes('Açıklama'), 'yeniGeldi'); await b2(600);
  D.on = false; await bek(() => !T.GEL.pen.isVisible() && !LP.pencere.isVisible(), 'baskaProgram'); await b2(500); D.on = true; await bek(() => T.GEL.pen.isVisible() && LP.pencere.isVisible(), 'geriDonus'); await b2(700);
  D.cari = true; await bek(() => adlar().includes('Cari kodu'), 'cariAcildi'); D.cari = false; await bek(() => !adlar().includes('Cari kodu'), 'cariKapandi'); await b2(600);
  D.sayfa = '2'; await bek(() => !T.GEL.kutu.length && !LP.form, 'baskaSekme'); D.sayfa = '1'; D.sekme = 'genel'; await bek(() => adlar().includes('Bakiye'), 'fiseDonus');
  const s0 = Object.assign({}, say); let gon = 0; const eski = LP.gonderZ; await b2(5000); for (const k in say) R['5sn_' + k] = say[k] - (s0[k] || 0); R.panelYenileme = LP.gonderZ !== eski; R.no = T.LP.form && T.LP.form.no;
  } catch (e) { R.hata = e.stack; } console.log('SONUC ' + JSON.stringify(R)); app.cikiliyor = true; app.exit(0); }); };
