# Ensar Asistan (eski adı Ensar İş Takip) — çalışma notları

Kullanıcıyla Türkçe konuş. Program tek bir kişinin (Ensar Makina) bilgisayarında kurulu; her değişiklik doğrudan onun günlük işini etkiler.

## Yapı

- `kaynak/app/index.html` — tüm arayüz (tek dosya, vanilla JS). `window.ensar` varsa masaüstü modunda çalışır; yoksa tarayıcıda da açılır.
- `kaynak/app/hizli.html` — Ctrl+Shift+K ile açılan Hızlı kopyala penceresi.
- `kaynak/app/not.html` — Ctrl+Shift+Y ile açılan Hızlı not penceresi (kayıtlı notlar; veri ana penceredeki `veri.notlar`, main.js üzerinden aktarılır).
- `kaynak/app/gorev.html` — Ctrl+Shift+G ile açılan Hızlı görev penceresi (akıllı ayrıştırıcının bir kopyası içinde; index.html'deki `akilliAyristir` değişirse burayı da güncelle).
- `kaynak/uzanti/` — IdeaSoft sipariş sayfası için Chrome/Edge uzantısı (MV3). Program açılışta bunu `Belgeler\Ensar Is Takip\Tarayici Uzantisi` klasörüne kopyalar; kullanıcı "Paketlenmemiş öğe yükle" ile kurar. Uzantı `127.0.0.1:47321` yerel sunucusuna yalnızca `chrome-extension://` kaynağıyla yazabilir. Siparişler `siparisler.json` (kayıt klasörü) içinde, main.js tutar. Uzantı sürümü değişince `arka.js` kendini yeniler ve açık IdeaSoft/Aras/DHL sekmelerine `chrome.scripting` ile betiği yeniden takar (F5 gerekmez; kopan eski betik `canli()` ile durur). Yeni host eklenecekse `manifest.json` host_permissions ve `arka.js` SEKMELER listesine de ekle. Test: `araclar/uzanti-test/` (sahte IdeaSoft sayfası + puppeteer). `icerik.js` yalnızca `*.myideasoft.com` (+ test için `127.0.0.1:8443`) üzerinde çalışır; program `ideasoftMu()` ile başka hosttan gelen /siparis ve /liste verisini reddeder (başka sitelerin sipariş tabloları kayıtları bozuyordu).
- Kargo eşle: `uzanti/kargo.js` Aras panelindeki "Gönderilen Kargolar" raporunu (iframe içinde, `all_frames`) okur, `POST /kargo` ile programa yollar; gönderiler `kargolar.json`, eşleştirme `kaynak/kargo-esle.js` (saf fonksiyonlar, `araclar/uzanti-test/kargo-esle-test.js`). Eşleşme `siparis.kargo` alanına yazılır. IdeaSoft alanları için `doldurucu()` (icerik.js): `DOLDUR_ACIK = true` (1.22.9) ama yalnızca emin eşleşmede ve kullanıcı 'Doldur'a basınca (kendiliğinden tıklama YOK). Gerçek pencere (teşhis, 11.12): ngx-bootstrap `.modal-container`, Kargo Firması Angular `ng-select` — seçili firma `.ng-value-label`'da (input yalnızca arama kutusu, değeri hep boş → `firmaDeger()`), liste `.ng-dropdown-panel .ng-option` (container'a mousedown açar, seçeneğe click seçer), takip `#shippingTrackingCode`, Onayla geçerli olana dek disabled. Esc TÜM pencereyi kapatır → asla Escape gönderme; liste takip alanına tıklayınca kapanır (doğrulandı), pencere dışına tıklama. Doldur sonrası firma+numara yeniden okunup doğrulanır, tutmazsa kırmızı 'elle düzelt'. 1.22.4–1.22.6 felaketi: input.value'ya bakıp Escape gönderiyordu. Sahte birebir pencere: `araclar/uzanti-test/liste5.html`. Teşhis bağlantısı 'Pencere yapısını kopyala' (salt okur, iki tık: oku → kopyala). Kaydet/Onayla her zaman kullanıcıda. Listede kapalı görülen son 10 günün siparişleri `kapaliGeldi` ile yalnızca eşleştirme için tutulur (çıktı/fatura sayılmaz, gün gün listede gizli). Etiketler `siparis.etiket` (+ `not`). Öğrenme: `kargolar.json` → `ogren` {kova: {ad|t/c|fark|şehir|rakip: [doğru, yanlış]}, ad: {sipariş ad anahtarı: [kargo ad anahtarları]}}; örnekler IdeaSoft takipGirili (sipariş başına bir kez, `s.ogrenildi`) ve Doğru/Yanlış düğmelerinden gelir; ≥5 örnekli kovada emin kararı isabete göre (≥%90). Ad tutmayan girili numara → `s.takipUyari`, öğrenmeye katılmaz. Doğruluk ölçümü: `node araclar/uzanti-test/kargo-dogruluk.js <kayıt klasörü kopyası>` (kullanıcı verisi depoya girmez). DHL eCommerce Online Şube "Gönderi Takip Raporu" da okunur (firma `dhl`, şehir yok, rapor sayfalı → "Sayfada 100" ipucu). Aras "Teslim Edilmeyen Kargo Listesi" (`TE_SAYFA`: sayfanın başında 'teslim edilmeyen' var, 'gönderilen kargolar' yok) `liste:'teslimEdilmeyen'` ile gelir: `G[takip].te = {neden}` anlık durumdur (listede olmayanın işareti kalkar), `kargoSorun` → 'Teslim edilemedi', okuma `okuma.arasTE`; sahte sayfa `araclar/uzanti-test/aras-te.html` (gerçek sayfa görülünce başlıklar TE_EK'e eklenir). `kargoOzet().yolda`: 3+ iş günü teslimsiz VE son okumada görülen gönderiler; görülmeyenler yalnızca `yoldaBilinmez` sayısı. Eşleştirme penceresi dışındaki eski siparişlerin `kargo.sorun/durumK/teslim` alanları `kargoUygula` sonunda G'den tazelenir. İade/değişim dönüşü `siparis.iade {geldi, para, gonder}`. Müşteri geçmişi arayüzde `musKur()`. Chrome testinde `--no-proxy-server --host-resolver-rules=MAP esasweb.araskargo.com.tr 127.0.0.1:8443, MAP onlinesube.dhlecommerce.com.tr 127.0.0.1:8443`.
- Arayüz kabuğu (1.18): sol menü `.yan` (logo `LOGO.koyu/eKoyu`, sekmeler `#sekmeler`, araç düğmeleri `.yan-btn`) + ince üst bar (`#sayfaBaslik`, `#aramaBtn` arama kutusu, `#bldZil`). Logolar `index.html` içinde `const LOGO` (webp data URI; güncelleme paketi yalnızca metin dosyası taşır). Bildirimler: yeni gelen sağ altta kısa (başlık+düğme) 10 sn, sonra zile; zil paneli tam metin. Sürükle-bırak kendi işaretçi sistemi (`data-sk`, `birakmaAlani`, `SK_ALAN`), yerel HTML5 sürükleme kapalı.
- Gün sonu: `gsVeri()` (pencere ve PDF ortak), `gsPdfHtml()` kurumsal A4 HTML → `M.pdfKaydet` (main.js `pdf-kaydet`: gizli pencerede printToPDF, `Belgeler\Ensar Is Takip\Raporlar\Gun-sonu-YYYY-MM-DD.pdf`, açar). Gün notu `veri.ayar.gunNot[gün]`.
- Eklenti liste arayüzü (1.19, icerik.js): satır başına `span.ensar-etiket` = 4 parçalı ilerleme şeridi (çıktı/fatura/kargo/teslim, `satirDurum()`), durum yazısı, çipler; stiller sayfaya `#ensar-asistan-stil2` ile; üzerine gelince gölge DOM'lu ayrıntı kartı `#ensar-asistan-kart` (kopyala / Faturayı kestim / siparişi aç); köşe paneli `listeCiz` grup düğmeleri → `grubaGit()` satırları vurgular ve sırayla kaydırır. Windows bildirimleri hepsi `toastXml`: logo, `<header>` ile konu grubu (Siparişler/Görevler/Havaleler/Program), en fazla 3 satır, imza.
- Uyarı kaldırma (1.20): `/siparis` `tur:'uyariKapat'` ve `siparis-isaret` `uyariKapat` → main.js `uyariKapat(s)` (`s.uyariKapat` = kapatılan takip, `s.sorunKapat` = takip|sorun); `uyariTemizle(s)` kargoUygula sonunda ve takip değişince çalışır (düzeltilmiş/teslim edilmiş/hesap adı tutan uyarıları kaldırır). Hesap (üye) adı listedeki Adı Soyadı → `s.hesap` (sipListeIsle), eşleştirmede ve `kesin`/takipUyari kontrolünde sayılır. Sekmeler arası tazeleme: arka.js `duyur('ideasoft'|'kargo')` (500 ms birleştirme; yalnızca gerçek değişiklikte), içerik betikleri `ensarTazele` mesajını dinler.
- Havale (1.21): ödeme türü listede `o.odeme` (od sütunu), detayda `odeme` + `banka {ad, iban}` ("Banka Hesapları"). main.js `havaleKontrol(s)`: havale/EFT siparişi ilk kez "Onay Bekliyor" görülürse `s.havale = {durum:'bekliyor'}` + `siparis-havale` olayı → arayüz `havaleSiparistenEkle` Havaleler'e ekler (`sipNo`, IBAN kısayolla eşleşirse `hesap`); ilk görüldüğünde zaten ilerlemişse `geldi, oto`. Arayüzde "Geldi" → `siparis-isaret havaleGeldi`. Eklenti bekleyen havalede fatura/Hazırlanıyor yönlendirmesi yapmaz (`grup:'havale'`), kargo çıktısında `havaleUyar`, `tur:'havaleAc'` programda havaleyi açar (`havale-ac`). İptal → havale iptal.
- Logo kontrol (1.22): `app/logo-oku.ps1` (arayüz paketiyle gelir; main.js'de yerleşik yedek) Logo Asistan penceresindeki DevExpress tablolarını MSAA (IAccessible) ile okur: satır değerleri ';' ile, sütun sırası ilk satırın hücrelerinden; `yenile` ile önce "[F5]" ve "Ara" düğmelerine basar (yalnızca liste tazeler, kayıt değiştirmez). main.js `logoKontrol()`: Satış Faturaları (BELGE NO/TOPLAM TUTAR) + Cari Liste (CARİ KODU/BAKIYE) → önceki iş gününün WEB faturaları: fatura ≠ site toplamı, cari bakiye ≠ 0, Ensar'da faturalı ama Logo'da faturasız. Sonuç `kayıt klasörü/logo-kontrol.json` + `logo-kontrol` olayı + bildirim; `logoZamanla` iş günü 08:30 sonrası günde bir, Logo kapalıysa 12:00'ye kadar dener. Test: `ENSAR_LOGO_DOSYA=<tablolar json>`.
- Kontrol (1.23): `📋 Kontrol` çipi → `kontrolPerde`. Doldurma karnesi: icerik.js Doldur sonucu `/siparis tur:'doldur'` → `s.doldur` + `kayıt klasörü/doldur-karne.json` (`karneEkle/karneOzet`); takipGirili ya da API taraması numarayı görünce `kayit` doğrulanır; tam otomatik ölçütü ≥30 doldurma, 0 hata, ≥10 doğrulama (`hazir`). Kurye uyarısı `kuryeZamanla()` dakikada bir: hafta içi 15:00–16:00, Cmt 11:00–12:00, günde bir (`ayar.kuryeUyariGun`), `ayar.kuryeUyari` ile kapanır; adaylar Onaylandı/Hazırlanıyor + çıktı ya da fatura yok (havale bekleyen hariç). Desi: kargo.js `desi`/`ucret` sütunları (varsa) → `G.desi/ucret`; `desiUyarilari()` aynı ürünün medyanına göre barem atlaması.
- IdeaSoft API (1.23, isteğe bağlı — elle sistem ona bağlı DEĞİL): `ayar.api {clientId, clientSecret, magaza, token, refresh}` yalnızca userData ayar dosyasında (depoya/pakete asla). Akış (ideasoft.dev'de doğrulandı): `apiBaglan()` tarayıcıda `/panel/auth?client_id&response_type=code&state&redirect_uri=https://<mağaza>` → mağaza adresine `?code&state` döner (IdeaSoft gerçekte mağazanın kendi alanına, www.ensarshop.com'a yönlendiriyor: orada `uzanti/api-donus.js` yakalar, myideasoft'ta icerik.js), adresten siler, `/api-kod` (arka.js üzerinden) → main `apiKod` state'i doğrular (tek kullanımlık, 10 dk) → `/oauth/v2/token` (form). Access 24 sa, refresh 2 ay (her yenilemede değişir), 401'de bir kez yenile. `apiTara()` salt okur: son 300 sipariş, 10 gün, fulfilled/delivered → takip boş/farklı, firma farklı → `api-kontrol.json`. `apiTakipYaz()` yalnızca kullanıcı onayıyla, PUT `/admin-api/orders/{id}` `{id, shippingTrackingCode}`, öncesi/sonrası okunup başka alan değiştiyse bildirir. `shippingCompanyName` API'de salt okunur: firma API ile düzeltilemez. Sipariş no = API id. Aç/kapa `ayar.api.acik` (false → `apiIstek` hata verir, istek yapılmaz); Client ID/Secret değişince token/refresh silinir (yeniden Bağlan). 1.24 toplu: `apiAdaylar()` (approved/being_prepared/fulfilled + programda emin eşleşme; IdeaSoft firması gönderiyle aynı değilse ya da boşsa/başka numara varsa/havale bekliyorsa `engel`, Onaylandı varsayılan seçili değil) → arayüzde onaylı seçim → `apiUygula()` sırayla: takip PUT → oku → status 'fulfilled' PUT → oku, beklenmeyen alan değişirse hata; `api-ilerleme` olayı. 1.25: kargo raporunda teslim (`s.kargo.teslim.tarih`, sorun yok) → islem'e `teslim` eklenir; sıra takip → fulfilled → (fulfilled doğrulanınca) delivered; aday penceresi 30 gün. Oto salt-okur tarama: kargo okununca 2 dk sonra + mesai içinde saatte bir (`apiOtoTara`). Test: `ENSAR_API_TABAN=http://127.0.0.1:8770` (yalnız TEST) + sahte sunucu.
- Müşterinin seçtiği kargo (1.29): `s.kargoSecili` (ham ad) + `s.firmaSecili` ('aras'|'dhl'|'diger'). Kaynak: icerik.js `oku()` yalnızca "Sipariş Detayı" bölümündeki "Kargo Firması" (açık Kargo Takip penceresindeki ng-select seçimi sanılmasın) ve API (`apiFirmaIsle`, apiTara/apiAdaylar her okumada). kargo-esle `puanla`: tutarsa +0.3, tutmazsa −3 ve `firmaTutmaz` → asla emin değil; öteki firmanın aynı adlı gönderisi rakip sayılmaz. Logo açıklaması (`logoSatir`) ve listede kargolanmamış siparişte `→ DHL/Aras` çipi.
- Destek servis süreci (1.28): `d.servis {durum: ''|serviste|geldi|teslim, yer, gonderildi, geldi, teslim, sonuc (DESTEK_SONUC), ucret, yorum}`; satır düğmeleri `svgonder`/`svgeldi` düzenleme penceresini servis alanı seçili açar (`destekAc(d, null, {servis})`), `svteslim` doğrudan; servisten gelince `destekAramaKur()` müşteri arama hatırlatması; her geçiş ve servis yorumu `gecmis`e aynen yazılır. Hızlı formda ayrı `dUrun` alanı (sipariş no → siparişin ürünü).
- Bildirim düğmeleri Windows'ta `toastXml` + `ensarasistan://eylem/id` protokolüyle çalışır (kurulum protokolü kaydeder).
- `kaynak/main.js` — Electron ana süreç: tepsi simgesi, bildirimler, pano izleme, kayıt klasörü (Belgeler\Ensar Is Takip), global kısayol, otomatik güncelleme.
- `kaynak/preload.js` — `window.ensar` köprüsü.
- `kaynak/kurulum/kurulum.nsi` — NSIS kurulum betiği (kullanıcı düzeyi, `/S` sessiz kurulumda programı yeniden başlatır).
- `guncelleme/guncelleme.json` — kurulu programların okuduğu sürüm bilgisi (raw.githubusercontent.com üzerinden).

## İç adlar — değiştirme

Görünen ad "Ensar Asistan". Şunlar bilerek eski adla kalıyor, değiştirilirse kullanıcının ayarları, kayıtları veya bildirim izni kopar: exe adı `Ensar Is Takip.exe`, `app.setName('Ensar Is Takip')` (userData), kayıt klasörü `Belgeler\Ensar Is Takip`, AUMID `com.ensarmakina.istakip`, kurulum klasörü `EnsarIsTakip`, kaldırma kayıt anahtarı `EnsarIsTakip`, `ensar_isler_v2` veri anahtarı.

## Sürüm kuralları

- Arayüz sürümü: `kaynak/app/index.html` içindeki `<meta name="ensar-surum" content="X.Y.Z">`.
- Program sürümü: `kaynak/package.json` → `version`. Yalnızca `main.js`, `preload.js` veya kurulum değişince yükselt.
- Arayüz sürümü her zaman ≥ program sürümü.

## Güncelleme yayınlama

Bu oturum türünde GitHub Releases oluşturulamıyor; güncellemeler depodaki `guncelleme/` klasöründen sunuluyor.

**Yalnızca arayüz değiştiyse (index.html / hizli.html / not.html):**
1. `ensar-surum` değerini yükselt (ör. 1.2.0 → 1.2.1).
2. `araclar/notlar.json` dosyasına bu sürümün notlarını yaz (`tip`: `yeni` | `iyilesti` | `duzeltme`, kısa Türkçe cümleler).
3. `node araclar/guncelleme-hazirla.mjs --notlar araclar/notlar.json`
4. Commit + push (main). Programlar 3 saat içinde (ya da açılışta) güncellemeyi alır.

**main.js / preload.js / kurulum değiştiyse:**
1. `package.json` version ve `ensar-surum` aynı yeni sürüme yükseltilir, `kurulum.nsi` içindeki `VERSION` de.
2. Kurulumu derle (aşağıda), sonra `node araclar/guncelleme-hazirla.mjs --notlar araclar/notlar.json --kurulum kaynak/dist/Ensar-Is-Takip-Kurulum-X.Y.Z.exe`
3. README'deki indirme bağlantısını yeni dosya adına güncelle. Commit + push.

## Derleme (Linux üzerinde, wine gerekmez)

```
cd kaynak && npm ci
npx electron-builder --win --x64 --config build-ayar.json     # dist/win-unpacked
node ikon-yaz.mjs X.Y.Z                                         # exe simgesi + sürüm bilgisi (resedit; npm i --no-save resedit@2 pe-library@0)
cd kurulum && NSISDIR=~/.cache/electron-builder/nsis/nsis-3.0.4.1 $NSISDIR/linux/makensis -INPUTCHARSET UTF8 kurulum.nsi
```

NSIS ikili dosyaları electron-builder ilk çalıştığında `~/.cache/electron-builder/nsis` altına iner; `kurulum.nsi` içindeki `!addplugindir` yolu da oraya bakar (WinShell, nsProcess eklentileri).

## Test

- Tarayıcı: `kaynak/app/index.html` dosyasını puppeteer-core + google-chrome ile aç.
- Masaüstü: `ENSAR_TEST=1 [ENSAR_TEST_DOSYA=./test-xxx.js] xvfb-run -a ./node_modules/electron/dist/electron . --no-sandbox --disable-gpu` (TEST modunda veriler geçici klasöre yazılır, bildirimler konsola düşer).
- Güncelleme: `ENSAR_GUNCELLEME_URL=http://127.0.0.1:8765/guncelleme.json` ile yerel sunucudan dene (`test-guncelleme.js`).

## Dikkat

- Kullanıcı verisi (görevler, havaleler, IBAN'lar) asla depoya girmez.
- `prompt()` Electron'da çalışmaz; arayüzde `soruSor()` kullan. `confirm()` yerine `await onayla(mesaj, {evet, tehlikeli})`.
- Global tuşlar Windows genelinde başka programların kısayolunu ezer; Ctrl+Shift+N (Chrome gizli pencere, Gezgin yeni klasör) gibi yaygın tuşları varsayılan yapma.
- Kurulum görselleri: `python3 araclar/kurulum-gorselleri.py`
- Kurulum dosyası 95 MB'ı geçmemeli (GitHub sınırı 100 MB).
