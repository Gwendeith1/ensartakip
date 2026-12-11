// Havale çift kayıt / silinen havale / adres-ad testi + destek fiş, telefon, ürün geldi
module.exports = (win, app) => { const fs=require('fs'),path=require('path'),os=require('os'); win.setSize(1500,950);
  const K=path.join(os.tmpdir(),'ensar-test'); fs.rmSync(K,{recursive:true,force:true}); fs.mkdirSync(K,{recursive:true});
  const z=Date.now(), gun=86400000;
  const sip={
    '22877':{no:'22877',musteri:'Oktay Kılıç',hesap:'Oktay Kılıç',urun:'BOSCH GSB 185-LI',tutar:'7.100,00 TL',ilk:z-gun,cikti:[],durumlar:[],durum:'Onay Bekliyor',odeme:'Havale/EFT',havale:{durum:'bekliyor',z:z-gun},son:z},
    '23100':{no:'23100',musteri:'Kaplıca Mahallesi Mimar Sinan Caddesi No 7 Terzili Çay Evi Pxstorm',hesap:'Kaplıca Mahallesi Mimar Sinan Caddesi No 7 Terzili Çay Evi Pxstorm',alici:'Ahmet Terzi',urun:'Matkap',tutar:'2.700,00 TL',ilk:z,cikti:[],durumlar:[],durum:'Onay Bekliyor',odeme:'Havale/EFT',havale:{durum:'bekliyor',z},son:z},
    '23200':{no:'23200',musteri:'Veli Can',hesap:'Veli Can',urun:'Pense',tutar:'500,00 TL',ilk:z,cikti:[],durumlar:[],durum:'Onay Bekliyor',odeme:'Havale/EFT',havale:{durum:'bekliyor',z},son:z,telefon:'0532 111 2233'},
    '23300':{no:'23300',musteri:'Ayşe Kaya',telefon:'0533 444 5566',urun:'Makita şarjlı vidalama',tutar:'3.000,00 TL',ilk:z,cikti:[],durumlar:[],durum:'Teslim Edildi',son:z}};
  fs.writeFileSync(path.join(K,'siparisler.json'), JSON.stringify(sip));
  const v={surum:2,kz:Date.now()+9e9,gorevler:[],notlar:[],pano:[],resimler:[],kisayollar:[],destek:[],ayar:{}};
  v.havaleler=[
    {id:'elle',kimden:'Oktay Kılıç',tutar:7100,aciklama:'BOSCH GSB 185-LI Şarjlı Matkap',beklenen:'',odemeler:[],olusturma:z-4*gun,gecmis:[]},
    {id:'oto1',kimden:'Oktay Kılıç',tutar:7100,aciklama:'EnsarShop siparişi',beklenen:'',odemeler:[],olusturma:z-3600e3,gecmis:[],sipNo:'22877'},
    {id:'oto2',kimden:'Kaplıca Mahallesi Mimar Sinan Caddesi No 7 Terzili Çay Evi Pxstorm',tutar:2700,aciklama:'EnsarShop siparişi',beklenen:'',odemeler:[],olusturma:z-3000e3,gecmis:[],sipNo:'23100'}];
  fs.writeFileSync(path.join(K,'ensar-is-takip.json'), JSON.stringify(v));
  const hatalar=[]; win.webContents.on('console-message',(e,l,m)=>{ if(l>=2 && !m.includes('Security Warning')) hatalar.push(m.slice(0,300)); });
  const S={}; let tur=0;
  win.webContents.on('did-finish-load', async () => { tur++; const bk=ms=>new Promise(r=>setTimeout(r,ms)); const J=s=>win.webContents.executeJavaScript(s);
    const foto = async ad => fs.writeFileSync('/tmp/tst/hd-'+ad+'.png',(await win.webContents.capturePage()).toPNG());
    const hv = () => J(`JSON.parse(localStorage.getItem('ensar_isler_v2')).havaleler.map(h=>[h.kimden,h.tutar,h.sipNo||'-',h.aciklama].join(' | '))`);
    const tus = (k,o={}) => J(`document.dispatchEvent(new KeyboardEvent('keydown',Object.assign({key:${JSON.stringify(k)},bubbles:true},${JSON.stringify(o)})))`);
    const yaz = (sel,val) => J(`(()=>{ const e=document.querySelector(${JSON.stringify(sel)}); e.focus(); e.value=${JSON.stringify(val)}; e.dispatchEvent(new Event('input',{bubbles:true})); })()`);
    try{ await bk(2500); await J(`document.querySelectorAll('.bld .x').forEach(x=>x.click())`);
      if(tur===1){
        S.havale1 = await hv();
        await J(`document.querySelector('.sekme[data-g=havale]').click()`); await bk(400); await foto('havale');
        // 23200 havalesini sil
        await J(`(()=>{ const r=[...document.querySelectorAll('.havale-satir')].find(x=>x.textContent.includes('Veli Can')); r.querySelector('[data-hv=duzen],[title*="Düzenle"],.btn:last-child').click(); })()`); await bk(300);
        S.duzenAcik = await J(`document.getElementById('havalePerde').classList.contains('acik')`);
        await J(`document.getElementById('hdSil').click()`); await bk(300);
        S.silinen = await J(`JSON.parse(localStorage.getItem('ensar_isler_v2')).ayar.havaleSilinen`);
        // destek: fiş + telefon + ürün gelecek
        await J(`document.querySelector('.sekme[data-g=destek]').click()`); await bk(300);
        await J(`document.getElementById('dKanal').value='magaza'; document.getElementById('dKanal').dispatchEvent(new Event('change'))`);
        await yaz('#dMusteri','Hasan Usta'); await yaz('#dAciklama','Taşlama kömür bitti'); await yaz('#dFis','4471'); await yaz('#dTel','0544 777 8899');
        await J(`document.getElementById('dUrunBekle').click()`); await J(`document.getElementById('dEkle').click()`); await bk(300);
        // EnsarShop siparişinden telefon gelsin
        await J(`document.getElementById('dKanal').value='ensarshop'; document.getElementById('dKanal').dispatchEvent(new Event('change'))`); await yaz('#dSipNo','23300'); await bk(100); S.otoTel = await J(`document.getElementById('dTel').value`);
        await yaz('#dAciklama','Vida başı kırık'); await J(`document.getElementById('dEkle').click()`); await bk(300);
        S.satir = await J(`[...document.querySelectorAll('.ds-satir')].map(x=>x.innerText.replace(/\\s+/g,' ').trim())`);
        S.filtre = await J(`[...document.querySelectorAll('[data-df]')].map(x=>x.textContent).join(' | ')`);
        await J(`document.querySelector('[data-df=urun]').click()`); await bk(200); S.urunListe = await J(`document.querySelectorAll('.ds-satir').length`);
        await foto('destek');
        await J(`document.querySelector('[data-da=geldi]').click()`); await bk(300);
        const d = await J(`JSON.parse(localStorage.getItem('ensar_isler_v2')).destek.find(x=>x.fis==='4471')`); S.geldi = [d.urunDurum, d.takip, d.takipSaat, d.durum, d.kanal, d.telefon].join(' | ');
        S.toast = await J(`(document.querySelector('.toast')||{}).innerText||''`);
        await J(`document.querySelector('[data-df=tumu]').click()`); await bk(200);
        await yaz('#ara','4471'); await bk(300); S.araFis = await J(`document.querySelectorAll('.ds-satir').length`);
        await yaz('#ara','05447778899'); await bk(300); S.araTel = await J(`document.querySelectorAll('.ds-satir').length`);
        await yaz('#ara',''); await bk(200);
        await tus('f',{ctrlKey:true}); await bk(150); await yaz('#aramaGiris','hasan usta'); await bk(150);
        S.ctrlF = await J(`document.querySelector('.arama-oge.sec').innerText.replace(/\\s+/g,' ')`); await foto('ctrlf');
        await tus('Escape'); await bk(100);
        await tus('f',{ctrlKey:true}); await bk(150); await yaz('#aramaGiris','4471'); await bk(150);
        S.ctrlFfis = await J(`(document.querySelector('.arama-oge.sec')||{}).innerText||'yok'`); await tus('Escape');
        // modal alanları
        await J(`document.querySelector('.ds-satir [data-da=duzen]').click()`); await bk(300);
        S.modal = await J(`['dsFis','dsTel'].map(i=>document.getElementById(i).value).concat([document.querySelector('#dsUrunC .sec').textContent])`); await foto('modal');
        await J(`document.querySelectorAll('.perde.acik [data-kapat]').forEach(x=>x.click())`); await bk(200);
        S.csv = await J(`(()=>{ return 1; })()`);
        // yeniden aç: silinen geri gelmemeli
        win.webContents.reload(); return;
      }
      S.havale2 = await hv();
      await J(`document.querySelector('.sekme[data-g=havale]').click()`); await bk(400); await foto('havale2');
      S.gecmisElle = await J(`JSON.parse(localStorage.getItem('ensar_isler_v2')).havaleler.find(h=>h.id==='elle').gecmis.map(x=>x.m)`);
    } catch(e){ S.HATA=String(e&&e.stack||e); }
    S.hatalar=hatalar; console.log('SONUC', JSON.stringify(S,null,1)); app.cikiliyor=true; app.exit(0); }); };
