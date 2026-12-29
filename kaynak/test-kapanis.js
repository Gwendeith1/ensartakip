// 2.15.1: pencere yokken yeniden açma ve Logo paneli açıkken kapanış ('Object has been destroyed')
module.exports = (win, app) => { const { BrowserWindow } = require('electron'), b = ms => new Promise(r => setTimeout(r, ms)), R = {}, H = [];
  process.prependListener('uncaughtException', e => H.push(String(e.message)));
  win.webContents.once('did-finish-load', async () => { try { const T = global.ensarTest; await b(1000);
    win.destroy(); await b(300); app.emit('second-instance', {}, []); await b(2500); R.yenidenAcildi = BrowserWindow.getAllWindows().some(w => !w.isDestroyed() && w.isVisible() && w.getBounds().width > 800);
    T.sipYukle()['99001'] = { no: '99001', ilk: Date.now(), son: Date.now(), cikti: [], durumlar: [], musteri: 'Kapanış Deneme' };
    T.lpEkran('1|0|0|0|1500|900'); await b(800); R.panel = BrowserWindow.getAllWindows().length; } catch (e) { R.hata = e.stack; } R.hatalar = H; console.log('SONUC ' + JSON.stringify(R));
    const z = Date.now(); app.on('will-quit', () => console.log('KAPANDI will-quit', Date.now() - z)); process.on('exit', () => console.log('CIKTI', Date.now() - z, 'hata', H.length));
    setInterval(() => { try { global.ensarTest.lpEkran('1|0|0|0|1500|900'); } catch (e) {} }, 40); setTimeout(() => app.emit('second-instance', {}, []), 150); setTimeout(() => console.log('HÂLÂ AÇIK', BrowserWindow.getAllWindows().length), 6000); app.quit(); }); };
