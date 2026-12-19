# Ensar Asistan

Ensar Makina için Windows masaüstü iş takip ve asistan programı (eski adı: Ensar İş Takip): görevler, öncelik ve son tarihler, haftalık plan, raporlar, notlar ve resimler, son kopyalananlar, havale takibi, kopyala-yapıştır kısayolları (IBAN, adres, değişkenli hazır mesaj), genel arama, Windows bildirimleri.

Her yerden açılan pencereler: **Ctrl+Shift+K** hızlı kopyala, **Ctrl+Shift+Y** hızlı not, programda **Ctrl+F** genel arama.

## Kurulum

1. [Kurulum dosyasını indir](https://raw.githubusercontent.com/Gwendeith1/ensartakip/main/guncelleme/Ensar-Asistan-Kurulum-1.38.13.exe)
2. Çift tıkla. Yönetici izni istemez. Windows "bilgisayarınızı korudu" derse **Ek bilgi → Yine de çalıştır**.

Önceki bir sürüm kuruluysa üzerine kurulur; kayıtlar silinmez.

## Güncellemeler

1.2.0 ve sonrası kendini günceller. Program açılışta ve 3 saatte bir `guncelleme/guncelleme.json` dosyasına bakar; yeni sürüm varsa arka planda indirir, doğrular ve "Şimdi güncelle" penceresini gösterir.

## Kayıtlar nerede

`Belgeler\Ensar Is Takip` klasöründe:

- `ensar-is-takip.json` — tüm görevler, notlar, havaleler, kısayollar
- `Yedekler\` — her günün kopyası
- `Gorseller\` — notlardaki ve panodaki resimler

Bu depoda hiçbir kayıt, IBAN ya da müşteri bilgisi tutulmaz; yalnızca programın kodu ve güncelleme dosyaları bulunur.

## Klasörler

| Klasör | İçerik |
| --- | --- |
| `kaynak/` | Programın kaynağı (Electron). `app/index.html` arayüz, `main.js` arka plan servisi |
| `araclar/` | Güncelleme paketi hazırlama aracı |
| `guncelleme/` | Programın okuduğu güncelleme bilgisi, arayüz paketi ve kurulum dosyası |
