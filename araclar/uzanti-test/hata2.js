const puppeteer=require('puppeteer-core'), fs=require('fs'); const b2=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{ const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--ignore-certificate-errors']});
 const p=await b.newPage(); await p.setViewport({width:1420,height:800}); const log=[]; p.on('console',m=>log.push(m.text())); p.on('pageerror',e=>log.push('ERR '+e.message));
 await p.goto('https://127.0.0.1:8443/'+process.argv[2]); await b2(800);
 const kod=fs.readFileSync('/home/claude/ensartakip/kaynak/uzanti/icerik.js','utf8');
 await p.evaluate(k=>{ window.chrome={runtime:{id:'x',getManifest:()=>({version:'t'}),lastError:null,sendMessage:(m,cb)=>{ console.log('MSG '+JSON.stringify(m).slice(0,300)); cb({ok:true,veri:{}}); }}}; try{ (0,eval)(k); }catch(e){ console.log('EVAL HATA '+e.message); } }, kod);
 await b2(3000);
 console.log(log.join('\n')); console.log('ETIKET', await p.evaluate(()=>document.querySelectorAll('.ensar-etiket').length)); await b.close(); })();
