const E = globalThis.ENSAR_N11;
const $ = id => document.getElementById(id);
const esc = t => String(t || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
const gun = z => { const d = new Date(z); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); };
const gunSaat = z => { const d = new Date(z); return gun(z) + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };

async function ciz() {
  const hepsi = await chrome.storage.local.get(null);
  const L = Object.keys(hepsi).filter(k => k.startsWith('n11:') && hepsi[k] && hepsi[k].acik).map(k => Object.assign({ _k: k }, hepsi[k]));
  L.sort((a, b) => (!!b.degisti - !!a.degisti) || (b.acik.z - a.acik.z));
  const uy = L.filter(x => x.degisti).length;
  $('bilgi').textContent = L.length + ' ürün' + (uy ? ' · ' + uy + ' tanesinin N11 fiyatı güncellenmeli' : '') + (hepsi.n11SonKontrol ? ' · son kontrol ' + gunSaat(hepsi.n11SonKontrol) : '');
  if (!L.length) { $('liste').innerHTML = `<div class="bos">Henüz kayıt yok. Ensarshop ürün sayfasında "Kopyala"ya ya da N11 penceresinde "Fiyatları doldur"a bastığın ürünler burada listelenir.</div>`; return; }
  $('liste').innerHTML = `<table><thead><tr><th>Ürün</th><th>N11'de açıldı</th><th class="s">O günkü site</th><th class="s">N11 fiyatı</th><th class="s">Komisyon · kargo</th><th>Durum</th><th></th></tr></thead><tbody>${L.map(x => {
    const d = x.degisti, k = x.kontrol;
    const durum = d ? `<span class="rozet r-uy">Site ${E.tl(d.eski)} → ${E.tl(d.yeni)}</span><div style="margin-top:6px">Yeni N11: <span class="yeni">${E.tam(d.yeniN11)} TL</span></div>`
      : k && !k.ok ? `<span class="rozet r-hata">Okunamadı: ${esc(k.hata)}</span>`
      : `<span class="rozet r-ok">✓ Fiyat aynı</span>${k ? `<div class="kod">${gunSaat(k.z)}</div>` : ''}`;
    const dug = d ? `<button class="kc" data-kop="${x._k}">Yeni fiyatı kopyala</button> <button class="kc ik" data-gun="${x._k}">N11'de güncelledim</button>` : '';
    return `<tr class="${d ? 'uy' : ''}"><td><a href="${esc(x.url)}" target="_blank">${esc(x.ad || x.kod)}</a><div class="kod">${esc(x.kod)}${x.gtin ? ' · ' + esc(x.gtin) : ''}</div></td>
      <td>${gun(x.acik.z)}<div class="kod">${x.acik.nereden === 'n11' ? 'N11\'de dolduruldu' : 'kopyalandı'}</div></td>
      <td class="s">${E.tl(x.acik.site)} TL</td><td class="s"><b>${E.tam(x.acik.n11)} TL</b></td>
      <td class="s">%${String(x.acik.kom).replace('.', ',')} · ${E.tl(x.acik.kargo)}</td><td>${durum}</td>
      <td style="white-space:nowrap">${dug} <button class="kc ik" data-sil="${x._k}" title="Listeden çıkar">×</button></td></tr>`;
  }).join('')}</tbody></table>`;
  document.querySelectorAll('[data-kop]').forEach(b => b.onclick = async () => { const x = hepsi[b.dataset.kop]; await navigator.clipboard.writeText(E.yapistir(x.degisti.yeniN11)); b.textContent = 'Kopyalandı ✓'; });
  document.querySelectorAll('[data-gun]').forEach(b => b.onclick = async () => {
    const x = hepsi[b.dataset.gun], d = x.degisti;
    x.acik = Object.assign({}, x.acik, { z: Date.now(), site: d.yeni, n11: d.yeniN11, nereden: 'guncellendi' }); delete x.degisti;
    await chrome.storage.local.set({ [b.dataset.gun]: x }); ciz();
  });
  document.querySelectorAll('[data-sil]').forEach(b => b.onclick = async () => { const x = hepsi[b.dataset.sil]; delete x.acik; delete x.degisti; await chrome.storage.local.set({ [b.dataset.sil]: x }); ciz(); });
}
$('kontrol').onclick = async () => {
  $('kontrol').disabled = true; $('kontrol').textContent = 'Kontrol ediliyor…';
  const r = await new Promise(res => chrome.runtime.sendMessage({ n11: 'kontrol' }, x => { void chrome.runtime.lastError; res(x || {}); }));
  $('kontrol').disabled = false; $('kontrol').textContent = 'Şimdi kontrol et';
  await ciz();
  if (r.ok) $('bilgi').textContent += ' · ' + r.sayi + ' ürün okundu' + (r.hata ? ', ' + r.hata + ' okunamadı' : '');
};
chrome.storage.onChanged.addListener(() => ciz());
ciz();
