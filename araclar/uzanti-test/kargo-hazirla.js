// test verisi: siparisler.json (program) + Aras rapor sayfası, bugüne göre
const fs = require('fs'), path = require('path'), os = require('os');
const pad = n => String(n).padStart(2, '0');
const gun = geri => { const d = new Date(); d.setHours(12, 0, 0, 0); let k = geri; while (k > 0) { d.setDate(d.getDate() - 1); if (d.getDay() !== 0) k--; } return d; };
const z = (d, s) => { const [h, m] = s.split(':'); const x = new Date(d); x.setHours(+h, +m, 0, 0); return +x; };
const tr = d => pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear();
const D0 = gun(0), D1 = gun(1), D2 = gun(2), D3 = gun(3), simdi = Date.now();
const sip = (no, musteri, cikti, durum, ek) => Object.assign({ no, musteri, ilk: cikti, son: simdi, cikti: [{ z: cikti, b: 'Kargo Bilgisini (Ürün Özellikli) Yazdır' }], durumlar: [], durum, url: 'https://127.0.0.1:8443/admin/order?no=' + no + '&durum=' + encodeURIComponent(durum) }, /hazırlan|kargo/i.test(durum) ? { fatura: { z: cikti + 3600000, d: durum, oto: true } } : {}, ek || {});
const S = {
  1101: sip('1101', 'Ayşe Demir', z(D2, '10:00'), 'Hazırlanıyor', { il: 'İzmir' }),
  1102: sip('1102', 'Mert Kaya', z(D2, '16:30'), 'Hazırlanıyor', { alici: 'Ahmet Mert Kaya' }),
  1103: sip('1103', 'Zeynep Arslan', z(D3, '11:00'), 'Kargoya Verildi'),
  1104: sip('1104', 'Emre Çelik', z(D2, '09:30'), 'Hazırlanıyor', { il: 'Ankara' }),
  1105: sip('1105', 'Fatma Şahin', z(D3, '09:00'), 'Hazırlanıyor'),
  1106: sip('1106', 'Hakan Öz', z(D0, '09:00'), 'Onaylandı'),
  1109: sip('1109', 'Oğuzhan Gülcük', z(D2, '11:00'), 'Hazırlanıyor', { alici: 'PROMEC MEKANIK ARGE MÜHENDİSLİK TEKNOLOJİ SANAYİ VE TİCARET ANONİM ŞİRKETİ', il: 'Ankara' }),
  1110: sip('1110', 'Adem Tek', z(D3, '10:30'), 'Kargoya Verildi'),
  1111: sip('1111', 'Emre Önday', z(D2, '13:00'), 'Hazırlanıyor'),
  2001: sip('2001', 'Hasan Yıldız', z(D0, '09:00'), 'Onaylandı', { telefon: '+90 (532) 111 22 33' }),
  2002: { no: '2002', musteri: 'Hasan Yıldız', telefon: '+90 532 111 22 33', durum: 'Onaylandı', kaynak: 'liste', tarih: pad(D0.getDate()) + ' Ara 09:30', cikti: [], durumlar: [], ilk: simdi, son: simdi },
  1107: { no: '1107', musteri: 'Kemal Uçar', durum: 'Kargoya Verildi', kapaliGeldi: true, kaynak: 'liste', tarih: pad(D2.getDate()) + ' Ara 10:00', cikti: [], durumlar: [], ilk: simdi, son: simdi },
  1108: { no: '1108', musteri: 'Selin Aksoy', durum: 'Onaylandı', kaynak: 'liste', tarih: pad(D3.getDate()) + ' Ara 11:00', cikti: [], durumlar: [], ilk: simdi, son: simdi },
};
const k = path.join(os.tmpdir(), 'ensar-test'); fs.rmSync(k, { recursive: true, force: true }); fs.mkdirSync(k, { recursive: true });
fs.writeFileSync(path.join(k, 'siparisler.json'), JSON.stringify(S));
const satirlar = [
  ['6093000000101', 'AYŞE DEMİR', 'İZMİR', D2, null],
  ['6093000000102', 'AHMET MERT KAYA', 'İSTANBUL', D1, null],
  ['6093000000103', 'ZEYNEP ARSLAN', 'BURSA', D3, [D2, '13:36', 'kendisine teslim']],
  ['6093000000104', 'EMRE ÇELİK', 'MUĞLA', D2, null],
  ['6093000000900', 'KC MÜHENDİSLİK MAKİNA ENERJİ SANAYİ VE TİCARET LTD ŞTİ', 'ANKARA', D3, [D2, '10:18', 'KC MÜHENDİSLİK']],
  ['6093000000901', 'ATEL DIŞ TİCARET', 'İSTANBUL', D2, null],
  ['6093000000905', 'OG HIRDAVAT VE ELEKTRONİK SAN. VE TİC. LTD. ŞTİ//OĞUZHAN GÜLCÜK', 'ANKARA', D2, null],
  ['6093000000906', 'PROMEC MEKANIK ARGE MÜHENDİSLİK TEKNOLOJİ SANAYİ VE TİCARET ANONİM ŞİRKETİ', 'ANKARA', D2, null],
  ['6093000000904', 'ADİL DEMİRCİOĞLU', 'İSTANBUL', D0, null], // liste4'te 06 Ara 22:40, Kargoya Verildi
];
const th = t => `<td class="h"><a href="#">${t}</a> <img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="></td>`;
const BAS = ['Sıra', 'Seri', 'İrs.No', 'Ref.No', 'İrs.Tarih', 'Müş.<br>İrs.No', 'MÖK', 'ÖT', 'Çıkış<br>Şubesi', 'Teslimat<br>Şubesi', 'Gönderici Adı', 'Sevk Adresi', 'Alıcı Kodu', 'Alıcı Adı', 'Şehir', 'Adet', 'Desi', 'Tutar<br>(Kdv\'siz)', 'Teslim Alan', 'Teslim<br>Tarihi', 'Teslim<br>Saati', 'Telefon No', 'İade', 'Tahsilatlı<br>Kargo', 'Kargo_Icerik', 'Kargo TakipNo', 'Ağırlık(Kg)', 'Hacim(Dm3)'];
const rapor = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font:9pt Verdana;margin:0} table{border-collapse:collapse} td{border:1px solid #ccc;padding:2px 4px;vertical-align:top} td.h{background:#ddd;font-weight:bold}</style></head><body>
<div style="padding:4px;background:#eee">1 of 1 <input> Find | Next</div>
<table><tr><td style="font-size:12pt;font-weight:bold;width:300px">GÖNDERİLEN KARGOLAR ( TÜMÜ )</td><td>Tarih Aralığı : ${pad(D3.getDate())}.${pad(D3.getMonth() + 1)}.${D3.getFullYear()} - ${D0.getDate()}/${pad(D0.getMonth() + 1)}/${D0.getFullYear()}</td></tr></table>
<table><tr>${BAS.map(th).join('')}</tr>
${satirlar.map((r, i) => `<tr><td>${i + 1}</td><td><a href="#">DETAY</a> CC</td><td>2369${i}5</td><td>01561${i}</td><td>${tr(r[3])}</td><td></td><td></td><td>ÜG</td><td>ERENLER</td><td>MERKEZ</td><td>ENSAR MAKİNA ELETRİK SAN.TİC.LTD.ŞTİ.</td><td>ENSAR MAKİNA ELETRİK SAN.TİC.LTD.ŞTİ.</td><td></td><td>${r[1]}</td><td>${r[2]}</td><td>1</td><td>3</td><td>120,27</td><td>${r[4] ? r[4][2] : ''}</td><td>${r[4] ? tr(r[4][0]) : ''}</td><td>${r[4] ? r[4][1] : ''}</td><td></td><td>HAYIR</td><td>HAYIR</td><td>BELGE-AWDS</td><td>${r[0]}</td><td>1</td><td>3</td></tr>`).join('')}
<tr><td colspan="15" style="text-align:right">Toplamlar :</td><td>${satirlar.length}</td></tr></table></body></html>`;
fs.writeFileSync(__dirname + '/aras-rapor.html', rapor);
fs.writeFileSync(__dirname + '/aras.html', `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Aras</title></head><body style="margin:0"><div style="background:#d00;height:60px;color:#fff">aras</div><div style="display:flex"><div style="width:200px">GÖNDERİ TAKİP<br>Gönderilen Kargolar</div><iframe src="/rapor" style="width:1600px;height:700px;border:0"></iframe></div></body></html>`);
const t2 = d => pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear();
const dhl = [['588833423589', 'ADEM TEK', D3, 'Teslim Edildi', t2(D2) + ' 14:21:57', 'ADEM TEK'], ['851890629624', 'EMRE ÖNDAY', D2, 'Teslim Edilemedi', '-', ''], ['634379940669', 'SAVAŞ SULU', D3, 'Teslim Edildi', t2(D2) + ' 11:51:42', 'SAVAŞ SULU']];
const BH = ['Tarih', 'Fatura Seri No', 'Gönderi No', 'Referans No', 'İrsaliye No', 'Çıkış Şubesi', 'Gönderici Müşteri', 'Alıcı Müşteri', 'Adres', 'Adet/KgDesi', 'Son Durum', 'Teslim Alan', 'Son Devir Açıklama', 'Teslim Tarihi', 'İade Teslim Tarihi'];
const W = [90, 110, 130, 100, 100, 100, 260, 200, 260, 110, 160, 160, 140, 160, 140];
const col = W.map(w => `<col style="width:${w}px">`).join('');
fs.writeFileSync(__dirname + '/dhl.html', `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font:13px sans-serif;margin:0} table{border-collapse:collapse;table-layout:fixed;width:${W.reduce((a, b) => a + b)}px} td,th{padding:8px;border-bottom:1px solid #eee;text-align:left;overflow:hidden}</style></head><body>
<div style="background:#fc0;height:60px">DHL eCommerce Online Şube</div>
<div style="padding:20px"><div><label>Başlangıç Tarihi</label><div><input value="${t2(D3)}"></div></div><div><label>Bitiş Tarihi</label><div><input value="${t2(D0)}"></div></div><button id="listele">Gönderileri Listele</button></div>
<div id="modal" style="position:fixed;top:40px;left:20px;right:20px;bottom:20px;background:#fff;box-shadow:0 0 0 2000px rgba(0,0,0,.3);overflow:hidden"><h3>Gönderi Takip Raporu</h3>
<div id="kay" style="overflow-x:auto;width:100%"><div style="width:max-content"><table><colgroup>${col}</colgroup><thead><tr>${BH.map(h => `<th>${h} ⇅</th>`).join('')}</tr></thead></table>
<table><colgroup>${col}</colgroup><thead style="visibility:collapse"><tr>${BH.map(h => `<th style="height:0;padding:0">${h}</th>`).join('')}</tr></thead><tbody>${dhl.map(r => `<tr><td>${t2(r[2])}</td><td>TB-1024</td><td>${r[0]}</td><td></td><td></td><td>ERENLER</td><td>E**** MA***** ELEKTRİVE HIRDAVAT</td><td>${r[1]}</td><td>Ç****** M** 2**</td><td>1 Adet 2 KgDesi</td><td>${r[3]}</td><td>${r[5]}</td><td></td><td>${r[4]}</td><td>-</td></tr>`).join('')}</tbody></table></div></div>
<div>Sayfada <select><option>10</option></select> kayıt · 3 kayıttan 1 - 3 arası kayıtlar</div></div></body></html>`);
console.log('hazir', tr(D3), tr(D0));
