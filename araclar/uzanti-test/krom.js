const puppeteer=require('puppeteer-core'); const UZ=process.argv[2];
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:false,pipe:true,enableExtensions:[UZ],args:['--no-sandbox','--ignore-certificate-errors','--window-size=1300,900']});
  const p=await b.newPage(); await p.setViewport({width:1280,height:850});
  const log=[]; p.on('console',m=>log.push(m.text()));
  await p.goto('https://127.0.0.1:8443/admin/order/22884',{waitUntil:'load'});
  await new Promise(r=>setTimeout(r,4000));
  const rozet1=await p.evaluate(()=>{ const k=document.getElementById('ensar-asistan-rozet'); return k? k.shadowRoot.querySelector('.m').innerText : 'YOK'; });
  await p.screenshot({path:'/tmp/tst/180-krom-once.png'});
  await p.click('#kargo'); await new Promise(r=>setTimeout(r,1500));
  const rozet2=await p.evaluate(()=>{ const k=document.getElementById('ensar-asistan-rozet'); return k? k.shadowRoot.querySelector('.m').innerText : 'YOK'; });
  await p.screenshot({path:'/tmp/tst/181-krom-cikti.png'});
  await p.click('#menu'); await new Promise(r=>setTimeout(r,3500));
  const rozet3=await p.evaluate(()=>{ const k=document.getElementById('ensar-asistan-rozet'); return k? k.shadowRoot.querySelector('.m').innerText : 'YOK'; });
  await p.screenshot({path:'/tmp/tst/182-krom-fatura.png'});
  // ilgisiz site: rozet olmamalı
  const p2=await b.newPage(); await p2.setContent('<h1>Başka bir site</h1><p>Ref No: X</p>'); 
  console.log('KROM', JSON.stringify({rozet1,rozet2,rozet3,log}));
  await b.close();
})().catch(e=>{ console.log('KROM HATA',e.message); process.exit(1); });
