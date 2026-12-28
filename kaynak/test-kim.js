// krom57 program tarafı; ENSAR_ANA_KLASOR verilirse kayıt kopyasıyla yalnız paneli dener (yerel)
module.exports = (win, app) => { const fs = require('fs'), path = require('path'), b = ms => new Promise(r => setTimeout(r, ms)), R = {}, H = [], k = process.env.ENSAR_ANA_KLASOR;
  win.webContents.on('console-message', (e, l, m) => { if (l >= 3 || /Uncaught|TypeError/.test(m)) H.push(m.slice(0, 200)); });
  win.webContents.once('did-finish-load', async () => { if (R.b) return; R.b = 1; const J = c => win.webContents.executeJavaScript(c), foto = async a => fs.writeFileSync('/tmp/ui/' + a + '.png', (await win.webContents.capturePage()).toPNG());
    try { win.setContentSize(1536, 816); win.show(); const T = global.ensarTest;
      if (k) { const S = T.sipYukle(), o = JSON.parse(fs.readFileSync(path.join(k, 'siparisler.json'), 'utf8')); for (const x in S) delete S[x]; Object.assign(S, o.siparisler || o); T.sipKaydetHemen(); const KK = T.kargoYukle(), y = JSON.parse(fs.readFileSync(path.join(k, 'kargolar.json'), 'utf8')); for (const t in KK.G) delete KK.G[t]; Object.assign(KK.G, y.G); Object.assign(KK.okuma, y.okuma); }
      else for (let i = 0; i < 200 && !fs.existsSync('/tmp/faz1'); i++) await b(500);
      const t0 = Date.now(), o = T.kargoOzet(); R.ms = Date.now() - t0; const t1 = Date.now(); T.kargoOzet(); R.ms2 = Date.now() - t1; R.eslesmez = o.eslesmez.length; R.degil = o.bizimDegil.length; R.kimBas = o.kimBas;
      win.webContents.once('did-finish-load', () => {}); win.reload(); await b(3500); await J("document.querySelector('.sekme[data-g=ana]').click()"); await b(900); R.ana = await J("(document.querySelector('[data-ai=esz]')||{innerText:'YOK'}).innerText");
      if (o.eslesmez.length) { await J("document.querySelector('[data-aig=esz]').click()"); await b(1200); R.satir = await J("document.querySelectorAll('[data-kimt]').length"); await foto('kim3');
        await J("document.querySelector('[data-kim=degil]').click()"); await b(900); await J("document.querySelector('[data-kim=degil]').click()"); await b(900); R.ozet = await J("(document.querySelector('[data-kimliste]')||{parentElement:{innerText:'YOK'}}).parentElement.innerText"); await foto('kim4'); R.sonra = [T.kargoOzet().eslesmez.length, T.kargoOzet().bizimDegil.length];
        await J("document.querySelector('[data-kim=\"\"]').click()"); await b(600); R.geri = T.kargoOzet().bizimDegil.length; }
    } catch (e) { R.hata = e.stack; } R.konsol = H; console.log('SONUC ' + JSON.stringify(R)); app.cikiliyor = true; app.exit(0); }); };
