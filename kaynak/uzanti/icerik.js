// Ensar Asistan — IdeaSoft sipariş sayfası okuyucu.
// Yalnızca sayfada hem "Ref No:" hem "Sipariş Durumu" yazıyorsa çalışır; başka sitelerde hiçbir şey yapmaz.
(() => {
  const ENSAR_E = 'data:image/webp;base64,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';
  if (window.__ensarSiparis) return; window.__ensarSiparis = true;
  // uzantı güncellenince eski betiğin bıraktığı kutu/etiketler: temizle (yenisi çizecek)
  document.querySelectorAll('#ensar-asistan-rozet,.ensar-etiket,.ensar-doldur,#ensar-asistan-yazdir').forEach(e => e.remove());
  const canli = () => { try { return !!(chrome.runtime && chrome.runtime.id); } catch (e) { return false; } };
  // yazdırırken (kargo çıktısı, fatura vb.) eklentinin hiçbir şeyi kâğıda çıkmasın
  try { const st = document.createElement('style'); st.id = 'ensar-asistan-yazdir'; st.textContent = '@media print{#ensar-asistan-rozet,#ensar-asistan-kargo,.ensar-etiket,.ensar-doldur{display:none!important;visibility:hidden!important}}'; (document.head || document.documentElement).appendChild(st); } catch (e) {}

  // uzantı kendini yenilediyse bu sayfadaki eski betik kopar: kullanıcıya sayfayı yenilemesini söyle
  let koptu = false;
  const yolla = (yol, govde) => new Promise(r => {
    try {
      if (!chrome.runtime || !chrome.runtime.id) throw new Error('koptu');
      chrome.runtime.sendMessage({ yol, govde }, x => { const h = chrome.runtime.lastError; if (h && /invalidated|Receiving end/i.test(h.message || '')) koptu = true; r(x || { ok: false, koptu }); });
    }
    catch (e) { koptu = true; r({ ok: false, koptu: true }); }
  });
  const kucuk = t => String(t || '').toLocaleLowerCase('tr');
  const temiz = t => String(t || '').replace(/\s+/g, ' ').trim();

  function siparisNo(metin) {
    const m = /#\s?(\d{3,12})\s*(?:\n|\s)*ref\s*no\s*:/.exec(kucuk(metin));
    if (m) return m[1];
    for (const e of document.querySelectorAll('h1,h2,h3,h4,div,span,b,strong')) {
      if (e.children.length) continue;
      const t = temiz(e.textContent);
      if (/^#\d{3,12}$/.test(t)) return t.slice(1);
    }
    return '';
  }
  function durumOku() {
    const etiketler = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,div,span,p,label,b,strong')]
      .filter(e => !e.children.length && kucuk(temiz(e.textContent)) === 'sipariş durumu');
    for (const et of etiketler) {
      let k = et.parentElement;
      for (let i = 0; i < 4 && k; i++, k = k.parentElement) {
        const satirlar = (k.innerText || '').split('\n').map(temiz).filter(Boolean).filter(x => kucuk(x) !== 'sipariş durumu');
        if (satirlar.length) return satirlar[0].replace(/^[•●○◦·\s]+/, '').slice(0, 40);
      }
    }
    return '';
  }
  function urunler(metin) {
    const k = kucuk(metin), i = k.indexOf('sepetim'); if (i < 0) return '';
    const j = k.indexOf('ara toplam', i);
    const parca = metin.slice(i + 7, j > i ? j : undefined);
    const adlar = parca.split('\n').map(x => x.split('\t').map(temiz).filter(Boolean)).filter(h => h.length >= 3).map(h => h.find(c => /\p{L}{3,}/u.test(c) && !/^x\s*\d+$/i.test(c)) || '')
      .filter(a => !/^(miktar|stok kodu|barkod kodu|tutar)$/.test(kucuk(a)) && a.length > 3);
    return adlar.slice(0, 5).join(', ');
  }
  function alanOku(metin, etiketler) {
    const satirlar = metin.split('\n');
    for (let i = 0; i < satirlar.length; i++) {
      const k = kucuk(temiz(satirlar[i]));
      const et = etiketler.find(e => k === e || k.startsWith(e + ' ') || k.startsWith(e + ':') || k.startsWith(e + '\t'));
      if (!et) continue;
      let parca = satirlar[i].split(/\t|:/).map(temiz).filter(Boolean).slice(1).join(' ').trim();
      for (let j = i + 1; !parca && j < Math.min(i + 3, satirlar.length); j++) parca = temiz(satirlar[j]).replace(/^:\s*/, '');
      if (parca && parca.length < 80) return parca;
    }
    return '';
  }
  function oku() {
    if (!document.body) return null;
    const metin = document.body.innerText || '', k = kucuk(metin);
    if (!/ref\s*no\s*:/.test(k) || !k.includes('sipariş durumu')) return null;
    const no = siparisNo(metin); if (!no) return null;
    const ref = ((/ref\s*no\s*:\s*([a-z0-9-]{4,})/.exec(k) || [])[1] || '').toUpperCase();
    const tarih = (/ref\s*no\s*:\s*[a-z0-9-]+\s*-\s*(\d{2}[./]\d{2}[./]\d{4}\s+\d{2}:\d{2}(?::\d{2})?)/.exec(k) || [])[1] || '';
    const tutar = ((/genel toplam\s*:?\s*([\d.,]+\s*tl)/.exec(k) || /kdv dahil\s*:?\s*([\d.,]+\s*tl)/.exec(k) || [])[1] || '').replace(/tl$/, 'TL');
    const musteri = alanOku(metin, ['adı soyadı', 'ad soyad', 'müşteri']);
    const telefon = alanOku(metin, ['cep telefonu', 'telefon']).replace(/[^\d+ ]/g, '').trim();
    // teslimat bölümü: kargo etiketindeki alıcı adı ve il (kargo eşleştirmesi için)
    let alici = '', il = '';
    const ti = k.indexOf('teslimat bilgileri');
    if (ti >= 0) {
      const fi = k.indexOf('fatura bilgileri', ti), bolum = metin.slice(ti, fi > ti ? fi : ti + 1500);
      alici = alanOku(bolum, ['adı soyadı', 'ad soyad']);
      const adr = bolum.split('\n').map(temiz).find(x => /\/\s*t[üu]rkiye\s*$/i.test(x));
      if (adr) { const p = adr.split('/').map(temiz).filter(Boolean); if (p.length >= 3) il = p[p.length - 2]; }
    }
    // IdeaSoft'a girilmiş takip numarası (Kargoya Verildi alanı): eşleştirmenin doğruluğunu ölçmek için
    let takipGirili, firmaGirili;
    try { const t = alanBul('kargo takip numarasi'); if (t) takipGirili = t.inp.value.replace(/\s/g, ''); const f = alanBul('kargo firmasi'); if (f) firmaGirili = temiz(f.inp.value); } catch (e) {}
    return { no, ref, tarih, tutar, urun: urunler(metin), durum: durumOku(), url: location.href, musteri, telefon, alici, il, takipGirili, firmaGirili };
  }

  // ---------- sayfadaki küçük rozet ----------
  let kok = null, govde = null, kucult = false, sonKayit = null, baglanti = true, yerel = false, bekleyen = 0, okunamadi = false, sonFlas = 0;
  function rozetKur() {
    if (kok) return;
    const k = document.createElement('div'); k.id = 'ensar-asistan-rozet';
    k.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:2147483646;';
    const g = k.attachShadow({ mode: 'open' });
    g.innerHTML = `<style>
      @media print{:host{display:none!important}}
      .r{font:600 13px/1.35 'Segoe UI',system-ui,sans-serif;background:#1E1E1E;color:#fff;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.25);display:flex;align-items:center;gap:10px;padding:8px 12px 8px 8px;cursor:pointer;border-bottom:3px solid #FFC20E;max-width:420px;user-select:none}
      .e{background:#FFC20E;color:#1E1E1E;width:26px;height:26px;border-radius:7px;display:grid;place-items:center;font-weight:900;flex:none}
      .m b{color:#FFC20E} .m small{display:block;color:#bbb;font-weight:500;font-size:12px}
      .p{display:inline-block;border-radius:10px;padding:1px 8px;font-size:12px;margin-left:4px}
      .bek{background:#E8833A;color:#fff} .ok{background:#2E9E5B;color:#fff} .gri{background:#555;color:#ddd}
      .r.k .m{display:none} .r.k{padding:4px}
      .flas{animation:f 1.2s} @keyframes f{0%{transform:scale(1.06);box-shadow:0 0 0 6px rgba(255,194,14,.5)}100%{transform:none}}
      .r.uyari{background:#B3261E;border-bottom-color:#ffd54f;padding:12px 16px 12px 12px;max-width:520px;font-size:14px}
      .r.uyari .m b{color:#fff} .r.uyari .m small{color:#ffe0dc;font-size:12.5px}
      .r.turuncu{border-bottom-color:#E8833A}
      .perde{position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;z-index:2147483647;font:14px/1.5 'Segoe UI',system-ui,sans-serif}
      .kutu{background:#fff;color:#1E1E1E;border-radius:16px;width:min(520px,92vw);overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.4)}
      .kb{background:#B3261E;color:#fff;padding:16px 20px;font-size:18px;font-weight:800;display:flex;gap:10px;align-items:center}
      .ki{padding:16px 20px} .ki p{margin:0 0 8px} .ki ul{margin:6px 0 10px;padding-left:20px;color:#444}
      .ki .f{display:inline-block;border-radius:8px;padding:2px 9px;font-weight:700;font-size:13px}
      .ki .f.yok{background:#FDE3CF;color:#a0501a} .ki .f.var{background:#DDF3E5;color:#22633b}
      .ka{display:flex;gap:10px;justify-content:flex-end;padding:12px 20px 18px}
      .ka button{font:inherit;font-weight:800;border-radius:10px;padding:10px 18px;cursor:pointer;border:2px solid #1E1E1E}
      .ka .vaz{background:#1E1E1E;color:#FFC20E} .ka .yine{background:#fff;color:#B3261E;border-color:#e4b4b0}
      .ara{display:block;margin-top:5px;color:#d9c7ff} .ara.ok{color:#9fe0b6}
      .arb{font:inherit;font-size:12px;font-weight:700;background:#5b2ea8;color:#fff;border:none;border-radius:7px;padding:3px 9px;margin-top:6px;cursor:pointer}
      .arf{margin-top:8px;display:flex;flex-direction:column;gap:6px;cursor:default}
      .arf input,.arf select{font:inherit;font-size:12.5px;border-radius:7px;border:1px solid #555;background:#2b2b2b;color:#fff;padding:5px 8px}
      .arf .sa{display:flex;gap:4px;flex-wrap:wrap} .arf .sa button{font:inherit;font-size:12px;border:1px solid #555;background:#2b2b2b;color:#ddd;border-radius:12px;padding:2px 8px;cursor:pointer}
      .arf .sa button.s{background:#FFC20E;color:#1E1E1E;border-color:#FFC20E;font-weight:700}
      .krg{display:block;margin-top:5px;color:#bfe3ff} .krg b{color:#fff;letter-spacing:.3px} .krg .tsl{color:#9fe0b6}
      .kop{font:inherit;font-size:11.5px;font-weight:800;background:#FFC20E;color:#1E1E1E;border:none;border-radius:6px;padding:1px 8px;margin-left:4px;cursor:pointer}
      .arf .al{display:flex;gap:6px} .arf .al button{font:inherit;font-weight:800;font-size:12.5px;border:none;border-radius:7px;padding:5px 12px;cursor:pointer} .arf .kay{background:#FFC20E;color:#1E1E1E} .arf .vz{background:#444;color:#fff}

      /* Ensar Asistan 2: buzlu koyu kart, logo işareti */
      .r{background:rgba(22,22,21,.93)!important;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.09)!important;border-bottom:1px solid rgba(255,255,255,.09)!important;border-radius:16px!important;box-shadow:0 22px 44px -14px rgba(0,0,0,.6),0 2px 6px rgba(0,0,0,.2)!important;padding:10px 14px 10px 10px!important;gap:11px!important;transition:transform .18s cubic-bezier(.2,.7,.2,1),box-shadow .18s}
      .r:hover{transform:translateY(-1px)}
      .e{background:#FFC20E!important;width:32px!important;height:32px!important;border-radius:10px!important;box-shadow:0 6px 14px -6px rgba(255,194,14,.7)}
      .e img{width:18px;height:auto;display:block}
      .m b{color:#fff!important;font-weight:700} .m small{color:#b9b9b3!important}
      .r.k{padding:5px!important}
      .r.uyari{background:rgba(160,30,24,.95)!important}
      .r.turuncu{box-shadow:0 22px 44px -14px rgba(0,0,0,.6),inset 0 -3px 0 #E8833A!important}
      .kutu{border-radius:18px!important;box-shadow:0 30px 70px -20px rgba(0,0,0,.55)!important}
      .ka button{border-radius:11px!important}
    </style><div class="r" title="Ensar Asistan · tıkla: küçült/büyüt"><div class="e"><img src="${ENSAR_E}" alt="E"></div><div class="m"></div></div>`;
    g.querySelector('.r').onclick = e => { if (e.composedPath().some(n => n.classList && (n.classList.contains('arf') || n.classList.contains('arb') || n.classList.contains('kop') || n.classList.contains('fkes')))) return; kucult = !kucult; if (listeOzet) listeCiz(); else ciz(); };
    (document.body || document.documentElement).appendChild(k);
    kok = k; govde = g;
  }
  const saat = z => { const d = new Date(z); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const gunAdi = z => { const d = new Date(z), b = new Date(); b.setHours(0, 0, 0, 0); const f = Math.round((b - new Date(d).setHours(0, 0, 0, 0)) / 86400000); return f === 0 ? 'bugün ' + saat(z) : f === 1 ? 'dün ' + saat(z) : f < 7 ? GUN[d.getDay()] + ' ' + saat(z) : d.getDate() + '.' + (d.getMonth() + 1) + ' ' + saat(z); };
  const gunSaat = z => { const d = new Date(z), b = new Date(); return (d.toDateString() === b.toDateString() ? '' : d.getDate() + '.' + (d.getMonth() + 1) + ' ') + saat(z); };
  const kisaT = iso => iso ? iso.slice(8, 10) + '.' + iso.slice(5, 7) : '';
  function kargoHtml(s) {
    const k = s.kargo; if (!k) return '';
    const ok = k.emin || k.onay, firma = k.firma === 'dhl' ? 'DHL' : 'Aras';
    const tYap = k.teslim && !/teslim|tamamlan/i.test(s.durum || '');
    return `<span class="krg">🚚 ${firma} takip: <b>${k.takip}</b><button class="kop" data-t="${k.takip}">Kopyala</button>${ok ? '' : ` <span style="color:#ffb37a">(emin değilim: ${String(k.alici || '').replace(/[<>&]/g, '')} · ${kisaT(k.tarih)})</span>`}${k.teslim ? `<br><span class="tsl">📬 Teslim edildi ${kisaT(k.teslim.tarih)} ${k.teslim.saat || ''}${tYap ? ' — durumu Teslim Edildi yap' : ''}</span>` : ''}</span>`;
  }
  function kopBagla(m) {
    m.querySelectorAll('.kop').forEach(b => b.onclick = e => { e.stopPropagation(); e.preventDefault(); navigator.clipboard.writeText(b.dataset.t).then(() => { b.textContent = 'Kopyalandı ✓'; setTimeout(() => { b.textContent = 'Kopyala'; }, 1500); }, () => { b.textContent = 'Kopyalanamadı'; }); });
  }
  function ciz(flas) {
    if (!kok) return;
    const r = govde.querySelector('.r'), m = govde.querySelector('.m');
    r.classList.toggle('k', kucult);
    r.classList.remove('uyari', 'turuncu');
    if (okunamadi) { r.classList.add('turuncu'); m.innerHTML = `<b>Ensar Asistan bu sayfayı okuyamadı</b><small>Sipariş numarası bulunamadı; bu sayfada çift çıktı kilidi çalışmıyor. Ekran görüntüsünü gönder.</small>`; return; }
    if (koptu) { r.classList.add('turuncu'); m.innerHTML = `<b>Ensar Asistan güncellendi</b><small>Yeni sürüm birkaç saniye içinde kendiliğinden yüklenir; bu kutu kalırsa sayfayı yenile (F5)</small>`; return; }
    if (!baglanti) { m.innerHTML = `<b>Ensar Asistan'a ulaşılamadı</b><small>Uzantıyı tarayıcıda yenile (chrome://extensions → ↻)</small>`; return; }
    const s = sonKayit; if (!s) { m.innerHTML = '<b>Ensar Asistan</b><small>Sipariş okunuyor…</small>'; return; }
    const c = s.cikti || [];
    let durum;
    if (s.iptal) durum = '<span class="p gri">İptal</span>';
    else if (s.fatura) durum = `<span class="p ok">✓ Fatura kesildi ${gunSaat(s.fatura.z)}</span>`;
    else if (s.faturaSor) durum = '<span class="p bek">Fatura kesildi mi?</span>';
    else if (c.length) durum = '<span class="p bek">Fatura bekliyor</span>';
    else durum = '<span class="p gri">Çıktı alınmadı</span>';
    const eskiBek = c.length && !s.fatura && !s.iptal && new Date(c[0].z).toDateString() !== new Date().toDateString();
    r.classList.toggle('uyari', !!eskiBek && !kucult);
    r.classList.toggle('turuncu', !!(c.length && !s.fatura && !s.iptal && !eskiBek));
    if (CIKTISIZ(s) && !kucult) {
      r.classList.add('uyari');
      m.innerHTML = `<b>⚠ #${s.no} — fatura kesildi, kargo çıktısı alınmadı</b><small>Durum "${s.durum}" (${gunAdi(s.fatura.z)}), ama bu siparişin kargo bilgisi hiç yazdırılmadı. Paket hazırlandı mı kontrol et; etiketi yazdırınca bu uyarı kalkar.</small>`;
      return;
    }
    if (KARGO_BEK(s) && !kucult) {
      r.classList.add('turuncu');
      m.innerHTML = `<b>📦 #${s.no} — kargoya verilmedi</b><small>Faturası ${gunAdi(s.fatura.z)} kesildi, durum hâlâ "${s.durum}". ${s.kargo ? 'Takip numarası hazır: durumu Kargoya Verildi yap, numarayı yapıştır.' : 'Kargo takip bilgisini girip durumu Kargoya Verildi yap.'}${kargoHtml(s)}</small>`;
      kopBagla(m);
      return;
    }
    const fBtn = `<button class="fkes" style="font:inherit;font-size:12px;font-weight:800;background:#FFC20E;color:#1E1E1E;border:none;border-radius:7px;padding:4px 10px;margin-top:6px;cursor:pointer">🧾 Faturayı kestim</button>`;
    const fBagla = () => { const b = m.querySelector('.fkes'); if (b) b.onclick = async e => { e.stopPropagation(); b.disabled = true; b.textContent = 'Kaydediliyor…'; const x = await gonder(Object.assign({}, oku() || { no: s.no }, { tur: 'fatura' })); if (x && x.ok) { ciz(true); } else { b.disabled = false; b.textContent = 'Kaydedilemedi, tekrar dene'; } }; };
    if (s.takipUyari && !s.iptal && !kucult) {
      r.classList.add('uyari');
      m.innerHTML = `<b>⚠ #${s.no} — girilen takip numarası başka bir alıcıya ait</b><small>${String(s.takipUyari.takip)} numarası ${s.takipUyari.firma === 'dhl' ? 'DHL' : 'Aras'}'ta <b>${String(s.takipUyari.alici || '').replace(/[<>&]/g, '')}</b> adına kayıtlı. Yanlış numara yapıştırılmış olabilir; kontrol edip düzelt.</small>`;
      return;
    }
    if (s.faturaSor && !s.fatura && !s.iptal && /kargo|teslim|tamamlan|gönderil|sevk/i.test(s.durum || '') && !kucult) {
      r.classList.add('uyari');
      m.innerHTML = `<b>⚠ #${s.no} — ${s.durum || 'kargoya verildi'}, fatura kesildi mi?</b><small>Durum Hazırlanıyor'a hiç geçmedi, bu yüzden fatura işaretlenmedi. Faturayı kestiysen bas; kesmediysen şimdi kes.</small>${fBtn}`;
      fBagla(); return;
    }
    if (eskiBek) { m.innerHTML = `<b>⚠ #${s.no} — çıktısı ${gunAdi(c[0].z)} alındı, fatura kesilmedi</b><small>Durumu hâlâ "${s.durum || 'Onaylandı'}". Bu sipariş hazırlandıysa tekrar göndermeden önce kontrol et; fatura kesildiyse durumu Hazırlanıyor yap ya da aşağıdan işaretle.</small>${fBtn}`; fBagla(); return; }
    const yerelNot = yerel ? `<br>💾 Program kapalı: kayıt tarayıcıda tutuldu${bekleyen ? ' (' + bekleyen + ' kayıt)' : ''}, program açılınca aktarılacak` : '';
    if (aramaForm) return; // form açıkken yeniden çizme
    const a = s.arama, bg = new Date(); const bugunIso = bg.getFullYear() + '-' + String(bg.getMonth() + 1).padStart(2, '0') + '-' + String(bg.getDate()).padStart(2, '0');
    const aramaS = a ? `<span class="ara ${a.bitti ? 'ok' : ''}">${a.bitti ? '✓ Arandı' : '📞 Aranacak: ' + (a.gun !== bugunIso ? a.gun.slice(8, 10) + '.' + a.gun.slice(5, 7) + ' ' : '') + a.saat}${a.konu ? ' · ' + a.konu.replace(/[<>&]/g, '') : ''}</span>` : '';
    m.innerHTML = `<b>#${s.no}</b>${durum}<small>${c.length ? '⎙ Çıktı: ' + gunSaat(c[c.length - 1].z) + (c.length > 1 ? ' (' + c.length + ' kez)' : '') + (!s.fatura && !s.iptal ? ' · faturayı kesince durumu Hazırlanıyor yap' : '') : 'Yazdır düğmesine basınca not alınır'}${s.durum ? ' · ' + s.durum : ''}${yerelNot}${(s.benzerDetay || []).length ? `<span class="krg" style="color:#ffd76a">👥 Aynı müşterinin başka siparişi: ${s.benzerDetay.map(x => '#' + x.no + (x.cikti ? ' (çıktı alındı)' : '')).join(', ')}</span>` : ''}${kargoHtml(s)}${aramaS}</small>${yerel ? '' : `<button class="arb">${a && !a.bitti ? '📞 Aramayı değiştir' : '📞 Müşteriyi arayacağım'}</button>`}`;
    kopBagla(m);
    const ab = m.querySelector('.arb'); if (ab) ab.onclick = e => { e.stopPropagation(); aramaFormAc(); };
    if (flas) { r.classList.remove('flas'); void r.offsetWidth; r.classList.add('flas'); }
  }
  let aramaForm = false;
  function aramaFormAc() {
    const s = sonKayit; if (!s) return;
    aramaForm = true; kucult = false;
    const r = govde.querySelector('.r'), m = govde.querySelector('.m'); r.classList.remove('uyari');
    const a = s.arama || {}; let saat = a.saat || (new Date().getHours() < 14 ? '14:00' : ''); let gun = 'bugun';
    const d = new Date(), iso = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
    const yarin = new Date(d); yarin.setDate(d.getDate() + (d.getDay() === 6 ? 2 : 1));
    const ciz2 = () => {
      m.innerHTML = `<b>📞 #${s.no} ${(s.musteri || '').replace(/[<>&]/g, '')}</b><div class="arf">
        <input class="konu" placeholder="Konu (örn: stok yok, alternatif önerilecek)" maxlength="200" value="${(a.konu || '').replace(/"/g, '&quot;')}">
        <div class="sa">${[['bugun', 'Bugün'], ['yarin', 'Sonraki iş günü']].map(([k, t]) => `<button data-g="${k}" class="${gun === k ? 's' : ''}">${t}</button>`).join('')}</div>
        <div class="sa">${['10:00', '11:00', '12:00', '14:00', '15:00', '16:00'].map(v => `<button data-s="${v}" class="${saat === v ? 's' : ''}">${v}</button>`).join('')}<input type="time" class="oz" value="${/^(10|11|12|14|15|16):00$/.test(saat) ? '' : saat}" style="padding:2px 6px"></div>
        <div class="al"><button class="kay">Görevi ekle</button><button class="vz">Vazgeç</button></div></div>`;
      const konu = m.querySelector('.konu'); const k0 = konu.value; konu.focus(); konu.setSelectionRange(k0.length, k0.length);
      m.querySelectorAll('[data-g]').forEach(b => b.onclick = e => { e.stopPropagation(); a.konu = konu.value; gun = b.dataset.g; ciz2(); });
      m.querySelectorAll('[data-s]').forEach(b => b.onclick = e => { e.stopPropagation(); a.konu = konu.value; saat = b.dataset.s; ciz2(); });
      m.querySelector('.oz').onchange = e => { a.konu = konu.value; if (e.target.value) { saat = e.target.value; ciz2(); } };
      konu.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') m.querySelector('.kay').click(); if (e.key === 'Escape') m.querySelector('.vz').click(); };
      m.querySelector('.vz').onclick = e => { e.stopPropagation(); aramaForm = false; ciz(); };
      m.querySelector('.kay').onclick = async e => {
        e.stopPropagation(); if (!saat) { konu.placeholder = 'Önce saat seç'; return; }
        const x = await yolla('/arama', { no: s.no, konu: konu.value.trim(), saat, gun: iso(gun === 'bugun' ? d : yarin) });
        aramaForm = false;
        if (x.ok && x.veri) { sonKayit = x.veri; ciz(true); }
        else { ciz(); m.querySelector('small').insertAdjacentHTML('beforeend', '<span class="ara" style="color:#ffb4a8">Program kapalı; arama eklenemedi. Programı açıp tekrar dene.</span>'); }
      };
    };
    ciz2();
  }
  const SURUM = (() => { try { return chrome.runtime.getManifest().version; } catch (e) { return ''; } })();
  async function gonder(o, flas) {
    o.uz = SURUM; o.host = location.hostname;
    if (!kok) { rozetKur(); ciz(); }
    const x = await yolla('/siparis', o);
    baglanti = !!x.ok; yerel = !!x.yerel; bekleyen = x.bekleyen || 0; okunamadi = false;
    if (x.ok && x.veri) sonKayit = x.veri;
    rozetKur(); ciz(flas);
    return x;
  }

  // ---------- sipariş listesi sayfası ----------
  // Liste tablosu: başlıkları metinden, sütunları ekrandaki konumlarından bulur (tablo <table> da olsa div'lerle kurulmuş da olsa çalışır)
  const TR = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
  const norm = t => kucuk(temiz(t)).replace(/[çğıöşüâîû]/g, c => TR[c]).replace(/[^\p{L} ]/gu, '').replace(/\s+/g, ' ').trim();
  const BASLIK = { id: 'id', ref: 'ref no', ad: 'adi soyadi', du: 'siparis durumu', tar: 'siparis tarihi', top: 'toplam', not: 'siparis notu', od: 'odeme turu' };
  const BASLIK_ILK = /^\s*(ID|Ref|Ad|Sipari|Toplam|Ödeme|Odeme)/i;
  function listeTablosu() {
    const aday = {};
    for (const e of document.querySelectorAll('th,td,div,span,p,label,button,a,b,strong')) {
      if (e.childElementCount > 3) continue;
      const tc = e.textContent; if (!tc || tc.length > 60 || !BASLIK_ILK.test(tc)) continue; // ucuz ön eleme (innerText sayfayı yeniden ölçtürür)
      const t = e.innerText; if (!t || t.length > 30) continue;
      const n = norm(t);
      for (const k in BASLIK) if (n === BASLIK[k]) { const r = e.getBoundingClientRect(); if (r.width > 0 && r.height > 0) (aday[k] ||= []).push({ e, r }); }
    }
    if (!aday.id || !aday.du) return null;
    // aynı başlık satırındaki ID ve Sipariş Durumu çifti
    for (const i of aday.id) for (const d of aday.du) {
      if (Math.abs((i.r.top + i.r.bottom) / 2 - (d.r.top + d.r.bottom) / 2) > 20 || d.r.left <= i.r.left) continue;
      const sutun = { id: i.r, du: d.r }, y = (i.r.top + i.r.bottom) / 2;
      for (const k of ['ref', 'ad', 'tar', 'top', 'not', 'od']) { const h = (aday[k] || []).find(x => Math.abs((x.r.top + x.r.bottom) / 2 - y) < 20); if (h) sutun[k] = h.r; }
      return { sutun, alt: Math.max(i.r.bottom, d.r.bottom), sol: i.r.left, sag: d.r.right };
    }
    return null;
  }
  function sutunBul(L, x) { let en = null, ed = 1e9; for (const k in L.sutun) { const r = L.sutun[k], m = (r.left + r.right) / 2, d = Math.abs(m - x) - (x >= r.left - 8 && x <= r.right + 8 ? 1000 : 0); if (d < ed) { ed = d; en = k; } } return en; }
  function listeSatirlari(L) {
    const idR = L.sutun.id, sonuc = [], gorulen = new Set();
    for (const e of document.querySelectorAll('a,span,div,td,p,b,strong')) {
      if (e.childElementCount > 1) continue;
      const tc = e.textContent; if (!tc || tc.length > 40 || !/^\s*#?\s*\d{4,9}\s*$/.test(tc) || e.closest('.ensar-etiket')) continue; // ucuz ön eleme
      const t = temiz(e.innerText); if (!/^\d{4,9}$/.test(t)) continue;
      if ([...e.children].some(c => temiz(c.innerText) === t)) continue; // en içteki öğeyi al
      const r = e.getBoundingClientRect(); if (!r.width || r.top < L.alt - 2) continue;
      const mx = (r.left + r.right) / 2; if (mx < idR.left - 20 || mx > idR.right + 80) continue;
      // satır: ID'yi içeren ve Sipariş Durumu sütununa kadar uzanan ilk üst öğe
      let satir = e.parentElement;
      while (satir && satir !== document.body) { const sr = satir.getBoundingClientRect(); if (sr.left <= idR.left + 5 && sr.right >= L.sutun.du.left + 5) break; satir = satir.parentElement; }
      if (!satir || satir === document.body || gorulen.has(satir)) continue;
      gorulen.add(satir);
      const metin = { id: [], ref: [], ad: [], du: [], tar: [], top: [], not: [], od: [] };
      const yuru = document.createTreeWalker(satir, NodeFilter.SHOW_TEXT);
      let n; while ((n = yuru.nextNode())) {
        const v = temiz(n.nodeValue); if (!v || (n.parentElement && n.parentElement.closest('.ensar-etiket'))) continue;
        const rg = document.createRange(); rg.selectNodeContents(n); const rr = rg.getBoundingClientRect(); if (!rr.width) continue;
        const k = sutunBul(L, (rr.left + rr.right) / 2); if (metin[k]) metin[k].push(v);
      }
      const al = k => metin[k].join(' ').replace(/^[•●○◦·\s]+/, '').replace(/[⋮︙\s]+$/, '').trim();
      const a = e.closest('a[href]') || satir.querySelector('a[href]');
      sonuc.push({ tr: satir, hucre: e.closest('a') || e, o: { no: t, ref: al('ref'), musteri: al('ad'), durum: ((/(onay bekliyor|onaylandı|hazırlanıyor|kargoya verildi|teslim edildi|[iİ]ptal edildi|tedarik sürecinde|kişisel sipariş durumu \d+|hatalı ödeme|sonuçlanmamış ödeme)/i.exec(al('du')) || [])[1] || al('du')), tarih: al('tar'), tutar: al('top'), url: a ? a.href : '' } });
    }
    return sonuc;
  }
  const gunFarkli = z => new Date(z).toDateString() !== new Date().toDateString();
  // fatura kesilmiş (Hazırlanıyor) ama kargo çıktısı hiç görülmemiş: paket hazırlanmamış olabilir
  const CIKTISIZ = (k, durum) => !!(k && k.fatura && !k.iptal && !(k.cikti || []).length && !k.fatura.ilkGorus && !k.fatura.el && !k.kapaliGeldi && /hazırlan|hazirlan/i.test(durum || k.durum || ''));
  const KARGO_BEK = (k, durum) => k && k.fatura && !k.iptal && /hazırlan|hazirlan/i.test(durum || k.durum || '') && gunFarkli(k.fatura.z);
  const ETK = 'display:inline-block;padding:0 7px;border-radius:9px;font:600 11px/1.65 Segoe UI,system-ui,sans-serif;white-space:nowrap;vertical-align:middle;text-decoration:none;max-width:100%;overflow:hidden;text-overflow:ellipsis;';
  const ACIK_DURUM = s => !/hazırlan|hazirlan|kargo|teslim|tamamlan|gönderil|gonderil|sevk|[iİ]ptal|[iİ]ade|hatalı ödeme|hatali odeme|sonuçlanmamış|sonuclanmamis/i.test(s || '');
  let listeAnahtar = '', listeZaman = 0, listeKayit = {}, listeOzet = null, listeSon = [];
  function listeEtiketle(L, satirlar) {
    let son = null, nC = 0, nB = 0, nY = 0, nK = 0, nX = 0;
    satirlar.forEach(({ tr, o }) => { const k = listeKayit[o.no]; const c = k && k.cikti || []; if (c.length && (!son || c[c.length - 1].z > son.z)) son = { no: o.no, z: c[c.length - 1].z }; });
    satirlar.forEach(({ tr, hucre, o }) => {
      tr.querySelectorAll('.ensar-etiket').forEach(x => x.remove());
      tr.style.boxShadow = '';
      const k = listeKayit[o.no], c = k && k.cikti || [];
      const durum = o.durum || (k && k.durum) || '';
      let h = '';
      const kargoN = c.filter(x => /kargo/i.test(x.b || '')).length;
      if (c.length) {
        nC++;
        if (k.fatura || (!ACIK_DURUM(durum) && !(k.faturaSor && /kargo|teslim|tamamlan|gönderil|sevk/i.test(durum)))) h += `<span style="${ETK}background:#DDF3E5;color:#22633b" title="Çıktı alındı, fatura kesildi">✓ ${gunSaat(c[c.length - 1].z)}</span>`;
        else if (k.faturaSor && !k.iptal && /kargo|teslim|tamamlan|gönderil|sevk/i.test(durum)) { nB++; h += `<span style="${ETK}background:#B3261E;color:#fff" title="Hazırlanıyor'a geçmeden ${durum} oldu: faturası kesildi mi? Sipariş sayfasındaki 🧾 Faturayı kestim ile işaretle">⚠ fatura kesildi mi?</span>`; }
        else { nB++; h += `<span style="${ETK}background:#FDE3CF;color:#a0501a" title="Çıktı alındı (${gunSaat(c[c.length - 1].z)}), fatura bekliyor">⎙ fatura? ${gunSaat(c[c.length - 1].z).split(' ')[0]}</span>`; }
        if (kargoN > 1) h += `<span style="${ETK}background:#B3261E;color:#fff" title="Kargo bilgisi ${kargoN} kez yazdırıldı: aynı paket iki kez hazırlanmasın">⚠ ${kargoN} kez çıktı</span>`;
      } else if (CIKTISIZ(k, durum)) { nX++; h += `<span style="${ETK}background:#B3261E;color:#fff" title="Faturası kesildi ama kargo çıktısı alınmadı: paket hazırlandı mı?">⚠ çıktı yok</span>`;
      } else if (ACIK_DURUM(durum) && !/onay bekliyor/i.test(durum)) { nY++; h += `<span style="${ETK}background:#E6EEFB;color:#2e5aa8" title="Bu sipariş hiç yazdırılmadı">yazdırılmadı</span>`; }
      if (KARGO_BEK(k, durum)) nK++;
      if (KARGO_BEK(k, durum)) h += `<span style="${ETK}background:#FBE3D9;color:#9a3412" title="Faturası kesildi, hâlâ Hazırlanıyor: kargo takip bilgisini gir, durumu Kargoya Verildi yap">📦 kargo?</span>`;
      if (k && k.kargo) {
        const kg = k.kargo, ok = kg.emin || kg.onay, tYap = kg.teslim && !/teslim|tamamlan/i.test(durum);
        if (tYap) h += `<span style="${ETK}background:#DCE8FB;color:#1d4ed8" title="Kargo ${kisaT(kg.teslim.tarih)} ${kg.teslim.saat || ''} teslim edildi${kg.teslim.alan ? ' (' + kg.teslim.alan.replace(/"/g, '') + ')' : ''}: durumu Teslim Edildi yap">📬 teslim ${kisaT(kg.teslim.tarih)}</span>`;
        const gitti = /kargo|teslim|tamamlan/i.test(durum) && ok;
        h += `<span class="ensar-kop" data-t="${kg.takip}" style="${ETK}background:${gitti ? '#EEEEEE;color:#555' : ok ? '#DDF3E5;color:#22633b' : '#FDE3CF;color:#a0501a'};cursor:copy" title="${ok ? '' : 'Emin değilim: ' + String(kg.alici || '').replace(/"/g, '') + ' · '}${kg.takip} · Tıkla: takip numarasını kopyala">🚚${ok ? '' : '?'} ${String(kg.takip).slice(-6)} ⧉</span>`;
      }
      const bz = k && (k.benzer || []).filter(n => !(k.benzerOk || []).includes(n));
      if (bz && bz.length && !k.iptal) h += `<span style="${ETK}background:#FFF1C2;color:#7a5a00" title="Aynı müşterinin yakın tarihli başka siparişi: tek pakette mi, ayrı mı?">👥 ${bz.map(n => '#' + n).join(' ')}</span>`;
      if (k && k.takipUyari && !k.iptal) h += `<span style="${ETK}background:#B3261E;color:#fff" title="Girilen takip no ${k.takipUyari.takip} kargoda ${String(k.takipUyari.alici || '').replace(/"/g, '')} adına">⚠ takip no başkasının</span>`;
      if (k && k.kargo && k.kargo.sorun) h += `<span style="${ETK}background:#B3261E;color:#fff" title="${(k.kargo.durumK || '').replace(/"/g, '')}">🚨 ${k.kargo.sorun}</span>`;
      const ETAD = { iptal: 'İptal', iade: 'İade', degisim: 'Değişim', teslimat: 'Teslimat değişikliği', bekle: 'Bekletiliyor', diger: 'Not' };
      if (k && k.etiket && ETAD[k.etiket]) h += `<span style="${ETK}background:#F3E8D8;color:#7a4a20" title="${String(k.not || '').replace(/"/g, '&quot;')}">🏷 ${ETAD[k.etiket]}</span>`;
      if (k && k.arama && !k.arama.bitti) h += `<span style="${ETK}background:#EDE5FA;color:#5b2ea8" title="${(k.arama.konu || '').replace(/"/g, '&quot;')}">📞 ${k.arama.saat}</span>`;
      if (son && son.no === o.no) { h += `<span style="${ETK}background:#FFC20E;color:#1E1E1E;font-weight:800" title="En son çıktı aldığın sipariş">EN SON</span>`; tr.style.boxShadow = 'inset 5px 0 0 #FFC20E'; }
      if (h) { const sp = document.createElement('span'); sp.className = 'ensar-etiket'; sp.style.cssText = 'display:flex;flex-wrap:wrap;gap:3px;margin:4px 0 0;max-width:150px'; sp.innerHTML = h; hucre.insertAdjacentElement('afterend', sp);
        sp.querySelectorAll('.ensar-kop').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); const t0 = b.textContent; navigator.clipboard.writeText(b.dataset.t).then(() => { b.textContent = '✓ kopyalandı'; setTimeout(() => { b.textContent = t0; }, 1500); }); }, true)); }
    });
    listeOzet = { nC, nB, nY, nK, nX, son };
  }
  // ödemesi tamamlanmamış denemeler (gerçek sipariş değil): bu sayfalarda ve bu durumdaki satırlarda kayıt yok, etiket yok
  const ODEME_YOK = /hatalı ödeme|hatali odeme|sonuçlanmamış|sonuclanmamis/i;
  const odemeSayfasi = () => /[?&]paymentStatus=(failed|in_transaction)/i.test(location.search);
  async function listeTara(L) {
    if (odemeSayfasi()) { document.querySelectorAll('.ensar-etiket').forEach(e => e.remove()); listeOzet = null; return; }
    const satirlar = listeSatirlari(L).filter(x => !ODEME_YOK.test(x.o.durum || '')); if (!satirlar.length) return;
    listeSon = satirlar;
    const anahtar = satirlar.map(x => x.o.no + ':' + x.o.durum).join('|');
    const eksik = satirlar.some(({ tr }) => !tr.querySelector('.ensar-etiket')) && Object.keys(listeKayit).length;
    if (anahtar === listeAnahtar && Date.now() - listeZaman < 20000) { if (eksik) listeEtiketle(L, satirlar); return; }
    listeAnahtar = anahtar; listeZaman = Date.now();
    if (eksik) listeEtiketle(L, satirlar); // sayfa değişti: önce eldeki bilgiyle hemen göster, sonra tazele
    const x = await yolla('/liste', { satirlar: satirlar.map(y => y.o), uz: SURUM, host: location.hostname });
    baglanti = !!x.ok; listeKayit = x.veri || {};
    listeEtiketle(L, listeSatirlari(L)); rozetKur(); listeCiz();
  }
  function listeCiz() {
    if (!kok) return;
    const r = govde.querySelector('.r'), m = govde.querySelector('.m'); r.classList.remove('uyari', 'turuncu');
    r.classList.toggle('k', kucult);
    if (koptu) { r.classList.add('turuncu'); m.innerHTML = `<b>Ensar Asistan güncellendi</b><small>Yeni sürüm birkaç saniye içinde kendiliğinden yüklenir; bu kutu kalırsa sayfayı yenile (F5)</small>`; return; }
    if (!baglanti) { m.innerHTML = `<b>Ensar Asistan'a ulaşılamadı</b><small>Uzantıyı tarayıcıda yenile (chrome://extensions → ↻)</small>`; return; }
    const o = listeOzet || { nC: 0, nB: 0, nY: 0 };
    if (o.nX) r.classList.add('uyari'); else if (o.nB) r.classList.add('turuncu');
    m.innerHTML = `<b>Bu sayfada</b><small>${o.nX ? '⚠ ' + o.nX + ' faturalı ama çıktısız · ' : ''}${o.nK ? '📦 ' + o.nK + ' kargoya verilmedi · ' : ''}${o.nY ? '• ' + o.nY + ' yazdırılmadı · ' : ''}${o.nB ? '⎙ ' + o.nB + ' fatura bekliyor · ' : ''}${o.nC} çıktı alındı${o.son ? ' · en son #' + o.son.no + ' (' + gunSaat(o.son.z) + ')' : ''}</small>`;
  }


  // ---------- kargo takip numarası doldurucu ----------
  // IdeaSoft'ta durum "Kargoya Verildi" seçilince açılan "Kargo Firması / Kargo Takip Numarası" alanlarına
  // eşleşen gönderiyi tek tıkla yazar. Kaydet/Onayla'ya kullanıcı basar.
  let sonSatir = null; // listede en son tıklanan satırın sipariş no'su (açılan pencere hangi siparişe ait)
  window.addEventListener('mousedown', e => {
    if (!listeSon.length || !e.target || !e.target.closest) return;
    const x = listeSon.find(y => y.tr.isConnected && y.tr.contains(e.target)); if (x) sonSatir = { no: x.o.no, z: Date.now() };
  }, true);
  const gorunur = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  // Aynı yazı hem pencere başlığı hem alan etiketi olabilir ("Kargo Takip Numarası" penceresi): girişe en yakın (sonraki) etiketi al
  function alanBul(baslik) {
    let en = null;
    for (const e of document.querySelectorAll('label,div,span,p,h1,h2,h3,h4,h5')) {
      if (e.childElementCount > 2) continue;
      const tc = e.textContent; if (!tc || tc.length > 60 || norm(tc).indexOf(baslik) < 0 || e.closest('.ensar-etiket')) continue; // ucuz ön eleme
      if (norm(e.innerText) !== baslik || !gorunur(e)) continue;
      let k = e.parentElement;
      for (let i = 0; i < 4 && k; i++, k = k.parentElement) {
        const inp = [...k.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio])')].find(x => gorunur(x) && (e.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING));
        if (inp) { en = { etiket: e, inp, grup: k }; break; } // belge sırasına göre sonraki eşleşme öncekinin yerine geçer
      }
    }
    return en;
  }
  const FIRMA_AD = { aras: 'Aras Kargo', dhl: 'DHL eCommerce' };
  // İzleme dönemi: eşleşmeler doğrulanana kadar otomatik doldurma kapalı, yalnızca kopyalama var.
  const DOLDUR_ACIK = false;
  function degerYaz(inp, v) {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    inp.focus(); set.call(inp, v);
    inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function tikla(e) {
    const a = e.closest && e.closest('a[href^="javascript:" i]'), h = a ? a.getAttribute('href') : null; if (a) a.removeAttribute('href');
    try { for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) e.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, view: window })); }
    finally { if (a) setTimeout(() => a.setAttribute('href', h), 0); }
  }
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  function secenekBul(hedef, inp) {
    const n = norm(hedef);
    return [...document.querySelectorAll('li,div,span,a,button,[role=option]')].filter(e => e !== inp && !e.contains(inp) && !e.closest('.ensar-etiket') && e.childElementCount <= 2 && norm(e.innerText) === n && gorunur(e)).pop();
  }
  async function firmaSec(inp, hedef) {
    if (norm(inp.value) === norm(hedef)) return true;
    tikla(inp); inp.focus(); await bekle(350);
    let o = secenekBul(hedef, inp);
    if (!o) { degerYaz(inp, hedef.split(' ')[0]); await bekle(500); o = secenekBul(hedef, inp); }
    if (o) { tikla(o); await bekle(350); }
    return norm(inp.value) === norm(hedef) || !!o;
  }
  function doldurucu() {
    if (!document.body || document.body.textContent.indexOf('Takip Numaras') < 0) { const e = document.querySelector('.ensar-doldur'); if (e) e.remove(); return; }
    const tk = alanBul('kargo takip numarasi'); if (!tk) return;
    const fr = alanBul('kargo firmasi');
    // hangi sipariş?
    let no = '', k = null;
    const d = oku();
    if (d) { no = d.no; k = sonKayit && sonKayit.no === no ? sonKayit : null; }
    else if (sonSatir && Date.now() - sonSatir.z < 180000) { no = sonSatir.no; k = listeKayit[no] || null; }
    const grup = tk.grup;
    let el = document.querySelector('.ensar-doldur');
    const anahtar = no + '|' + (k && k.kargo ? k.kargo.takip : '') + '|' + (fr ? norm(fr.inp.value) : '') + '|' + tk.inp.value;
    if (el && el.dataset.a === anahtar && el.isConnected) return;
    if (el && el.dataset.dolu && el.dataset.no === no) { el.dataset.a = anahtar; return; } // doldurduktan sonra mesajı koru
    if (!el) { el = document.createElement('div'); el.className = 'ensar-etiket ensar-doldur'; }
    if (el.parentElement !== grup || el !== grup.lastElementChild) grup.appendChild(el);
    el.dataset.a = anahtar; el.dataset.no = no; delete el.dataset.dolu;
    el.style.cssText = 'position:static;display:block;width:auto;max-width:100%;box-sizing:border-box;white-space:normal;margin:8px 0 4px;padding:9px 11px;border-radius:10px;background:#1E1E1E;color:#fff;font:600 13px/1.45 Segoe UI,system-ui,sans-serif;border-bottom:3px solid #FFC20E';
    const g = k && k.kargo;
    if (!no) { el.innerHTML = '<span style="color:#FFC20E">E</span> Ensar Asistan: bu pencerenin hangi siparişe ait olduğunu anlayamadım. Takip numarasını elle gir.'; return; }
    if (!g) { el.innerHTML = `<span style="color:#FFC20E">E</span> #${no} için kargo eşleşmesi yok. <small style="color:#ccc;font-weight:500">Aras listesini açtıysan bu sipariş orada bulunamadı; numarayı elle gir.</small>`; return; }
    const hedef = FIRMA_AD[g.firma] || 'Aras Kargo', ok = g.emin || g.onay;
    const yanlisFirma = fr && fr.inp.value && norm(fr.inp.value) !== norm(hedef);
    const dolu = tk.inp.value.replace(/\s/g, '');
    el.innerHTML = `<div><span style="color:#FFC20E">E</span> #${no} · ${hedef}: <b style="letter-spacing:.3px">${g.takip}</b>${ok ? '' : ` <span style="color:#ffb37a">(emin değilim: ${String(g.alici || '').replace(/[<>&]/g, '')})</span>`}</div>
      ${yanlisFirma ? `<div style="color:#ffb4a8;margin-top:3px">⚠ Seçili firma "${fr.inp.value.replace(/[<>&]/g, '')}", gönderinin firması ${hedef}. ${DOLDUR_ACIK ? "Doldur'a basınca düzeltilir." : 'Firmayı ' + hedef + ' olarak değiştir.'}</div>` : ''}
      ${dolu && dolu !== g.takip ? `<div style="color:#ffb4a8;margin-top:3px">⚠ Yazılı numara eşleşen gönderiyle aynı değil.</div>` : ''}
      ${DOLDUR_ACIK ? '<button type="button" class="ensar-dbtn" style="margin-top:7px;font:inherit;font-weight:800;background:#FFC20E;color:#1E1E1E;border:none;border-radius:8px;padding:6px 14px;cursor:pointer">⬇ Doldur</button>'
        : `<button type="button" class="ensar-kbtn" style="margin-top:7px;font:inherit;font-weight:800;background:#FFC20E;color:#1E1E1E;border:none;border-radius:8px;padding:6px 14px;cursor:pointer">⧉ Takip no'yu kopyala</button><span style="color:#aaa;font-weight:500;font-size:12px;margin-left:8px">Otomatik doldurma izleme dönemi bitince açılacak</span>`}`;
    const kb = el.querySelector('.ensar-kbtn');
    if (kb) kb.onclick = e => { e.preventDefault(); e.stopPropagation(); navigator.clipboard.writeText(g.takip).then(() => { kb.textContent = '✓ Kopyalandı — alana yapıştır (Ctrl+V)'; }, () => { kb.textContent = 'Kopyalanamadı'; }); };
    if (!DOLDUR_ACIK) return;
    el.querySelector('.ensar-dbtn').onclick = async e => {
      e.preventDefault(); e.stopPropagation();
      const b = e.currentTarget; b.disabled = true; b.textContent = 'Dolduruluyor…';
      let firmaOk = true;
      const f2 = alanBul('kargo firmasi'); if (f2) firmaOk = await firmaSec(f2.inp, hedef);
      const t2 = alanBul('kargo takip numarasi'); if (t2) degerYaz(t2.inp, g.takip);
      el.dataset.dolu = '1';
      el.innerHTML = firmaOk ? `<span style="color:#9fe0b6">✓ Dolduruldu: ${hedef} · ${g.takip}</span><div style="color:#ccc;font-weight:500;font-size:12px">Kontrol et, sonra ${d ? 'üstteki Kaydet\'e' : 'Onayla\'ya'} bas.</div>`
        : `<span style="color:#ffb4a8">Takip numarası yazıldı ama firmayı seçemedim: Kargo Firması'ndan "${hedef}"i elle seç.</span>`;
    };
  }

  // ---------- izleme ----------
  let sonAnahtar = '';
  let degisti = true, sonTam = 0;
  const bizim = n => n.nodeType === 1 && (n.classList.contains('ensar-etiket') || n.id === 'ensar-asistan-rozet');
  let hemenZ = null; const hemen = () => { clearTimeout(hemenZ); hemenZ = setTimeout(() => { try { tara(); } catch (e) {} }, 250); };
  const gozcu = new MutationObserver(kay => { if (degisti) return; if (kay.some(k => !(k.target.closest && k.target.closest('.ensar-etiket,#ensar-asistan-rozet')) && !(k.type === 'childList' && [...k.addedNodes, ...k.removedNodes].length && [...k.addedNodes, ...k.removedNodes].every(bizim)))) { degisti = true; hemen(); } })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  document.addEventListener('click', () => { clearTimeout(hemenZ); hemenZ = setTimeout(() => { try { tara(); } catch (e) {} }, 350); }, true); // tıklayınca açılan pencere için beklemeden bak
  document.addEventListener('input', e => { if (!(e.target && e.target.closest && e.target.closest('.ensar-etiket'))) { degisti = true; hemen(); } }, true);
  function tara() {
    // uzantı güncellendi/yeniden yüklendi: bu kopya artık çalışmasın (yenisi sekmeye takılır)
    if (!canli()) { clearInterval(zaman); try { gozcu.disconnect(); } catch (e) {} koptu = true; try { if (listeOzet) listeCiz(); else ciz(); } catch (e) {} return; }
    try { doldurucu(); } catch (e) {} // pencere yalnızca görünürlüğü değişerek açılabilir: her turda bak (ön elemeli, hafif)
    if (!degisti && Date.now() - sonTam < 20000) return;
    degisti = false; sonTam = Date.now();
    const L = listeTablosu();
    if (L) { okunamadi = false; sonKayit = null; sonAnahtar = ''; listeTara(L); return; }
    if (listeAnahtar) { listeAnahtar = ''; listeKayit = {}; listeOzet = null; }
    const s = oku();
    if (!s) {
      // sipariş sayfasına benziyor ama okunamadıysa sessiz kalma: kullanıcı kilidin çalışmadığını bilsin
      const k = kucuk(document.body ? document.body.innerText : '');
      const benziyor = k.includes('sipariş durumu') && /kargo bilgisini|sipariş detayını/.test(k);
      if (benziyor) { okunamadi = true; rozetKur(); ciz(); sonAnahtar = 'okunamadi'; return; }
      if (kok) { kok.remove(); kok = null; sonKayit = null; } okunamadi = false; sonAnahtar = ''; return;
    }
    const a = s.no + '|' + s.durum + '|' + (s.takipGirili || '') + '|' + (s.firmaGirili || '');
    if (a === sonAnahtar) return;
    sonAnahtar = a;
    gonder(Object.assign({ tur: 'gorus' }, s));
  }
  const grup = t => { const k = kucuk(t); return k.includes('kargo') ? 'kargo' : k.includes('detay') ? 'detay' : k.includes('fatura') ? 'fatura' : 'diger'; };
  const GRUP_AD = { kargo: 'kargo bilgisi', detay: 'sipariş detayı', fatura: 'fatura çıktısı', diger: 'çıktı' };
  let izinli = null, modalAcik = false;
  // IdeaSoft'un düğmesine bizim adımıza bas. Düğmede/üst bağlantıda "javascript:" adresi varsa Chrome bunu
  // eklentinin güvenlik kuralına takar (Hatalar sayfasına kırmızı kayıt düşer); basarken adresi geçici olarak kaldır.
  function dugmeyeBas(b) {
    const a = b.closest('a[href^="javascript:" i]') || (b.matches('a[href^="javascript:" i]') ? b : null);
    const h = a ? a.getAttribute('href') : null;
    if (a) a.removeAttribute('href');
    try { b.click(); } finally { if (a) setTimeout(() => a.setAttribute('href', h), 0); }
  }
  function benzerUyar(b, s, bd) {
    if (modalAcik) return; modalAcik = true; rozetKur();
    const p = document.createElement('div'); p.className = 'perde';
    p.innerHTML = `<div class="kutu"><div class="kb" style="background:#d49b00">👥 Bu müşterinin başka siparişi de hazırlandı</div><div class="ki">
      <p><b>#${s.no}</b>${s.musteri ? ' · ' + String(s.musteri).replace(/[<>&]/g, '') : ''}</p>
      <ul>${bd.slice(0, 4).map(x => `<li><b>#${x.no}</b> — kargo çıktısı ${gunAdi(x.cikti)} alındı · ${String(x.durum || '').replace(/[<>&]/g, '')}</li>`).join('')}</ul>
      <p style="color:#555">İki ayrı paket mi gidecek, yoksa tek pakette mi birleştireceksin? Birleştireceksen bu çıktıyı almana gerek olmayabilir.</p>
    </div><div class="ka"><button class="yine">Ayrı paket, yazdır</button><button class="vaz">Vazgeç</button></div></div>`;
    govde.appendChild(p);
    const kapat = () => { p.remove(); modalAcik = false; };
    p.querySelector('.vaz').onclick = kapat;
    p.querySelector('.yine').onclick = () => { kapat(); izinli = b; dugmeyeBas(b); };
  }
  function ciftCiktiUyar(b, t, s, onceki) {
    if (modalAcik) return; modalAcik = true; rozetKur();
    const p = document.createElement('div'); p.className = 'perde';
    const c = s.cikti || [];
    p.innerHTML = `<div class="kutu"><div class="kb">⚠ Bu siparişin çıktısı zaten alındı</div><div class="ki">
      <p><b>#${s.no}</b>${s.urun ? ' · ' + s.urun.replace(/[<>&]/g, '') : ''}</p>
      <ul>${onceki.slice(-4).map(x => `<li>${gunAdi(x.z)} — ${String(x.b || '').replace(/[<>&]/g, '')}</li>`).join('')}</ul>
      <p>Fatura: ${s.fatura ? `<span class="f var">✓ kesildi (${gunAdi(s.fatura.z)})</span>` : '<span class="f yok">kesilmedi — durum: ' + (s.durum || 'Onaylandı') + '</span>'}</p>
      <p style="color:#555">Aynı ürün iki kez gönderilmesin diye yazdırmayı durdurdum. Bu siparişin paketi hazırlandı mı, kontrol et.</p>
    </div><div class="ka"><button class="yine">Yine de yazdır</button><button class="vaz">Vazgeç</button></div></div>`;
    govde.appendChild(p);
    const kapat = () => { p.remove(); modalAcik = false; document.removeEventListener('keydown', tus, true); };
    const tus = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kapat(); } };
    document.addEventListener('keydown', tus, true);
    p.querySelector('.vaz').onclick = kapat;
    p.onclick = e => { if (e.target === p) kapat(); };
    p.querySelector('.yine').onclick = () => { kapat(); izinli = b; dugmeyeBas(b); };
    setTimeout(() => p.querySelector('.vaz').focus(), 30);
  }
  window.addEventListener('click', e => {
    if (!canli()) return;
    const b = e.target && e.target.closest && e.target.closest('button,a,[role=button],[role=menuitem],li');
    if (!b) return;
    const t = temiz(b.innerText || b.textContent).replace(/^[^\p{L}\d(]+/u, '');
    if (!t || t.length > 60 || !/yazd[ıi]r|[çc][ıi]kt[ıi]/i.test(t)) return;
    const s = oku(); if (!s) return;
    if (izinli === b) { izinli = null; }
    else if (sonKayit && sonKayit.no === s.no && baglanti) {
      const onceki = (sonKayit.cikti || []).filter(x => grup(x.b) === grup(t));
      if (onceki.length) { e.preventDefault(); e.stopImmediatePropagation(); ciftCiktiUyar(b, t, sonKayit, onceki); return; }
      const bd = (sonKayit.benzerDetay || []).filter(x => x.cikti);
      if (bd.length && grup(t) === 'kargo' && !(sonKayit.cikti || []).length) { e.preventDefault(); e.stopImmediatePropagation(); benzerUyar(b, sonKayit, bd); return; }
    }
    if (Date.now() - sonFlas < 800) return; sonFlas = Date.now();
    gonder(Object.assign({ tur: 'cikti', buton: t }, s), true);
  }, true);
  const zaman = setInterval(() => { try { tara(); } catch (e) {} }, 1500);
  setTimeout(() => { try { tara(); } catch (e) {} }, 600);
})();
