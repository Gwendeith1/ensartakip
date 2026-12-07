const puppeteer=require('puppeteer-core'), fs=require('fs'); const UZ='/tmp/uzk'; const b2=ms=>new Promise(r=>setTimeout(r,ms));
const L=m=>fs.appendFileSync('/tmp/k9.log', new Date().toISOString().slice(11,19)+' '+m+'\n');
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:false,pipe:true,enableExtensions:[UZ],args:['--no-sandbox','--ignore-certificate-errors'],protocolTimeout:15000});
  await b2(1500); let sw=(await b.targets()).find(t=>t.type()==='service_worker'); const id=sw.url().split('/')[2]; L('id '+id);
  const swV = async()=>{ const t=(await b.targets()).find(t=>t.type()==='service_worker' && t.url().includes(id)); if(!t) return 'sw yok'; const w=await t.worker(); return await Promise.race([w.evaluate(()=>chrome.runtime.getManifest().version), b2(4000).then(()=>'zamanasimi')]); };
  L('once '+await swV());
  const m=JSON.parse(fs.readFileSync(UZ+'/manifest.json')); m.version='1.5.1'; fs.writeFileSync(UZ+'/manifest.json', JSON.stringify(m)); L('disk 1.5.1 yazildi');
  for(let i=0;i<10;i++){ await b2(10000); let v; try{ v=await swV(); }catch(e){ v='hata '+e.message; } L('t+'+(i+1)*10+'s '+v); if(v==='1.5.1') break; }
  await b.close(); L('bitti');
})().catch(e=>{ L('HATA '+e.message); process.exit(1); });
