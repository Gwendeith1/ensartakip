// 2.7.5: kuruş farkı panel görünümü (uydurma veri)
module.exports = (win, app) => { const fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms)), R = {};
  win.webContents.once('did-finish-load', async () => { try { const T = global.ensarTest, n = Date.now(), S = T.sipYukle(); for (const k in S) delete S[k];
    S[99001] = { no: '99001', ilk: n, son: n, cikti: [], durumlar: [], durum: 'Onaylandı', tarih: '24/12/2026 10:11:00', musteri: 'Ali Deneme', faturaAd: 'Ali Deneme', tutar: '505,00 TL', kargoUcret: '155,00', firmaSecili: 'aras', kargoSecili: 'Aras', kalemler: [{ ad: 'ÖRNEK UÇ', adet: 1, stok: 'X1', tutar: '291,67 TL' }] };
    const v = k => ({ sutun: ['STOK KODU', 'STOK CİNSİ', 'MİKTAR', 'BİRİM FİYAT', 'BİRİM', 'TUTAR', 'KDV', 'KDV DURUMU', 'TOPLAM TUTAR'], satir: ['X1;ÖRNEK UÇ;1;291,66667;ADET;291,6700;20;HARIC;350,0000', 'NA;KARGO GÖNDERİM BEDELİ;1;129,16667;ADET;129,1700;20;HARIC;' + k] });
    const LP = T.LP; LP.on = true; LP.r = { x: 0, y: 0, width: 1920, height: 1000 }; LP.gizliBuTur = false; LP.fis = { cari: 'EST99001', ad: 'ALİ DENEME' };
    const ver = k => { LP.fis = { cari: 'EST99001', ad: 'ALİ DENEME' }; LP.fisZ = Date.now(); LP.fisVeri = v(k); T.lpGonder(); }; T.lpGoster(); await bekle(1500);
    const js = c => LP.pencere.webContents.executeJavaScript(c), foto = async a => fs.writeFileSync('/tmp/' + a + '.png', (await LP.pencere.webContents.capturePage()).toPNG());
    await js("mini=false;sekme='fat'"); for (const [a, k] of [['k1', '154,9900'], ['k2', '155,0000'], ['k3', '160,0000']]) { ver(k); await bekle(500); R[a] = await js("(document.querySelector('.top')||{}).className+' | '+((document.querySelector('.top .sn')||{}).innerText||'').replace(/\\n/g,' / ')+' | '+(document.querySelector('[data-tur=kargo]')||{dataset:{}}).dataset.kop"); await foto(a); }
    ver('154,9900'); await js("mini=true"); ver('154,9900'); await js('ciz(D)'); await bekle(600); R.mini = await js("document.getElementById('bar').innerText"); await foto('k4');
    } catch (e) { R.hata = e.stack; } console.log('SONUC ' + JSON.stringify(R)); app.cikiliyor = true; app.exit(0); }); };
