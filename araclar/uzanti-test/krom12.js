const puppeteer=require('puppeteer-core'), fs=require('fs'); const UZ=process.argv[2]; const b2=ms=>new Promise(r=>setTimeout(r,ms));
const rz = p => p.evaluate(()=>{ const k=document.getElementById('ensar-asistan-rozet'); return k? k.shadowRoot.querySelector('.m').innerText.replace(/\n/g,' | ') : 'YOK'; });
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:false,pipe:true,enableExtensions:[UZ],args:['--no-sandbox','--ignore-certificate-errors']});
  const p=await b.newPage(); await p.setViewport({width:1400,height:850}); const S={};
  await p.goto('https://127.0.0.1:8443/admin/orders'); await b2(4500);
  S.liste = await p.evaluate(()=>[...document.querySelectorAll('.ensar-etiket')].map(e=>e.innerText.replace(/\s+/g,' '))); S.listeRozet = await rz(p);
  await p.goto('https://127.0.0.1:8443/admin/order?no=22905&durum=Hazırlanıyor'); await b2(3500); S.detay = await rz(p);
  await p.screenshot({path:'/tmp/tst/205-kargo-detay.png'});
  const id=(await b.targets()).find(t=>t.type()==='service_worker').url().split('/')[2];
  const pp=await b.newPage(); await pp.goto(`chrome-extension://${id}/pencere.html`); await b2(2500); S.pencere = await pp.evaluate(()=>document.getElementById('kargoK').hidden?'gizli':document.getElementById('kargoK').innerText.replace(/\n/g,' | '));
  fs.writeFileSync('/tmp/faz1','1'); console.log('KROM', JSON.stringify(S,null,1)); await b.close();
})().catch(e=>{ console.log('KROM HATA',e.message); fs.writeFileSync('/tmp/faz1','1'); });
