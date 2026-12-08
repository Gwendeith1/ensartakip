const fs=require('fs');
const K=JSON.parse(fs.readFileSync(process.argv[2]+'/kargolar.json')), S0=JSON.parse(fs.readFileSync(process.argv[2]+'/siparisler.json'));
// kullanım: node kargo-dogruluk.js <kayıt klasörü kopyası> [eski.js yeni.js]  — IdeaSoft'a girilen takip numaralarını gizleyip tahmini gerçekle kıyaslar
for (const ad of (process.argv.length > 3 ? process.argv.slice(3) : ['../../kaynak/kargo-esle.js'])) {
  const KE=require(require('path').resolve(__dirname, ad));
  const test=Object.values(S0).filter(s=>s.takipGirili && K.G[s.takipGirili]);
  let dogru=0, yanlis=0, emin_yanlis=0, yok=0, eminD=0; const det=[];
  for (const t of test) {
    const S=JSON.parse(JSON.stringify(S0));
    // tüm takipGirili'leri gizle (gerçek hayatta girilmeden önceki durum), onayları kaldır
    for (const s of Object.values(S)) { delete s.takipGirili; delete s.firmaGirili; if (s.kargo) delete s.kargo; delete s.kargoRed; }
    const r=KE.esle(S,K.G,Date.parse('2026-12-08T12:00:00+03:00'))[t.no];
    if(!r){yok++; det.push(t.no+':yok'); continue;}
    if(r.takip===t.takipGirili){dogru++; if(r.emin) eminD++;} else {yanlis++; if(r.emin) emin_yanlis++; det.push(t.no+':yanlis'+(r.emin?'(emin)':''));}
  }
  console.log(ad, {test:test.length, dogru, eminDogru:eminD, yanlis, emin_yanlis, yok}, det.join(' '));
}
