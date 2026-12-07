const puppeteer=require('puppeteer-core'), fs=require('fs'); const UZ=process.argv[2]; const b2=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:false,pipe:true,enableExtensions:[UZ],args:['--no-sandbox','--ignore-certificate-errors']});
  const p=await b.newPage(); const S={};
  await p.goto('https://127.0.0.1:8443/admin/order?no=22909'); await b2(3500); await p.click('#kargo'); await b2(1500);
  const sw = (await b.targets()).find(t=>t.type()==='service_worker'); const id = sw.url().split('/')[2];
  const pp = await b.newPage(); await pp.setViewport({width:340,height:560});
  await pp.goto(`chrome-extension://${id}/pencere.html`); await b2(4000);
  S.kapali = await pp.evaluate(()=>document.body.innerText.replace(/\n+/g,' | ')); await pp.screenshot({path:'/tmp/tst/197-pencere-kapali.png'});
  fs.writeFileSync('/tmp/faz1','1'); for(let i=0;i<40 && !fs.existsSync('/tmp/faz2');i++) await b2(1000); await b2(2500);
  await pp.reload(); await b2(4000);
  S.acik = await pp.evaluate(()=>document.body.innerText.replace(/\n+/g,' | ')); await pp.screenshot({path:'/tmp/tst/198-pencere-acik.png'});
  S.rozet = await sw.evaluate ? 'x' : '';
  console.log('KROM', JSON.stringify(S,null,1)); await b.close();
})().catch(e=>{ console.log('KROM HATA',e.message); process.exit(1); });
