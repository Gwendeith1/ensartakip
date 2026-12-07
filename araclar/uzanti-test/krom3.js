const puppeteer=require('puppeteer-core'), fs=require('fs'); const UZ=process.argv[2]; const b2=ms=>new Promise(r=>setTimeout(r,ms));
const rozet = p => p.evaluate(()=>{ const k=document.getElementById('ensar-asistan-rozet'); if(!k) return 'YOK'; return k.shadowRoot.querySelector('.m').innerText.replace(/\n/g,' | '); });
const modal = p => p.evaluate(()=>{ const k=document.getElementById('ensar-asistan-rozet'); const m=k&&k.shadowRoot.querySelector('.perde'); return m? m.innerText.split('\n')[0] : null; });
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:false,pipe:true,enableExtensions:[UZ],args:['--no-sandbox','--ignore-certificate-errors']});
  const p=await b.newPage(); const S={};
  await p.goto('https://127.0.0.1:8443/admin/order?no=22900'); await b2(3500);
  await p.click('#kargo'); await b2(1500); S.kapaliRozet = await rozet(p); S.basildi1 = await p.evaluate(()=>window.__basildi);
  await p.click('#kargo'); await b2(800); S.kapaliModal = await modal(p); S.basildi2 = await p.evaluate(()=>window.__basildi);
  fs.writeFileSync('/tmp/faz1','1'); console.log('FAZ1 bitti');
  for(let i=0;i<60 && !fs.existsSync('/tmp/faz2');i++) await b2(1000);
  await p.reload(); await b2(4000); S.acikRozet = await rozet(p);
  await p.goto('https://127.0.0.1:8443/admin/order?no=22901'); await b2(3500);
  S.okunmayanTest = 'atlandi';
  await p.setContent('<div><b>Sipariş Durumu</b> Onaylandı</div><button>Kargo Bilgisini Yazdır</button>'); 
  console.log('KROM', JSON.stringify(S,null,1)); await b.close();
})().catch(e=>{ console.log('KROM HATA',e.message); process.exit(1); });
