// 2.10: stok takibi uçtan uca (sahte site). ENSAR_STOK_TABAN=http://127.0.0.1:9311
module.exports = (win, app) => { const http = require('http'), fs = require('fs'), bekle = ms => new Promise(r => setTimeout(r, ms)), R = {}; const D = { a: 0, b: 5, c: 'bozuk' }; let ist = 0;
  const say = (ad, n) => n === 'bozuk' ? '<h1>Bakım</h1>' : `<h1>${ad}</h1><div class="product-stock-info"><span>${n ? 'Stokta Var' : 'Stokta Yok'}</span></div>` + (n ? `<input type="text" id="qty-input" data-selector="qty" data-stockamount='${n}' value="1">` : '<a class="remind-me-button">Gelince Haber Ver</a>');
  const sv = http.createServer((q, r) => { ist++; const k = q.url.split('/').pop().split('?')[0]; if (!(k in D)) { r.writeHead(404); return r.end('yok'); } r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); r.end(say('ÖRNEK ' + k.toUpperCase(), D[k])); }); sv.listen(9311);
  const B = [], cl = console.log; console.log = (...a) => { if (a[0] === 'BILDIRIM' || a[0] === 'DIS-AC') B.push(a.join(' ')); cl(...a); };
  win.webContents.once('did-finish-load', async () => { try { const T = global.ensarTest; await bekle(2500); const js = c => win.webContents.executeJavaScript(c), foto = async a => fs.writeFileSync('/tmp/' + a + '.png', (await win.webContents.capturePage()).toPNG());
    win.setSize(1300, 860); R.dugme = await js("!document.getElementById('stokBtn').hidden"); await js("document.getElementById('stokBtn').click()"); await bekle(500);
    await js("document.getElementById('stokLink').value='https://ensarshop.com/urun/a?AppLanguageCode=tr\\nhttps://www.ensarshop.com/urun/b\\nhttps://www.ensarshop.com/urun/c\\nhttps://www.ensarshop.com/urun/yok\\nhttps://baska.com/x';document.getElementById('stokEkleBtn').click()"); await bekle(1800);
    R.mesaj = await js("document.getElementById('stokMesaj').innerText"); R.tablo = await js("[...document.querySelectorAll('#stokIc tbody tr')].map(t=>t.innerText.replace(/\\s+/g,' '))"); await foto('s1'); R.eklemeBildirimi = B.length;
    const S = T.stokYukle(), a = S.l.find(x => /\/a$/.test(x.url)); await js("document.querySelector('[data-g=ana]').click()");
    // saat: gece ve pazar değil; süresi dolmadan bakma
    const g = h => { const d = new Date(); d.setHours(h, 0, 0, 0); return d.getTime() + 864e5; }; ist = 0; R.gece = T.stokZamanla(g(3)); S.son = g(9); R.erken = T.stokZamanla(g(10)); D.a = 12; await T.stokZamanla(g(13)); R.oglen = ist; await bekle(300);
    R.bildirim = B.slice(); R.stok = [a.stok, a.yeni]; R.rozet = await js("document.getElementById('stokSay').textContent"); await T.stokBak(); R.tekrarBildirim = B.length;
    T.protokolIsle(['ensarasistan://stokac/stok-' + a.id]); R.ac = B[B.length - 1]; win.webContents.send('bildirim-tik', 'stok-' + a.id); await bekle(700); await foto('s2'); R.acildi = await js("!document.getElementById('sayfaStok').hidden"); R.goruldu = T.stokYukle().l.some(x => x.yeni);
    // site bozuk / kapalı: stok değişmez, gelince yanlış bildirim yok
    D.a = 'bozuk'; const n = B.length; await T.stokBak(); R.bozuk = [a.stok, a.hata]; sv.close(); sv.closeAllConnections(); const son = S.son; await T.stokBak(); R.kapali = [a.stok, a.hata, S.son === son, B.length === n];
    await js("document.querySelector('[data-stsil]').click()"); await bekle(400); R.silince = T.stokYukle().l.length; R.dosya = JSON.parse(fs.readFileSync(require('path').join(process.env.ENSAR_KLASOR || '/tmp/ensar-test', 'stok-takip.json'), 'utf8')).l.length;
    } catch (e) { R.hata = e.stack; } cl('SONUC ' + JSON.stringify(R, null, 1)); app.cikiliyor = true; app.exit(0); }); };
