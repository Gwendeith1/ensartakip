const puppeteer=require('puppeteer-core'); const UZ=process.argv[2]; const b2=ms=>new Promise(r=>setTimeout(r,ms));
const et = p => p.evaluate(()=>[...document.querySelectorAll('.ensar-etiket')].map(e=>{ const r=e.closest('tr,[role=row]'); return (r?r.innerText.match(/\d{5}/)[0]:'?')+': '+e.innerText.replace(/\s+/g,' '); }));
const rz = p => p.evaluate(()=>{ const k=document.getElementById('ensar-asistan-rozet'); return k? k.shadowRoot.querySelector('.m').innerText.replace(/\n/g,' | ') : 'YOK'; });
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:false,pipe:true,enableExtensions:[UZ],args:['--no-sandbox','--ignore-certificate-errors','--window-size=1450,900']});
  const p=await b.newPage(); await p.setViewport({width:1420,height:800}); const S={};
  await p.goto('https://127.0.0.1:8443/admin/order?no=22909'); await b2(3000); await p.click('#kargo'); await b2(1500);
  for (const u of ['admin/orders','liste2','liste3']) { await p.goto('https://127.0.0.1:8443/'+u); await b2(4500); S[u] = {et: await et(p), rozet: await rz(p)}; await p.screenshot({path:'/tmp/tst/199-'+u.replace('/','-')+'.png'}); }
  console.log('KROM', JSON.stringify(S,null,1)); await b.close();
})().catch(e=>{ console.log('KROM HATA',e.message); });
