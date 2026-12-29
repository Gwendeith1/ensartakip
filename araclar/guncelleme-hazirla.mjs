// Ensar İş Takip - güncelleme paketi hazırlama aracı
// Kullanım:
//   node araclar/guncelleme-hazirla.mjs --notlar araclar/notlar.json [--kurulum dist/Ensar-Is-Takip-Kurulum-X.exe]
// Seçenekler (test için): --kaynak <klasör> --cikis <klasör> --taban <URL>
//
// notlar.json örneği:
//   [ {"tip":"yeni","metin":"..."}, {"tip":"iyilesti","metin":"..."}, {"tip":"duzeltme","metin":"..."} ]
//
// Sürüm numarası kaynak/app/index.html içindeki <meta name="ensar-surum"> etiketinden,
// program sürümü kaynak/package.json içindeki "version" alanından okunur.
// Program sürümü yükseldiyse (main.js / preload.js değiştiyse) --kurulum ile yeni kurulum dosyası verilmelidir.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = {};
for (let i = 2; i < process.argv.length; i++) { const a = process.argv[i]; if (a.startsWith('--')) arg[a.slice(2)] = process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[++i] : true; }

const kaynak = path.resolve(arg.kaynak || path.join(kok, 'kaynak'));
const cikis = path.resolve(arg.cikis || path.join(kok, 'guncelleme'));
const taban = (arg.taban || 'https://raw.githubusercontent.com/Gwendeith1/ensartakip/main/guncelleme/').replace(/\/?$/, '/');
const hata = m => { console.error('HATA: ' + m); process.exit(1); };
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const bugun = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const kars = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };

const index = fs.readFileSync(path.join(kaynak, 'app', 'index.html'), 'utf8');
const hizli = fs.readFileSync(path.join(kaynak, 'app', 'hizli.html'), 'utf8');
const ekDosyalar = {};
for (const f of ['not.html', 'gorev.html', 'logo-oku.ps1', 'logo-izle.ps1', 'logo-izle.js', 'logo-sekme.ps1', 'logo-panel.html', 'logo-hesap.html', 'logo-fis.ps1', 'gelistirici-logo.html', 'on-pencere.ps1', 'ekran-kaydi.html', 'stok-oku.js', 'trendyol.js']) { const y = path.join(kaynak, 'app', f); if (fs.existsSync(y)) ekDosyalar[f] = fs.readFileSync(y, 'utf8'); }
// tarayıcı uzantısının metin dosyaları da arayüz paketine girer (program yeniden kurulmadan uzantı güncellenebilsin)
for (const f of fs.readdirSync(path.join(kaynak, 'uzanti')).filter(x => /\.(js|json|html|css)$/.test(x))) { const y = path.join(kaynak, 'uzanti', f); if (fs.existsSync(y)) ekDosyalar['uzanti-' + f] = fs.readFileSync(y, 'utf8'); }
// app/ altındaki her dosya hem kurulumda (build-ayar.json) hem arayüz paketinde olmalı: 2.12.0'da trendyol.js kurulum listesinde unutulmuştu
{ const liste = JSON.parse(fs.readFileSync(path.join(kaynak, 'build-ayar.json'), 'utf8')).files; for (const f of fs.readdirSync(path.join(kaynak, 'app')).filter(x => /\.(js|html|ps1)$/.test(x))) { if (!liste.includes('app/' + f)) hata('app/' + f + ' build-ayar.json files listesinde yok'); if (!['index.html', 'hizli.html'].includes(f) && !ekDosyalar[f]) hata('app/' + f + ' arayüz paketi listesinde yok'); } }
const m = /<meta\s+name="ensar-surum"\s+content="([\d.]+)"/.exec(index);
if (!m) hata('index.html içinde ensar-surum etiketi yok');
const surum = m[1];
const programSurum = JSON.parse(fs.readFileSync(path.join(kaynak, 'package.json'), 'utf8')).version;
if (kars(surum, programSurum) < 0) hata(`Arayüz sürümü (${surum}) program sürümünden (${programSurum}) küçük olamaz`);

