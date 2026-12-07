const puppeteer=require('puppeteer-core'); const UZ=process.argv[2]; const b2=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:false,pipe:true,enableExtensions:[UZ],args:['--no-sandbox','--ignore-certificate-errors']});
  await b2(1500); const sw = (await b.targets()).find(t=>t.type()==='service_worker'); const id = sw.url().split('/')[2];
  const pp = await b.newPage(); await pp.goto(`chrome-extension://${id}/pencere.html`); await b2(1000);
  const r = await pp.evaluate(async()=>{ const o={}; try{ const x=await fetch('http://127.0.0.1:47321/durum'); o.fetch=x.status+' '+await x.text(); }catch(e){ o.fetch='HATA '+e.message; }
    o.msg = await new Promise(r=>chrome.runtime.sendMessage({yol:'/durum'}, x=>r(JSON.stringify(x)+' '+(chrome.runtime.lastError?chrome.runtime.lastError.message:'')))); return o; });
  console.log('KROM', JSON.stringify(r)); await b.close();
})();
