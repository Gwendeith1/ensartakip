const puppeteer=require('puppeteer-core'); const UZ=process.argv[2]; const b2=ms=>new Promise(r=>setTimeout(r,ms));
const rozet = p => p.evaluate(()=>{ const k=document.getElementById('ensar-asistan-rozet'); if(!k) return 'YOK'; const r=k.shadowRoot.querySelector('.r'); return (r.classList.contains('uyari')?'[KIRMIZI] ':'')+k.shadowRoot.querySelector('.m').innerText.replace(/\n/g,' | '); });
const modal = p => p.evaluate(()=>{ const k=document.getElementById('ensar-asistan-rozet'); const m=k&&k.shadowRoot.querySelector('.perde'); return m? m.innerText.replace(/\n+/g,' | ') : null; });
const tikla = (p, sec) => p.evaluate(s=>{ const k=document.getElementById('ensar-asistan-rozet'); k.shadowRoot.querySelector(s).click(); }, sec);
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:false,pipe:true,enableExtensions:[UZ],args:['--no-sandbox','--ignore-certificate-errors','--window-size=1300,900']});
  const p=await b.newPage(); await p.setViewport({width:1280,height:850}); const S={};
  await p.goto('https://127.0.0.1:8443/admin/order?no=22884'); await b2(4000);
  S.acilis = await rozet(p); await p.screenshot({path:'/tmp/tst/190-kirmizi-rozet.png'});
  await p.click('#kargo'); await b2(800);
  S.modal1 = await modal(p); S.basildi1 = await p.evaluate(()=>window.__basildi);
  await p.screenshot({path:'/tmp/tst/191-cift-cikti.png'});
  await tikla(p,'.vaz'); await b2(500); S.modalKapandi = (await modal(p))===null;
  await p.click('#kargo'); await b2(600); await tikla(p,'.yine'); await b2(1500);
  S.basildi2 = await p.evaluate(()=>window.__basildi); S.sonra = await rozet(p);
  await p.evaluate(()=>[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Fatura Çıktısı')).click()); await b2(800);
  S.faturaCiktisiModal = await modal(p);
  // yeni sipariş: ilk çıktıda uyarı olmamalı
  await p.goto('https://127.0.0.1:8443/admin/order?no=22890'); await b2(3500);
  await p.click('#kargo'); await b2(1200); S.yeniModal = await modal(p); S.yeniBasildi = await p.evaluate(()=>window.__basildi); S.yeniRozet = await rozet(p);
  console.log('KROM', JSON.stringify(S, null, 1)); await b.close();
})().catch(e=>{ console.log('KROM HATA',e.message); process.exit(1); });