fs.mkdirSync(cikis, { recursive: true });
const jsonYol = path.join(cikis, 'guncelleme.json');
let eski = null; try { eski = JSON.parse(fs.readFileSync(jsonYol, 'utf8')); } catch (e) {}
if (eski && kars(surum, eski.surum) <= 0 && !arg.zorla) hata(`Yeni sürüm (${surum}) yayındaki sürümden (${eski.surum}) büyük olmalı. index.html içindeki ensar-surum değerini yükselt.`);

let notlar = [];
if (arg.notlar) { notlar = JSON.parse(fs.readFileSync(path.resolve(arg.notlar), 'utf8')); if (!Array.isArray(notlar)) hata('notlar.json bir liste olmalı'); }

// arayüz paketi
const paket = Buffer.from(JSON.stringify({ tur: 'ensar-arayuz', surum, dosyalar: { 'index.html': index, 'hizli.html': hizli, ...ekDosyalar } }));
const paketAd = `arayuz-${surum}.ensar`;
for (const f of fs.readdirSync(cikis)) if (/^arayuz-.*\.ensar$/.test(f) && f !== paketAd) fs.unlinkSync(path.join(cikis, f));
fs.writeFileSync(path.join(cikis, paketAd), paket);

// kurulum dosyası (program sürümü değiştiyse gerekir)
let kurulum = eski && eski.kurulum && eski.kurulum.programSurum === programSurum ? eski.kurulum : null;
if (arg.kurulum) {
  const k = fs.readFileSync(path.resolve(arg.kurulum));
  if (k.length > 95 * 1024 * 1024) hata('Kurulum dosyası 95 MB\'tan büyük; GitHub kabul etmez');
  const kAd = path.basename(arg.kurulum);
  fs.copyFileSync(path.resolve(arg.kurulum), path.join(cikis, kAd));
  kurulum = { url: taban + encodeURIComponent(kAd), sha256: sha(k), boyut: k.length, programSurum };
}
if (eski && kars(programSurum, eski.programSurum || '0') > 0 && !kurulum) {
  console.warn(`UYARI: Program sürümü ${eski.programSurum} → ${programSurum} yükseldi ama kurulum dosyası verilmedi. Eski programlar bu güncellemeyi alamaz.`);
}

// --zorunlu: bu sürümden eski programlar düğme beklemeden, 60 sn geri sayımla günceller (sonraki yayınlarda da geçerli kalır)
const zorunlu = arg.zorunlu ? surum : (eski && eski.zorunlu) || undefined;
// önceki kurulum: yeni sürüm bir bilgisayarda hiç açılamazsa kurtar.js buna döner (yalnız kurtar.js'li sürümler)
const onceki = eski && eski.kurulum && arg.kurulum && eski.kurulum.programSurum !== programSurum ? (kars(eski.kurulum.programSurum, '2.16.0') >= 0 ? eski.kurulum : undefined) : (eski && eski.onceki) || undefined;
for (const f of fs.readdirSync(cikis)) if (/\.exe$/i.test(f) && ![kurulum, onceki].some(k => k && decodeURIComponent(k.url).endsWith('/' + f))) fs.unlinkSync(path.join(cikis, f));
const bilgi = { surum, programSurum, zorunlu, onceki, tarih: bugun(), notlar, arayuz: { url: taban + paketAd, sha256: sha(paket), boyut: paket.length }, kurulum };
fs.writeFileSync(jsonYol, JSON.stringify(bilgi, null, 2) + '\n');

// sürüm geçmişi
const gecmisYol = path.join(cikis, 'gecmis.json');
let gecmis = []; try { gecmis = JSON.parse(fs.readFileSync(gecmisYol, 'utf8')); } catch (e) {}
gecmis = gecmis.filter(g => g.surum !== surum); gecmis.unshift({ surum, tarih: bilgi.tarih, notlar });
fs.writeFileSync(gecmisYol, JSON.stringify(gecmis, null, 2) + '\n');

console.log(`Hazır: ${surum} (program ${programSurum}) · arayüz paketi ${(paket.length / 1024).toFixed(0)} KB${kurulum ? ' · kurulum ' + (kurulum.boyut / 1048576).toFixed(1) + ' MB' : ''}`);
