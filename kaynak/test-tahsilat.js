// 2.8: Ziraat tahsilatı paneli (uydurma veri)
module.exports = (win, app) => { const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms)), R = {};
  win.webContents.once('did-finish-load', async () => { try { const X = require('/home/claude/ensartakip/araclar/logo-tahsilat-test.js'), T = global.ensarTest, n = Date.now(), S = T.sipYukle(); for (const k in S) delete S[k];
    const d0 = new Date(n - 86400000), gun = [d0.getDate(), d0.getMonth() + 1].map(x => String(x).padStart(2, '0')).join('.') + '.' + d0.getFullYear(), bug = [new Date(n).getDate(), new Date(n).getMonth() + 1].map(x => String(x).padStart(2, '0')).join('.') + '.' + new Date(n).getFullYear();
    T.ayar.virmanBas = '2020-01-01';
    for (const no of ['99001', '99002']) S[no] = { no, ref: 'ORDER-1', ilk: n, son: n, cikti: [], durumlar: [], durum: 'Onaylandı', tarih: gun.replace(/\./g, '/') + ' 13:00:00', musteri: no === '99001' ? 'Ali Deneme' : 'Veli Örnek', tutar: '675,00 TL', kargoUcret: '155,00', firmaSecili: 'aras' };
    let cevap = null, sur = 7, istek = 0; global.ensarSahteOkuyucu = (k, cb) => { if (k === 'tahsilat') istek++; setTimeout(() => cb(k === 'tahsilat' ? cevap : { s: sur, yok: true, ms: 5 }), 20); };
    const LP = T.LP; LP.on = true; LP.r = { x: 0, y: 0, width: 1920, height: 1000 }; LP.gizliBuTur = false; const fis = () => { LP.fis = { cari: 'EST99001', ad: 'ALİ DENEME' }; LP.fisZ = Date.now(); }; fis(); T.lpGoster(); await bekle(1500);
    const js = c => LP.pencere.webContents.executeJavaScript(c), foto = async a => fs.writeFileSync('/tmp/' + a + '.png', (await LP.pencere.webContents.capturePage()).toPNG());
    const ana = '|| Esbi || Logo Asistan', w = async (...b) => { T.LIZ.sonW = [...b, ana]; for (let i = 0; i < 4; i++) { fis(); T.lzKanca(T.LIZ.sonW); await bekle(700); } };
    const B = 'ZİRAAT BANKASI POS HESABI-ENSARSHOP', bar = () => js("document.querySelector('#bar .is').innerText+' ['+[...document.querySelectorAll('#bar button.k')].map(b=>b.innerText+(b.dataset.kop?'='+b.dataset.kop:'')).join()+']'");
    await js("mini=true;ciz(D)"); R.once = await bar();
    cevap = { form: X.form(bug), kart: null, dugme: [['[F4] Yazdır', 0]] }; await w('Cari Tahsilat Formu', 'Kredi Bilgileri'); R.bugun = await bar(); await foto('t1');
    cevap = { form: X.form(gun), kart: null }; await w('Cari Tahsilat Formu', 'Kredi Bilgileri'); R.tarihOk = await bar();
    cevap = { form: X.form(gun), kart: X.kart('0,00', '', '', '') }; await w('Kredi Kartı Tahsilatı', 'Cari Tahsilat Formu'); R.bos = await bar();
    cevap = { form: X.form(gun), kart: X.kart('657', B, '', '') }; await w('Kredi Kartı Tahsilatı', 'Cari Tahsilat Formu'); R.yanlis = await bar(); await js("mini=false;ciz(D)"); await bekle(500); await foto('t2');
    cevap = { form: X.form(gun), kart: X.kart('675', B, 'TEK', 'ENSARSHOP') }; await w('Kredi Kartı Tahsilatı', 'Cari Tahsilat Formu'); await foto('t3'); await js("mini=true;ciz(D)"); R.dogru = await bar();
    cevap = { form: X.form(gun), kart: null }; await w('Cari Tahsilat Formu'); R.form2 = await bar();
    await w(); R.kapandi = await bar(); R.bekleyen1 = T.virmanListe().bekleyen.map(x => x.no); await bekle(300); await foto('t4');
    await js("document.querySelector('#bar [data-vir]').click()"); await bekle(900); R.sonra = await bar(); R.bekleyen2 = T.virmanListe().bekleyen.map(x => x.no); R.virman = !!S['99001'].virman;
    await js("mini=false;ciz(D);document.querySelector('[data-vir=\"0\"]').click()"); await bekle(600); R.geri = !!S['99001'].virman;
    cevap = { form: X.form(gun, 'EST99002', 'VELİ ÖRNEK'), kart: null }; await w('Cari Tahsilat Formu'); await js("mini=true;ciz(D)"); R.baska = await bar();
    // gerçek Logo'da kaydedince Kaydet kapanır, Yazdır açılır: hepsi doğruyken kendiliğinden işaretlenir; yanlış tarihte işaretlenmez
    const F2 = [['[F4] Yazdır', 0], ['[F2] Kaydet', 1]], K2 = [['[F4] Yazdır', 1], ['[F2] Kaydet', 0]], kay = async (g, t) => { delete S['99001'].virman; cevap = { form: X.form(g), kart: X.kart(t, B, 'TEK', 'ENSARSHOP'), dugme: F2 }; await w('Kredi Kartı Tahsilatı', 'Cari Tahsilat Formu'); cevap = { form: X.form(g), kart: null, dugme: F2 }; await w('Cari Tahsilat Formu'); const once = !!S['99001'].virman; cevap = { form: X.form(g), kart: null, dugme: K2 }; await w('UYARI', 'Cari Tahsilat Formu'); return [once, S['99001'].virman && S['99001'].virman.oto]; };
    await w(); R.yanlisTarih = await kay(bug, '675'); await w(); R.yanlisTutar = await kay(gun, '657'); await w(); R.otoDogru = await kay(gun, '675');
    R.istek = istek;
    } catch (e) { R.hata = e.stack; } console.log('SONUC ' + JSON.stringify(R, null, 1)); app.cikiliyor = true; app.exit(0); }); };
