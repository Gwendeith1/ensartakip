// EnsarShop stok okuma: gerçek sayfa düzeni (26.12)
const K = require('../kaynak/app/stok-oku.js'), A = require('assert');
const V = n => `<h1 class="x">BOSCH C&#039;rc&#305;r <b>1/4''</b> &amp; Kol</h1><div class="product-list-row product-stock-info"><div class="product-list-content"><span>Stokta Var</span></div></div><input type="text" id="qty-input" data-selector="qty" data-context="detail" data-stocktype="Piece" data-stockamount='${n}' value="1">`;
const Y = `<h1>ÖRNEK TAŞ</h1><div class="product-list-row product-stock-info"><div class="product-list-content"><span>Stokta Yok</span></div></div><div class="product-buttons-row"><a class="remind-me-button" data-selector="stock-warning">Gelince Haber Ver</a></div>`;
A.equal(K.oku(V(5)).stok, 5); A.equal(K.oku(V(5)).durum, 'var'); A.equal(K.oku(V('12.0000')).stok, 12); A.equal(K.oku(V(0)).durum, 'yok'); A.equal(K.oku(Y).durum, 'yok'); A.equal(K.oku(Y).ad, 'ÖRNEK TAŞ');
// benzer ürünlerde geçen "Stokta Yok" ana ürünü etkilemez; tanınmayan sayfa 0 SAYILMAZ
A.equal(K.oku(V(5) + '<div class="showcase">Stokta Yok</div>').stok, 5); A.equal(K.oku('<h1>Bakım</h1>Stokta Yok').durum, 'bilinmez'); A.equal(K.oku('').durum, 'bilinmez');
A.equal(K.adres('ensarshop.com/urun/bosch-circir-lokma-kol-1-4-150-mm?AppLanguageCode=tr'), 'https://www.ensarshop.com/urun/bosch-circir-lokma-kol-1-4-150-mm');
for (const x of ['https://www.ensarshop.com/kategori/x', 'https://ensarshop.com.kotu.com/urun/x', 'https://baska.com/urun/x', 'merhaba']) A.equal(K.adres(x), '');
const x = { stok: null }; A.equal(K.isle(x, K.oku(V(5)), 1), false); A.equal(K.isle(x, K.oku(Y), 2), false); A.equal(x.stok, 0);
A.equal(K.isle(x, K.oku('bozuk'), 3), false); A.equal(x.stok, 0); A.equal(x.hataN, 1); A.equal(K.isle(x, K.oku(V(7)), 4), true); A.equal(x.stok, 7); A.equal(K.isle(x, K.oku(V(9)), 5), false); A.equal(x.gecmis.length, 4);
console.log('stok-oku: hepsi geçti');
