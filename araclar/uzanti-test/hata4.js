const puppeteer=require('puppeteer-core'), fs=require('fs'); const b2=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{ const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--ignore-certificate-errors']});
 const p=await b.newPage(); await p.setViewport({width:1420,height:800}); p.setDefaultTimeout(8000);
 await p.goto('https://127.0.0.1:8443/admin/orders'); await b2(800);
 const k=fs.readFileSync('/home/claude/ensartakip/kaynak/uzanti/icerik.js','utf8');
 const parca=k.slice(k.indexOf('  const TR ='), k.indexOf('  const ETK ='));
 console.log('parca uzunluk', parca.length, parca.slice(0,120));
 try { const r=await p.evaluate(src=>{ const kucuk=t=>String(t||'').toLocaleLowerCase('tr'), temiz=t=>String(t||'').replace(/\s+/g,' ').trim(); const t0=Date.now(); eval(src+'; window.__L = listeTablosu(); window.__S = listeSatirlari(window.__L);'); return {ms:Date.now()-t0, n: window.__S.length, o: window.__S.map(x=>x.o)}; }, parca); console.log(JSON.stringify(r)); } catch(e){ console.log('HATA', e.message); }
 await b.close(); process.exit(0); })();
