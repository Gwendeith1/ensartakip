const puppeteer=require('puppeteer-core'); const UZ=process.argv[2]; const b2=ms=>new Promise(r=>setTimeout(r,ms));
const rozet = p => p.evaluate(()=>{ const k=document.getElementById('ensar-asistan-rozet'); return k? k.shadowRoot.querySelector('.m').innerText.replace(/\n/g,' | ') : 'YOK'; });
const etiketler = p => p.evaluate(()=>[...document.querySelectorAll('tbody tr')].map(tr=>tr.children[1].innerText.replace(/\s+/g,' ')+(tr.style.boxShadow?' [SARI]':'')));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:false,pipe:true,enableExtensions:[UZ],args:['--no-sandbox','--ignore-certificate-errors','--window-size=1400,900']});
  const p=await b.newPage(); await p.setViewport({width:1380,height:800}); const S={};
  await p.goto('https://127.0.0.1:8443/admin/orders'); await b2(4000);
  S.liste1 = await etiketler(p); S.rozet1 = await rozet(p);
  await p.goto('https://127.0.0.1:8443/admin/order?no=22909'); await b2(3500);
  await p.click('#kargo'); await b2(1500); S.detay = await rozet(p);
  await p.goto('https://127.0.0.1:8443/admin/orders'); await b2(4000);
  S.liste2 = await etiketler(p); S.rozet2 = await rozet(p);
  await p.screenshot({path:'/tmp/tst/195-liste.png'});
  console.log('KROM', JSON.stringify(S,null,1)); await b.close();
})().catch(e=>{ console.log('KROM HATA',e.message); process.exit(1); });
