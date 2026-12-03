module.exports = (win, app) => {
  const fs = require('fs'), path = require('path');
  setTimeout(() => {
    const yol = path.join(app.getPath('userData'), 'arayuz', 'index.html');
    let surum = '?'; try { surum = /content="([\d.]+)"/.exec(fs.readFileSync(yol,'utf8'))[1]; } catch(e){}
    console.log('YAMA ' + JSON.stringify({ yamaVar: fs.existsSync(yol), url: win.webContents.getURL().slice(-45), yamaSurum: surum }));
    app.exit(0);
  }, 5000);
};
