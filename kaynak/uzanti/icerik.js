// Ensar Asistan — IdeaSoft sipariş sayfası okuyucu.
// Yalnızca sayfada hem "Ref No:" hem "Sipariş Durumu" yazıyorsa çalışır; başka sitelerde hiçbir şey yapmaz.
(() => {
  const ENSAR_E = 'data:image/webp;base64,UklGRrANAABXRUJQVlA4WAoAAAAQAAAAXwAAYgAAQUxQSL8GAAABoHbbtmk73tJca5/wpaJWKdu2zbhs27Zt27Zt8zl2yrZd7+y15od7c98+596ImACUXUQEDVhUVarUKKoqDUKyDNW1d/8hc8wxuKmHoHoWpP40AxDmWXm7E29+ccyHX/3w04/ffja19alrjt5iuTkASJC6EgHQZ5NTHv/AmPC/iXcfvDoAqNSLBkDWumrsXyQZo5nXaBYjSf703rnLAsikHiQD5tzj/f9I5rk5E7rlkeRfL243CAilEwEWOnUGSYvOAi06yY4D+kCkXAr0P+sjMjqLd49k65ZAKFOA7DSNzI0ljcb8tnkQpCyiWPhe0ozl9UjO3ALQciiwzUd0Z8mN+UU9kZVBkZ2bM2f5zfnsnAjFCYY8SkbWoxsnLAMtKsOizTTWa+RXayMUE7DMJHaxfiO/WwtahGLJqcxZz5GfL4uQTrHwFBrr2zhtAWgqwWxvMWe953y+j0oi1XuZs/4jL0UixXE0FuxW1Yuhxa0QUig2+se8CI9dkbPMcyuEM+YT7Z5K/wmMTO9Gkvn3n8yc+elPRtLNkzHndQkk4AJGJjeS1nzVAcNWXnT++RdfbeQhN0wiaZ7K7d91Id1RrPafeSqP5AfnrtIfNc++/m2/kjERna9JtyR7hcbETk49vAmAZllQVQ1ZJgAWu+kvWiq3bRBqC9jRnYkjuy6aAxAV1CqiAmzcSU/DyNd6qtQi2tTKmCjyy1FAhpQSMPhhxjTOrs2R1RKwM83TOCctB1UkztDzNkZPwZz3ZSKzUvR9k5FJIycsgID0Ab0foyVx/31paA2yqRmTOj9fCgFFCgZOoqeg8QTIrAT3MFXXCAQUG7DJP+Yp3MdlqHHuH5nWeDEURQe5njEF2bUOpFrAoUxrnDqHSnFY5lu3FMbzkVVTeY4xSbRDkKH4gJuYJPINVakIWPyLNMZJg0RLoFjtP6Y0fr4YtCLDLuaegjwLAaWUTnoC97gVsgrF5cyZ9K9lRcqBi2kJmPPkKoKm19M4O4KWM+hOjCm6eI+IAIqFv6OliDwFpV0h0hNEvtsfVdanewrnmRuNGFZ16NChmw8dNmzY8OHDR4wcOXLkqFGjRleOGjVq9OjRW4049v8kxs/mh1bszchG7PxvuQrBObREbuVNQ+eGFcA9yeo+cttqbzSuvav0mEJvVIdDAPT/onEdB4Fgjh8b10lV5v2tcZ1YZcE/2KAjj6myQAM7tMo8v9Ib1V5QCGb/sXFtBwXQ74tGZRxWpcfkBuXua1TBW42Kfy9Z7X5aIq/z6F8uUCG4gDFR/U+fE1JxoCeKk1vbWt5/v7n2luaW1tbWtvaOjs4xY8eOHVc5dtzYMZ2dHe3tba0tVZubm1uaW96bcGlWodicnsL9/3WgKFBERWsUQXrFkn/QEtB4IKSIEgsGtTOmuRuNUQR3ME/h/Kx/Y0CGIxlTkL4ztCEErPMrLYXxRag0ApGmdsYU7n9tjtAIEHAZPQUjX+kdpCwCSDrBel1MG3kAQkkEs/WAJAOy8e5JnD8sAy2FoumNGwIkmeIYWhIa24cglCBg4OPkrb2h6Rb6xi0JI59sQlaUZFj4Tcac9/ZBSCSKKxjTMPLBvgjFBGDoh8zJnI82QdIgYLmfaWnofHkhqCYTFfS74H8aSRqfGYyQBgHXpTN+tC2gQVJoBmB0O+msGvn8YIQ0Iov8aJ6GjIy3LQFopt2QkAHZmo/mjM5ZdvH5gdAkUJxMS0Ujf7lkDQAQEVFVEREAmGPHR3Myslbj63MiJBHpP5aWijTy5+ePX7knag2L7XXHZJLGbka+PQ+yFAjYNDdPRs9J/jn1kbP323ropptvvf/ZD034laTnzm7nfHcuaApRXMmYjrTo7HaMzpTGtvmhCSDav4VWAEl3t1m7O5NHdiwETQDB8j/SCilvzrZ5IAkQsM2/Zo2AOd/tm0QUR9G8EUTekAZQnEvz+vuf9yoSieJSRq8zj3ykHxSJVfUi0urKnPf1gyK5CE40xjqK5CUZBAUKsPMPtLox/rQPoChUFKs0k7EuItm+OlRQdMCAy7uYW+k8suuqgchQwgCM6CStXG7k+NFAQClFMOC4r0i3srg5+d2pgyCCsiqw4BW/kTF6CTw38perFgECSqwBWPzymSSjF+MeSc64ZBEgKMqtAsxzyEtdJGnRzLvjbmZOkv88tf9cgCjKLxnQZ9WTmv9k1ZjXbqy0n185YrkeQCaoT80AyCK73fjOR7+w2/99M/n580fNDQCZon5FBZXzrLXt4eddf+/jz7344vNPPXzHVaftM3zZ/qgUFdS7aCaoHnr16dO7h6C6BhUUDQBWUDggygYAAFAiAJ0BKmAAYwA+HQyEQSEGAquSBABxLOAZA+ny99tkvfbnnV/0fqM2ynmI/iH93/aD3m/9F6v/QA/ZXrJP2x9gD+Gf2L04fYr/cD9yPgE/jn9q/+PWAcCB25/46vU4AzQurP/V/KT57+ch6Z9gT+Y/2P0jvXV+1XsTfsiWLAzOkv5WAawz79O7nM6UOnXz6ZIY4n7nk2q/Jf9f9fYRHZ0mIRoneqX+G38KqyoiXoeX+wizsYyfD9QwO1f8gGoQOF/pX+hVqryJstmAyvpwesxFTsb7qzUAhjJrjp5xF9ZJKZwIC7IqVFoUvH5RnVJ92iRFIjhPGrGiirU52WtS/LZo5BSK0oK1nIc71mnkpMbqZCKAef3PZFI/hQAA/v9gGk07posGb3zH96+O8F77pkgYGmQbK+SVpAI7lGRrSvbi4TmvQHhyUJ5feVs/cEZ5cydsQ81d5YPOLgz/4c15llJgUp/0UNum6focru3RO7bJd+AxM1Kf/HrB/n5G5OdBhziSqezbjZs33/fYaOy/hzS6l+69Yw7TObxV+ZLf8u1JwNjLdGbgTBROeVeyLga0yeqUQbdWbg/xON4ETC/i2aoNRfqrhXE6Z+c3fMmDMyf92A6WgfQW7Codk91SHkuwyOl+MGBKU6EPx5N685ruqO/2BBdHNMYavmZfieUmawn8aSlGaI74UiUHTaqJZqd20zIxuQmKA729cyMjummafHtp047DcHYpLFto6D35B3IFyh7jE+DPQ3i8NawSTEpsc8EaJNMxyNFEhpUa82o3Gu7FC+zeIf937y5CeiHWL+IZAWfriuUZQ4YIBBM1TUiAfXr2drV6tAkAM4kZfLHNviu7dxaH9lJIV3k4pbexvIiZ8eBLptX2LR55YPtVgNq0wTzJWKTSQf250/CBU018PS9dtR1DC0ujR1PlJctTfVNgcUbWPFPr/DmJ6Wc4E/WdNe9+WTAP0Z0+c66a7I+kvP6caDW3Rbnfhw2LVR4Zs2dmj20mEgcUk5+YWrAQuk6HP+hLQ7h2/jCf3PDeta5OnLag2wI3zVjN3PnF0uaZnqoJBkcyQUYOs+5O1Aj/6dfZJ5xDQrgJbp+UybAXAR7mafybeykbGk4sZMai6xtAErdr/Xl3n/dkVWAITg2uwuOw44Lwe6RWp1SZWPACdzs7lBG0lb/KiNjyZmlph0//hhsJFCRDNVU7T886+pB659a/5xoh7/usuHWS23Tj+jOalBGk8XX/b1p9R/gA57SEJPjVW2kYvVR8Yf8qdZBAo8NFovQ/gXDkI3KIwWmDixIP7z3Uo0q+OkiRR8vAFA5nmxX8vc1eJAGzzhJSjv5x888CdCLfk99PO/tiu//8pn/b/8THB/9XNhcx35ND7AhKB8fX+wt1KFR94fkpV0nGnRqBIUP9i+mstR5e9jX+gPxf8dgroP32ETQBOgkj4MTwbJSBRCOB6rbuy6hLUOcu2vW9N4/6s/tes4hwZ7uraAqBaTS6Atjd51CyMoxoteqO0qbuKR6OmcZC/DIlyVCSOC2s4BpkbPMiWzANbIOXD1W9tBiCdE0amVR3q1MecWuFbLq+yZA1dVKS8QwGa7ZosMWILGrbTWBp5VZc+CW5izkxM+5ZcLr1tqoF/fINq5h5azUbKeC4N7EUaJ+9KUOKH/HfzWv2yk6jRrmLFUjRdneNs91SbGCE40DkeIJDqMkOlsq+mUUibgNhO4PUyzg7lnzc6+UfSkrkeCMwNsE3jQPD19PbCxILYXH4mOQNui+ViUqppmE+b+vbWkUTTwAk69WcuLMrJWNHQgCm4XqctzojUl5MUfSgKaF6+yLIVf/TA/njYI4VTmtYR24Ccq7dVykDRZB+oS9ieOqHzgJaBKQWIcpOSlNKgAc1ogtWQgKjz/bvLOhjGeHfSxVTWOsOjAlJcXplvefbfiEiq8a3+jUqbmcxX+xw0eH+Ere8NKQf+1WV7CEmUpKx6Reno/mCbbVkC/iIk7ME6CK2rbrW9NJwHG3BO2tvnIc+6q5DRnVUX1A/Whn971mr//eI1qo/Xo7dhDTt7m/VN92W4OF0faF1qZ1/t9VCNqwYKq48i4m4iUB+Bg/FiRipSRgS77iEZSL7s84t2zcs5yasYUroi9aDm1xT62lnc80GBOCHYs+ESrVivXyXVx9TPRnA+vS0DsC/owLl23bnzJ0v3HBClZWN+mnV/C9Gs2bdZ71wncONCAEtFd4xFLFP3UyocK4QnOJO8ocDx7mgBMbtYJ6+/4/excNSm6PuCMWQJHfoH8gXaeO4cLzKPvMd6+9JIkbFfeM1AOzOM0qKYAAAAAA=';
  if (window.__ensarSiparis) return; window.__ensarSiparis = true;
  // hız ölçümü (teşhis): sayfa açılışından karta kadar nerede zaman geçiyor
  let ZM = { t0: 0, betik: performance.now(), url: location.href, bekle: '' };
  // uzantı güncellenince eski betiğin bıraktığı kutu/etiketler: temizle (yenisi çizecek)
  document.querySelectorAll('#ensar-not,#ensar-kargo-sira,#ensar-asistan-rozet,.ensar-etiket,.ensar-doldur,#ensar-asistan-yazdir,#ensar-asistan-kart,#ensar-asistan-stil2').forEach(e => e.remove());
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
  // IdeaSoft API bağlantısı (isteğe bağlı): izin verilince IdeaSoft mağaza adresine ?code=…&state=… ile döner. Kodu programa ilet, adresten sil.
  try {
    const q = new URLSearchParams(location.search);
    if (q.get('code') && q.get('state') && !/^\/(panel|admin)/.test(location.pathname)) {
      const code = q.get('code'), state = q.get('state');
      q.delete('code'); q.delete('state'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
      yolla('/api-kod', { code, state }).then(x => {
        const v = x && x.veri, d = document.createElement('div');
        d.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:2147483647;background:#1c1c1c;color:#fff;font:600 14px system-ui;padding:14px 18px;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.3)';
        d.textContent = v && v.ok ? 'Ensar Asistan: IdeaSoft API bağlandı ✓ Bu sekmeyi kapatabilirsin.' : 'Ensar Asistan: API bağlanamadı — ' + ((v && v.hata) || 'program kapalı mı?');
        (document.body || document.documentElement).appendChild(d); setTimeout(() => d.remove(), 12000);
      });
    }
  } catch (e) {}
  // IdeaSoft izin sayfası "API izniniz bulunmamaktadır" derse: ne yapılacağını söyle
  try {
    if (/^\/panel\/auth/.test(location.pathname)) setTimeout(() => {
      if (!/api izniniz bulunmamaktad/i.test((document.body && document.body.innerText) || '')) return;
      const d = document.createElement('div');
      d.style.cssText = 'position:fixed;left:50%;top:20px;transform:translateX(-50%);z-index:2147483647;max-width:560px;background:#1c1c1c;color:#fff;font:500 14px/1.5 system-ui;padding:14px 18px;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.3)';
      d.innerHTML = '<b style="color:#FFC20E">Ensar Asistan:</b> Bu API kaydına IdeaSoft\'ta henüz izin verilmemiş.<br>Panel → <b>Entegrasyonlar → API</b> → Ensar Asistan → <b>İzin Yönetimi → İzin ekle</b>: <b>Sipariş</b> için <b>Okuma/Yazma</b> seç, kaydet. Sonra programda tekrar <b>Bağlan</b>\'a bas.';
      (document.body || document.documentElement).appendChild(d);
    }, 800);
  } catch (e) {}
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
  // gözlem zamanı: bu sekmede bir siparişin durumu ekranda İLK ne zaman böyle görüldü. Yeniden okumada (sekmeler arası tazeleme)
  // değişmez → açık kalmış eski bir sekme bayat durumu programa 'yeni' diye yazamaz (Teslim Edildi ↔ Hazırlanıyor gidip gelmesi).
  const GZ = {};
  function gozlem(no, d) { if (!no) return 0; const k = GZ[no]; if (!k || k.d !== (d || '')) GZ[no] = { d: d || '', z: Date.now() }; return GZ[no].z; }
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
  // sepet satırları: {ad, adet, stok, barkod, tutar (KDV hariç satır tutarı, TL)} — Logo'daki fişle satır satır karşılaştırmak için
  function kalemler(metin) {
    const k = kucuk(metin), i = k.indexOf('sepetim'); if (i < 0) return [];
    const j = k.indexOf('ara toplam', i), parca = metin.slice(i + 7, j > i ? j : undefined), out = [];
    for (const sat of parca.split('\n')) {
      const h = sat.split('\t').map(temiz).filter(Boolean); if (h.length < 3) continue;
      const ai = h.findIndex(c => /^x\s*\d+([.,]\d+)?$/i.test(c)); const ti = h.length - 1;
      if (ai < 1 || !/[\d.,]+\s*tl$/i.test(h[ti])) continue;
      const ad = h.slice(0, ai).find(c => /\p{L}{3,}/u.test(c)) || '';
      const ara = h.slice(ai + 1, ti), barkod = ara.find(c => /^\d{8,14}$/.test(c)) || '', stok = ara.find(c => c !== barkod) || '';
      out.push({ ad: ad.slice(0, 120), adet: Number(h[ai].replace(/[^\d.,]/g, '').replace(',', '.')) || 1, stok: stok.slice(0, 40), barkod, tutar: h[ti].replace(/\s*tl$/i, '') });
      if (out.length >= 30) break;
    }
    return out;
  }
  function alanOku(metin, etiketler, tam) {
    const satirlar = metin.split('\n');
    for (let i = 0; i < satirlar.length; i++) {
      const k = kucuk(temiz(satirlar[i]));
      const et = etiketler.find(e => k === e || (!tam && k.startsWith(e + ' ')) || k.startsWith(e + ':') || k.startsWith(e + '\t'));
      if (!et) continue;
      let parca = satirlar[i].split(/\t|:/).map(temiz).filter(Boolean).slice(1).join(' ').trim();
      for (let j = i + 1; !parca && j < Math.min(i + 3, satirlar.length); j++) parca = temiz(satirlar[j]).replace(/^:\s*/, '');
      if (parca && parca.length < 80) return parca;
    }
    return '';
  }
  // Ref No "ORDER-…" olan siparişler Ziraat Bankası sanal POS'undan geçer: virman girilecek, gözden kaçmasın
  // Vergi Numarası alanına TC kimlik (11 hane) yazılmışsa: Logo vergi no'dan cari kurar, o TC'ye bağlı şirkete fatura kesilebilir
  const tcGecerli = n => { if (!/^[1-9]\d{10}$/.test(n)) return false; const d = n.split('').map(Number); const t1 = (d[0] + d[2] + d[4] + d[6] + d[8]) * 7 - (d[1] + d[3] + d[5] + d[7]); return ((t1 % 10) + 10) % 10 === d[9] && d.slice(0, 10).reduce((a, b) => a + b, 0) % 10 === d[10]; };
  // etiket satırından yalnızca rakamlı değer (boş alan bir sonraki satırı almasın)
  const rakamAlan = (bolum, etiketler) => {
    const L = bolum.split('\n').map(temiz);
    for (let i = 0; i < L.length; i++) { const k = kucuk(L[i]); if (!etiketler.some(e => k === e || k.startsWith(e + ' ') || k.startsWith(e + ':') || k.startsWith(e + '\t'))) continue;
      let v = L[i].split(/\t|:/).slice(1).join(' ').replace(/\s/g, ''); if (!v && L[i + 1] && /^:?\s*[\d\s]+$/.test(L[i + 1])) v = L[i + 1].replace(/[:\s]/g, '');
      return /^\d{5,15}$/.test(v) ? v : ''; }
    return '';
  };
  const ziraatMi = ref => /^ORDER-/i.test(String(ref || '').trim());
  // fatura / teslimat bölümünü alan alan oku (Logo cari kartı ve sevk adresi için tek tek kopyalanır)
  function bolumAlanlar(bolum) {
    const H = bolum.split('\n'), L = H.map(temiz);
    const etk = /^(adı soyadı|ad soyad|firma adı|ünvan|e-?mail|e-?posta|teslimat adresi|fatura adresi|adres|telefon|cep telefonu|vergi numarası|vergi no|vergi dairesi|tc kimlik numarası|t\.?c\.? kimlik no|e-fatura kullanıcısı mı\??)\s*(?::|\t|$)/i;
    const out = {};
    for (let i = 0; i < L.length; i++) {
      const m = etk.exec(kucuk(L[i])); if (!m) continue;
      const anahtar = m[1];
      const deg = [], ilk = temiz(H[i].includes('\t') ? H[i].split('\t').slice(1).join(' ') : L[i].slice(m[0].length)).replace(/^[:\s]+/, '').trim(); if (ilk) deg.push(ilk);
      for (let j = i + 1; j < Math.min(i + 6, L.length); j++) { const t = L[j].replace(/^:\s*/, ''); if (!t) continue; if (etk.test(kucuk(L[j]))) break; if (!/adres/.test(anahtar)) { if (!deg.length) deg.push(t); break; } deg.push(t); }
      if (!out[anahtar]) out[anahtar] = deg;
    }
    const tek = k => (out[k] || []).join(' ').trim();
    const ilk = (...l) => { for (const k of l) { const v = tek(k); if (v) return v; } return ''; };
    const adrSat = out['teslimat adresi'] || out['fatura adresi'] || out['adres'] || [];
    let ilce = '', il = '', sokak = adrSat.slice();
    const yer = adrSat.length ? adrSat[adrSat.length - 1] : '';
    const p = yer.split('/').map(temiz).filter(Boolean);
    if (p.length >= 3 && /t[üu]rkiye/i.test(p[p.length - 1])) { ilce = p[p.length - 3]; il = p[p.length - 2]; sokak = adrSat.slice(0, -1); }
    else if (p.length === 2 && adrSat.length > 1) { ilce = p[0]; il = p[1]; sokak = adrSat.slice(0, -1); }
    const rakam = v => (/^[\d\s]+$/.test(v) ? v.replace(/\s/g, '') : '');
    return { ad: ilk('adı soyadı', 'ad soyad', 'firma adı', 'ünvan').slice(0, 160), eposta: ilk('e-mail', 'email', 'e-posta', 'eposta').slice(0, 120),
      adres: temiz(sokak.join(' ')).slice(0, 300), ilce: ilce.slice(0, 60), il: il.slice(0, 60),
      tel: (ilk('cep telefonu', 'telefon').replace(/[^\d+ ()]/g, '').trim() || '').slice(0, 30),
      vergiNo: rakam(ilk('vergi numarası', 'vergi no')).slice(0, 15), vergiDairesi: ilk('vergi dairesi').slice(0, 80), tc: rakam(ilk('tc kimlik numarası', 't.c. kimlik no', 'tc kimlik no')).slice(0, 15), efatura: ilk('e-fatura kullanıcısı mı?', 'e-fatura kullanıcısı mı').slice(0, 10) };
  }
  function oku() {
    if (!document.body) return null;
    const metin = document.body.innerText || '', k = kucuk(metin);
    if (!/ref\s*no\s*:/.test(k)) { ZM.bekle = 'Ref No'; return null; }
    // "Sipariş Durumu" kutusu sayfaya geç gelebiliyor: beklemeden oku, durum gelince kart tazelenir
    if (!k.includes('sipariş durumu') && !/sepet detayı|kargo bilgisini|sipariş detayını/.test(k)) { ZM.bekle = 'sayfa içeriği'; return null; }
    const no = siparisNo(metin); if (!no) { ZM.bekle = 'sipariş no'; return null; }
    const ref = ((/ref\s*no\s*:\s*([a-z0-9-]{4,})/.exec(k) || [])[1] || '').toUpperCase();
    const tarih = (/ref\s*no\s*:\s*[a-z0-9-]+\s*-\s*(\d{2}[./]\d{2}[./]\d{4}\s+\d{2}:\d{2}(?::\d{2})?)/.exec(k) || [])[1] || '';
    const kdvTutar = ((/(?:^|\n)\s*kdv\s*:?\s*([\d.,]+)\s*tl/.exec(k) || [])[1] || '');
    const kargoUcret = ((/kargo ücreti\s*:?\s*([\d.,]+)\s*tl/.exec(k) || [])[1] || '');
    const tutar = ((/genel toplam\s*:?\s*([\d.,]+\s*tl)/.exec(k) || /kdv dahil\s*:?\s*([\d.,]+\s*tl)/.exec(k) || [])[1] || '').replace(/tl$/, 'TL');
    // "Müşteri Notu" gibi satırlar ad sanılmasın; adres gibi görünen değer ad olarak alınmaz
    const adGibi = v => v && !/(^|[\s.,])(mahalle|mahallesi|mah\.|mh\.|cadde|caddesi|cad\.|cd\.|sokak|sok\.|sk\.|bulvar|apt|apartman|daire)([\s.,]|$)/i.test(v) && !/(^|\s)no\s*[:.]?\s*\d/i.test(v) ? v : '';
    const musteri = adGibi(alanOku(metin, ['adı soyadı', 'ad soyad'])) || adGibi(alanOku(metin, ['müşteri adı', 'müşteri adı soyadı', 'müşteri'], true));
    const telefon = alanOku(metin, ['cep telefonu', 'telefon']).replace(/[^\d+ ]/g, '').trim();
    // teslimat bölümü: kargo etiketindeki alıcı adı ve il (kargo eşleştirmesi için)
    let alici = '', il = '', teslimAdres = '', faturaAd = '', faturaAdres = '', vergiNo = '', fatB = null, sevkB = null;
    // adres birkaç satıra yayılır: etiketten sonra telefon/e-posta gibi bir sonraki etikete kadar topla
    const adresAl = (bolum, etiketler) => {
      const L = bolum.split('\n').map(temiz); const i = L.findIndex(x => etiketler.some(e => kucuk(x) === e || kucuk(x).startsWith(e + ' ') || kucuk(x).startsWith(e + ':') || kucuk(x).startsWith(e + '\t')));
      if (i < 0) return ''; const out = []; const ilk = L[i].split(/\t|:/).slice(1).map(temiz).filter(Boolean).join(' '); if (ilk) out.push(ilk);
      for (let j = i + 1; j < Math.min(i + 6, L.length); j++) { const t = L[j].replace(/^:\s*/, ''); if (!t) continue; if (/^(telefon|cep telefonu|e-?mail|e-?posta|vergi|tc|t\.c|adı soyadı|ad soyad|firma|posta kodu|fatura bilgileri|teslimat bilgileri)/i.test(t)) break; out.push(t); }
      return temiz(out.join(' ')).slice(0, 300);
    };
    const ti = k.indexOf('teslimat bilgileri');
    // "Teslimat ve Fatura Bilgileri" başlığına değil, teslimattan sonraki "Fatura Bilgileri" bölümüne bak
    const fbi = ti >= 0 ? k.indexOf('fatura bilgileri', ti + 10) : k.replace('teslimat ve fatura bilgileri', '#'.repeat(28)).indexOf('fatura bilgileri');
    if (fbi >= 0) { let son = fbi + 1500; ['sipariş detayı', 'sepet detayı', 'hediye paketi'].forEach(e => { const x = k.indexOf(e, fbi + 10); if (x > fbi && x < son) son = x; }); const fb = metin.slice(fbi, son); faturaAd = alanOku(fb, ['adı soyadı', 'ad soyad', 'firma adı', 'ünvan']); faturaAdres = adresAl(fb, ['adres', 'fatura adresi']); vergiNo = rakamAlan(fb, ['vergi numarası', 'vergi no', 'vergi kimlik numarası']); try { fatB = bolumAlanlar(fb); } catch (e) {} }
    if (ti >= 0) {
      const fi = k.indexOf('fatura bilgileri', ti), bolum = metin.slice(ti, fi > ti ? fi : ti + 1500);
      alici = alanOku(bolum, ['adı soyadı', 'ad soyad']);
      try { sevkB = bolumAlanlar(bolum); } catch (e) {}
      teslimAdres = adresAl(bolum, ['teslimat adresi', 'adres']);
      const adr = bolum.split('\n').map(temiz).find(x => /\/\s*t[üu]rkiye\s*$/i.test(x));
      if (adr) { const p = adr.split('/').map(temiz).filter(Boolean); if (p.length >= 3) il = p[p.length - 2]; }
    }
    // IdeaSoft'a girilmiş takip numarası (Kargoya Verildi alanı): eşleştirmenin doğruluğunu ölçmek için
    let takipGirili, firmaGirili;
    try { const t = alanBul('kargo takip numarasi'); if (t) takipGirili = t.inp.value.replace(/\s/g, ''); const f = alanBul('kargo firmasi'); if (f) firmaGirili = temiz(firmaDeger(f)); } catch (e) {}
    const odeme = alanOku(metin, ['ödeme türü', 'ödeme tipi']);
    // müşterinin seçtiği kargo firması (Sipariş Detayı → "Kargo Firması : DHL eCommerce")
    // yalnızca "Sipariş Detayı" bölümünden (açık "Kargo Takip Numarası" penceresindeki seçim sanılmasın)
    // başlık satırı aranır: üstteki "Sipariş Detayını Yazdır" düğmesi de 'sipariş detayı' ile başlar (2.9.1'e kadar oradan okunup firma çoğu siparişte boş kalıyordu)
    const sdm = /(?:^|\n)[^\S\n]*sipariş detayı[^\S\n]*(?=\n)/.exec(k), sdB = sdm ? metin.slice(sdm.index, sdm.index + 1500) : '';
    const ksH = sdB ? alanOku(sdB, ['kargo firması']) : '';
    const kargoSecili = /aras|dhl|mng|yurti|ptt|sürat|surat|ups|sendeo/i.test(ksH) ? ksH : '';
    // sepet altı hesap: "Hediye Çeki İndirimi : 423,12 TL" (KDV hariç, ürünlerden düşülür). Logo'da iskonto olarak girilir
    let hesap;
    { const ai = k.indexOf('ara toplam'), gi = ai >= 0 ? k.indexOf('genel toplam', ai) : -1;
      if (gi > ai) { const L = metin.slice(ai, gi).split('\n').map(temiz), tl = x => (/([\d.]+,\d{2})\s*tl\s*$/i.exec(x) || [])[1] || '';
        const ind = L.filter(x => /[iİ]ndirim/.test(x) && !/dahil/i.test(x) && tl(x)).map(x => ({ ad: temiz(x.replace(/:?\s*-?\s*[\d.,]+\s*tl\s*$/i, '').replace(/[:\s]+$/, '')).slice(0, 40), tutar: tl(x) })).slice(0, 4);
        hesap = { ara: tl(L[0]), kargo: L.some(x => /^kargo/i.test(x)), indirim: ind }; } }
    let banka;
    if (/havale|eft/i.test(odeme)) {
      const bi = k.indexOf('banka hesapları');
      if (bi >= 0) { const parca = metin.slice(bi, bi + 400); const ad = (/banka\s*:\s*([^\n-]+?)\s*-/i.exec(parca) || [])[1] || ''; const ib = (/TR\d{2}(?:\s?\d{4}){5}\s?\d{2}/i.exec(parca) || [])[0] || ''; if (ad || ib) banka = { ad: temiz(ad), iban: ib.replace(/\s/g, '').toUpperCase() }; }
    }
    // fatura ile teslimat farklı mı (ad ya da adres): fatura keserken gözden kaçmasın
    const adN = t => kucuk(t).replace(/[^a-zçğıöşü0-9]/g, '');
    const adrN = t => kucuk(t).replace(/türkiye|turkiye/g, ' ').replace(/mahallesi|mahalle|\bmah\b\.?|\bmh\b\.?/g, ' mah ').replace(/caddesi|cadde|\bcad\b\.?|\bcd\b\.?/g, ' cad ').replace(/sokağı|sokak|\bsok\b\.?|\bsk\b\.?/g, ' sok ').replace(/numara|\bno\b/g, ' no ').replace(/[^a-zçğıöşü0-9]+/g, ' ').trim().split(' ').filter(Boolean).sort().join(' ');
    const fark = [];
    // ad farkı (ör. 'Mustafa Aydın' / 'Mustafa Aydın - May Otomasyon') uyarı DEĞİL: kullanıcı isteği, yalnızca adres farkı önemli
    if (teslimAdres && faturaAdres && adrN(teslimAdres) !== adrN(faturaAdres)) fark.push('adres');
    const faturaFark = fark.join('+');
    const vergiTc = vergiNo.length === 11 ? (tcGecerli(vergiNo) ? 'tc' : '11') : '';
    return { no, ref, tarih, tutar, kargoUcret, kdvTutar, ek: fatB || sevkB || hesap ? Object.assign(fatB || sevkB ? { fatura: fatB, sevk: sevkB } : {}, hesap ? { hesap } : {}) : undefined, kalemler: kalemler(metin), vergiNo, vergiTc, urun: urunler(metin), durum: durumOku(), url: location.href, musteri, telefon, alici, il, takipGirili, firmaGirili, odeme, banka, kargoSecili, teslimAdres, faturaAd, faturaAdres, faturaFark };
  }

  // ---------- sayfadaki küçük rozet ----------
  let sayfaOku = null, sunucuNo = '', kok = null, govde = null, kucult = false, cakisKucuk = false, sonKayit = null, baglanti = true, yerel = false, bekleyen = 0, okunamadi = false, sonFlas = 0;
  function rozetKur() {
    if (kok) return;
    const k = document.createElement('div'); k.id = 'ensar-asistan-rozet';
    k.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:2147483646;';
    const g = k.attachShadow({ mode: 'open' });
    g.innerHTML = `<style>
      @media print{:host{display:none!important}}
      .r{font:600 13px/1.35 'Segoe UI',system-ui,sans-serif;background:#1E1E1E;color:#fff;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.25);display:flex;align-items:center;gap:10px;padding:8px 12px 8px 8px;cursor:pointer;border-bottom:3px solid #FFC20E;max-width:420px;user-select:none}
      .e{background:#FFC20E;color:#1E1E1E;width:26px;height:26px;border-radius:7px;display:grid;place-items:center;font-weight:900;flex:none}
      .m b{color:#FFC20E} .m small{display:block;color:#bbb;font-weight:500;font-size:12px} .m small.zm{color:#8a8a85!important;font-size:10.5px!important;margin-top:5px;font-weight:500}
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
      .git-l{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0 4px;max-width:440px}
      .git{font:600 12px/1 'Segoe UI',system-ui,sans-serif;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#fff;border-radius:999px;padding:6px 11px;cursor:pointer;transition:background .15s,border-color .15s}
      .git:hover{background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.3)}
      .git.k{border-color:rgba(255,107,91,.6);color:#FFB4A8} .git.t{border-color:rgba(255,194,14,.55);color:#FFD866} .git.mv{border-color:rgba(130,170,255,.5);color:#B8CCFF}
      .git em{font-style:normal;opacity:.75;margin-left:3px;font-variant-numeric:tabular-nums}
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

      /* detay kartı */
      .m{min-width:300px;max-width:440px}
      .ust2{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
      .ff .ffk{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.ff .ffk .kop{background:#B3261E!important;color:#fff!important;border:0!important}.kopb{margin:6px 0 2px;display:flex;flex-direction:column;gap:4px;font-size:11.5px}.kopb > div{display:flex;flex-wrap:wrap;align-items:center;gap:3px}.kopb span{opacity:.75;margin-right:3px;min-width:92px}.zb{background:#C8102E;color:#fff;border-radius:10px;padding:8px 10px;margin:0 0 8px;font:500 12.5px/1.45 system-ui}.zb b{color:#fff!important}.zb > b{display:block;font-size:14px;margin-bottom:2px}.zb .zbn{margin-top:3px;font-size:11.5px;opacity:.85}.ff{background:#FDE7E4;color:#7A1C12;border:2px solid #E5534B;border-radius:10px;padding:8px 10px;margin:0 0 8px;font:500 12.5px/1.45 system-ui}.ff b{color:#5c130b!important}.ff > b{display:block;font-size:13.5px;margin-bottom:2px;color:#B3261E!important}.ff .ffn{margin-top:3px;font-size:11.5px;opacity:.85}
      .ust2 b{font-size:15px;color:#fff;font-variant-numeric:tabular-nums}
      .dl2{font:700 11.5px/1.6 'Segoe UI',system-ui,sans-serif;padding:0 9px;border-radius:999px;border:1px solid rgba(255,255,255,.18);color:#e9e9e6}
      .dl2.yesil{border-color:rgba(110,210,150,.55);color:#9FE3B8} .dl2.turuncu{border-color:rgba(255,160,80,.6);color:#FFC48A} .dl2.kirmizi{border-color:rgba(255,107,91,.65);color:#FFB4A8} .dl2.mavi{border-color:rgba(130,170,255,.55);color:#B8CCFF}
      .dr2{font-size:11.5px;color:#9e9e98}
      .sey4{display:grid;grid-template-columns:repeat(4,minmax(62px,1fr));gap:5px;margin:9px 0 6px}
      .sey4 > div{background:none!important;color:inherit!important;padding:0!important}
      .sey4 i{display:block;height:5px;border-radius:3px;background:rgba(255,255,255,.16);margin-bottom:5px}
      .sey4 .ok i{background:#3DBE7A} .sey4 .bek i{background:#F0993E} .sey4 .hata i{background:#FF6B5B} .sey4 .mavi i{background:#6E9BFF}
      .sey4 .simdi i{animation:nb 1.6s ease-in-out infinite} @keyframes nb{50%{opacity:.45}}
      .sey4 span{display:block;font-size:11.5px;font-weight:700;color:#e9e9e6} .sey4 small{display:block;font-size:11px;color:#9e9e98!important;font-variant-numeric:tabular-nums;white-space:nowrap}
      .sey4 > div:not(.ok):not(.bek):not(.hata):not(.mavi) span{color:#8a8a85}
      .ac2{display:block;margin-top:2px;line-height:1.45}
      .bl-l{display:flex;flex-direction:column;gap:4px;margin-top:7px}
      .bl{font-size:12px;color:#d9d9d4} .bl b{color:#fff;letter-spacing:.3px;font-variant-numeric:tabular-nums} .bl em{font-style:normal;color:#FFC48A} .bl.s{color:#FFD866} .bl.ar{color:#C9B6FF}
      .kop{font:600 11px/1 'Segoe UI',system-ui,sans-serif!important;background:rgba(255,255,255,.08)!important;color:#fff!important;border:1px solid rgba(255,255,255,.2)!important;border-radius:999px!important;padding:3px 9px!important;margin-left:6px!important}
      .kop:hover{background:rgba(255,255,255,.16)!important}
      .git.y{border-color:rgba(255,194,14,.7);color:#FFD866} .git.ar{border-color:rgba(190,160,255,.5);color:#D4C4FF;background:rgba(255,255,255,.06);margin:0}
      .git:disabled{opacity:.6;cursor:default} .git.ukap{border-color:rgba(255,107,91,.55);color:#FFB4A8} .git.ukap:hover{background:rgba(255,107,91,.14)}

      .bl a.sip{color:#FFD866;text-decoration:none;border:1px solid rgba(255,216,102,.4);border-radius:999px;padding:1px 8px;margin-left:4px;white-space:nowrap;transition:background .15s}
      .bl a.sip:hover{background:rgba(255,216,102,.14)}
      /* uyarı pencereleri: logo, beyaz kart, üstte renkli çizgi */
      .perde{background:rgba(20,20,19,.5)!important;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);animation:pg .18s}
      @keyframes pg{from{opacity:0}} @keyframes kg{from{opacity:0;transform:translateY(8px) scale(.98)}}
      .kutu{border-radius:20px!important;box-shadow:inset 0 4px 0 #FF6B5B,0 30px 70px -20px rgba(0,0,0,.55)!important;animation:kg .22s cubic-bezier(.2,.7,.2,1)}
      .kutu.sari{box-shadow:inset 0 4px 0 #FFC20E,0 30px 70px -20px rgba(0,0,0,.55)!important}
      .kb{background:none!important;color:#1A1A19!important;padding:22px 24px 4px!important;font-size:18px!important;font-weight:750!important;gap:12px!important}
      .kb .ke{display:grid;place-items:center;width:34px;height:34px;border-radius:11px;background:#FFC20E;flex:none} .kb .ke img{width:19px;height:auto;display:block}
      .ki{padding:8px 24px 6px!important;color:#3a3a37} .ki p{margin:0 0 10px!important}
      .ki ul{list-style:none;margin:4px 0 12px!important;padding:0!important;display:flex;flex-direction:column;gap:6px}
      .ki li{background:#F3F3EF;border-radius:10px;padding:8px 12px;color:#2b2b28}
      .ki .f{border-radius:999px!important;padding:2px 10px!important}
      .ki .not{color:#6b6b66;font-size:13px}
      .nt{background:#FFC20E;color:#1A1A19;border-radius:12px;padding:10px 12px;margin-bottom:8px;font-size:14px;line-height:1.4;animation:ntg .5s ease-out 3} .nt b{display:block;font-size:12px;color:#5C4500!important} .nt div{font-weight:700;white-space:pre-wrap;word-break:break-word;max-height:160px;overflow:auto} .nt p{display:flex;gap:6px;margin:8px 0 0}
      .nt button{border:0;border-radius:999px;padding:6px 14px;font:700 12.5px 'Segoe UI',system-ui,sans-serif;cursor:pointer;background:#1A1A19;color:#FFC20E} .nt button+button{background:rgba(0,0,0,.12);color:#1A1A19}
      .nto button{margin-left:4px;border:1px solid currentColor;border-radius:999px;background:none;color:inherit;padding:1px 9px;font:600 11.5px 'Segoe UI',system-ui,sans-serif;cursor:pointer} .nto{font-size:12.5px;opacity:.8;margin-bottom:8px;white-space:pre-wrap;word-break:break-word} @keyframes ntg{50%{background:#FFE28A}} @media (prefers-reduced-motion:reduce){.nt{animation:none}}
      .ka{padding:12px 24px 22px!important}
      .ka button{border:none!important;border-radius:999px!important;padding:11px 20px!important;font-weight:700!important;transition:transform .12s,background .15s}
      .ka button:active{transform:scale(.97)}
      .ka .vaz{background:#1A1A19!important;color:#FFC20E!important} .ka .vaz:hover{background:#333!important}
      .ka .yine{background:#fff!important;color:#B3261E!important;box-shadow:inset 0 0 0 1.5px #E7B7B2} .ka .yine:hover{background:#FFF1EF!important}
      .ka .vaz:focus-visible,.ka .yine:focus-visible{outline:3px solid rgba(255,194,14,.6);outline-offset:2px}
      /* arama formu */
      .arf input,.arf select{border-radius:10px!important;border:1px solid rgba(255,255,255,.16)!important;background:rgba(255,255,255,.06)!important;padding:7px 10px!important}
      .arf input:focus{outline:none;border-color:#FFC20E!important}
      .arf .sa button{border-radius:999px!important;border:1px solid rgba(255,255,255,.16)!important;background:transparent!important;padding:4px 10px!important;color:#ddd!important}
      .arf .sa button.s{background:#FFC20E!important;color:#1A1A19!important;border-color:#FFC20E!important}
      .arf .al button{border-radius:999px!important;padding:7px 14px!important}
      .arf .vz{background:transparent!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.25)}
      .r.uyari{background:linear-gradient(rgba(255,107,91,.10),rgba(255,107,91,.10)),rgba(22,22,21,.95)!important;border-color:rgba(255,107,91,.55)!important}
      .r.turuncu{background:linear-gradient(rgba(240,153,62,.09),rgba(240,153,62,.09)),rgba(22,22,21,.95)!important;border-color:rgba(240,153,62,.5)!important}
    </style><div class="r" title="Ensar Asistan · tıkla: küçült/büyüt"><div class="e"><img src="${ENSAR_E}" alt="E"></div><div class="m"></div></div>`;
    g.querySelector('.r').onclick = e => { if (e.composedPath().some(n => n.classList && (n.classList.contains('arf') || n.classList.contains('arb') || n.classList.contains('kop') || n.classList.contains('fkes') || n.classList.contains('git') || n.classList.contains('sip') || n.classList.contains('ukap') || n.classList.contains('hac')))) return; kucult = !kucult; if (listeOzet) listeCiz(); else ciz(); };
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
    m.querySelectorAll('.kop').forEach(b => b.onclick = e => { e.stopPropagation(); e.preventDefault(); const eski = b.dataset.e || (b.dataset.e = b.textContent); navigator.clipboard.writeText(b.dataset.t).then(() => { const lm = /^SHOP\s*-\s*[A-Z]+\s*-\s*(\d{3,12})$/.exec(b.dataset.t || ''); if (lm) yolla('/siparis', { no: lm[1], tur: 'logoKopya', uz: SURUM, host: location.hostname }).catch(() => {}); b.textContent = 'Kopyalandı ✓'; setTimeout(() => { b.textContent = eski; }, 1500); }, () => { b.textContent = 'Kopyalanamadı'; }); });
  }
  // Logo fatura açıklaması: "SHOP - DHL - 22966". Firma yalnızca kesin bilgiden; belli değilse iki seçenek gösterilir.
  function logoSatir(s, kac2) {
    if (!s || s.iptal || !s.no) return '';
    const AD = { dhl: 'DHL', aras: 'ARAS' }, k = s.kargo, g = String(s.firmaGirili || '');
    const gf = /dhl|mng/i.test(g) ? 'dhl' : /aras/i.test(g) ? 'aras' : '';
    let f = '';
    if (k && AD[k.firma] && (k.emin || k.onay)) f = k.firma;
    else if (gf && (s.takipGirili || /kargo|teslim|tamamlan|gönderil|gonderil|sevk/i.test(s.durum || ''))) f = gf;
    else if (AD[s.firmaSecili]) f = s.firmaSecili; // müşterinin siparişte seçtiği kargo
    const m = x => 'SHOP - ' + AD[x] + ' - ' + s.no;
    if (f) return `<span class="bl">🧾 Logo: <b>${kac2(m(f))}</b><button class="kop" data-t="${kac2(m(f))}">Kopyala</button></span>`;
    return `<span class="bl">🧾 Logo açıklaması: kargo firması belli değil, müşterinin seçtiğine bak <button class="kop" data-t="${kac2(m('dhl'))}">DHL</button><button class="kop" data-t="${kac2(m('aras'))}">Aras</button></span>`;
  }
  function zmSatir() {
    const sn = v => (v / 1000).toFixed(1).replace('.', ',');
    if (!ZM.no) return `<small class="zm">⏱ sayfa bekleniyor (${ZM.bekle || '…'})${ZM.api ? ' · API ' + sn(ZM.api) + ' sn' : ''}</small>`;
    const p = [`okuma ${sn(ZM.oku - ZM.t0)}`]; if (ZM.betik) p.unshift(`betik ${sn(ZM.betik)}`);
    if (ZM.kart) p.push(`kart ${sn(ZM.kart - ZM.t0)}`); if (ZM.prog) p.push(`program ${sn(ZM.prog)}`); if (ZM.api) p.push(`API ${sn(ZM.api)}`);
    return `<small class="zm">⏱ ${p.join(' · ')} sn${ZM.bekle && ZM.oku - ZM.t0 > 1500 ? ' · bekledi: ' + ZM.bekle : ''}</small>`;
  }
  function ciz(flas) {
    if (!kok) return;
    const r = govde.querySelector('.r'), m = govde.querySelector('.m');
    r.classList.toggle('k', kucult || cakisKucuk);
    r.classList.remove('uyari', 'turuncu');
    if (okunamadi) { r.classList.add('turuncu'); m.innerHTML = `<b>Ensar Asistan bu sayfayı okuyamadı</b><small>Sipariş numarası bulunamadı; bu sayfada çift çıktı kilidi çalışmıyor. Ekran görüntüsünü gönder.</small>`; return; }
    if (koptu) { r.classList.add('turuncu'); m.innerHTML = `<b>Ensar Asistan güncellendi</b><small>Yeni sürüm birkaç saniye içinde kendiliğinden yüklenir; bu kutu kalırsa sayfayı yenile (F5)</small>`; return; }
    if (!baglanti) { m.innerHTML = `<b>Ensar Asistan'a ulaşılamadı</b><small>Uzantıyı tarayıcıda yenile (chrome://extensions → ↻)</small>`; return; }
    const s = sonKayit; if (!s) { m.innerHTML = '<b>Ensar Asistan</b><small>Sipariş okunuyor…</small>' + zmSatir(); return; }
    if (ZM.no === s.no && !ZM.kart) ZM.kart = performance.now();
    if (s.eski) { m.innerHTML = `<div class="ust2"><b>#${String(s.no).replace(/\D/g, '')}</b><span class="dl2 gri">Eski sipariş</span></div><small class="ac2">Güncel değil, bu yüzden programa eklenmedi ve kargo eşleştirmesine girmez. Çıktı alırsan ya da faturasını işaretlersen takibe alınır.</small>${zmSatir()}`; return; }
    const c = s.cikti || [];
    // tek kart düzeni: başlık + durum etiketi, 4 adımlı şerit (adı ve saatiyle), açıklama, bilgiler, düğmeler
    const d = satirDurum(s, { durum: s.durum || '' }), kg = s.kargo;
    const zam = [c.length ? gunSaat(c[c.length - 1].z) + (c.length > 1 ? ' · ' + c.length + ' kez' : '') : '', s.fatura && !s.fatura.ilkGorus ? gunSaat(s.fatura.z) : (d.s[1] === 'ok' ? 'kesildi' : ''), kg && kg.tarih ? kisaT(kg.tarih) : (d.s[2] === 'ok' ? 'verildi' : ''), kg && kg.teslim ? kisaT(kg.teslim.tarih) + ' ' + (kg.teslim.saat || '') : (d.s[3] === 'ok' ? 'edildi' : '')];
    const sey = `<div class="sey4">${['Çıktı', 'Fatura', 'Kargo', 'Teslim'].map((a, k) => `<div class="${d.s[k] || ''}${k === d.simdi ? ' simdi' : ''}"><i></i><span>${a}</span><small>${zam[k] || '—'}</small></div>`).join('')}</div>`;
    const fBtn = `<button class="git y fkes">Faturayı kestim</button>`;
    const fBagla = () => { const b = m.querySelector('.fkes'); if (b) b.onclick = async e => { e.stopPropagation(); b.disabled = true; b.textContent = 'Kaydediliyor…'; const x = await gonder(Object.assign({}, oku() || { no: s.no }, { tur: 'fatura' })); if (x && x.ok) { ciz(true); } else { b.disabled = false; b.textContent = 'Kaydedilemedi, tekrar dene'; } }; };
    const kac2 = t => String(t == null ? '' : t).replace(/[<>&"]/g, x => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[x]));
    // siparişe bırakılan not: kartın en üstünde; "Yaptım" deyince küçülür
    const ntHTML = !s.not ? '' : s.notOk ? `<div class="nto">✓ Notun: ${kac2(s.not)} <button data-nt="0">Geri al</button><button data-nt="d">Düzenle</button></div>` : `<div class="nt"><b>📝 Notun</b><div>${kac2(s.not)}</div><p><button data-nt="1">Yaptım</button><button data-nt="d">Düzenle</button></p></div>`;
    const ntBagla = () => m.querySelectorAll('[data-nt]').forEach(b => { b.onclick = async e => { e.stopPropagation(); if (b.dataset.nt === 'd') return notAc(s.no, s.alici || s.musteri || '', s.not || ''); b.disabled = true; const x = await gonder({ no: s.no, tur: 'not', notOk: b.dataset.nt === '1' }); if (x && x.ok) ciz(true); else b.disabled = false; }; });
    if (s.not && !s.notOk && NOT_GOR !== s.no + s.not) { NOT_GOR = s.no + s.not; kucult = false; r.classList.remove('flas'); void r.offsetWidth; r.classList.add('flas'); }
    const kart = (renk, etiket, aciklama, dugmeler) => {
      if (!s.not) dugmeler = (dugmeler || '') + '<button class="git" data-nt="d">📝 Not bırak</button>';
      r.classList.toggle('uyari', renk === 'kirmizi' && !kucult); r.classList.toggle('turuncu', renk === 'turuncu' && !kucult);
      const a = s.arama, bg = new Date(), bugunIso = bg.getFullYear() + '-' + String(bg.getMonth() + 1).padStart(2, '0') + '-' + String(bg.getDate()).padStart(2, '0');
      const bilgi = [
        kg ? `<span class="bl">🚚 ${kg.firma === 'dhl' ? 'DHL' : 'Aras'} <b>${kac2(kg.takip)}</b><button class="kop" data-t="${kac2(kg.takip)}">Kopyala</button>${kg.emin || kg.onay ? '' : ` <em>emin değilim: ${kac2(kg.alici || '')} · ${kisaT(kg.tarih)}</em>`}</span>` : '',
        (s.benzerDetay || []).length ? `<span class="bl s">👥 Aynı müşteri: ${s.benzerDetay.map(x => `<a class="sip" href="${location.origin}/panel/orders/edit/${encodeURIComponent(x.no)}" title="Bu siparişe git">#${kac2(x.no)}${x.cikti ? ' · çıktı alındı' : ''}</a>`).join(' ')}</span>` : '',
        a ? `<span class="bl ${a.bitti ? '' : 'ar'}">${a.bitti ? '✓ Arandı' : '📞 Aranacak ' + (a.gun !== bugunIso ? a.gun.slice(8, 10) + '.' + a.gun.slice(5, 7) + ' ' : '') + kac2(a.saat)}${a.konu ? ' · ' + kac2(a.konu) : ''}</span>` : '',
        logoSatir(s, kac2),
        yerel ? `<span class="bl">💾 Program kapalı: kayıt tarayıcıda tutuldu${bekleyen ? ' (' + bekleyen + ')' : ''}</span>` : ''
      ].filter(Boolean).join('');
      const ffK = sayfaOku && sayfaOku.no === s.no && sayfaOku.faturaFark !== undefined ? sayfaOku : s;
      const ff = /adres/.test(ffK.faturaFark || '') ? ffK : null; // ad farkı uyarı değil
      const ek = (sayfaOku && sayfaOku.no === s.no && sayfaOku.ek) || s.ek || {}, fB = ek.fatura || null, sB = ek.sevk || null;
      const kb = (et, t) => t ? `<button class="kop" data-t="${kac2(t)}">${et}</button>` : '';
      const yerT = b => [b.ilce, b.il].filter(Boolean).join(' / ');
      const sevkTum = b => [b.ad, b.adres, yerT(b), b.tel].filter(Boolean).join('\n');
      const fatTum = b => [b.ad, b.adres, yerT(b), b.vergiDairesi ? 'V.D.: ' + b.vergiDairesi : '', b.vergiNo ? 'VKN: ' + b.vergiNo : b.tc ? 'TCKN: ' + b.tc : '', b.tel, b.eposta].filter(Boolean).join('\n');
      const ffHTML = ff ? `<div class="ff"><b>⚠ Sevk (teslimat) adresi farklı</b><div>Fatura adresi: ${kac2(ff.faturaAdres)}</div><div>Teslimat adresi: <b>${kac2(ff.teslimAdres)}</b></div><div class="ffn">Faturayı fatura adresine kes, Logo'da <b>Sevk Adresi</b> sekmesine teslimat adresini yaz.</div>${sB ? `<div class="ffk">${kb('Sevk adresini kopyala (tümü)', sevkTum(sB))}${kb('Adres', sB.adres)}${kb('İlçe', sB.ilce)}${kb('İl', sB.il)}${kb('Alıcı', sB.ad)}${kb('Telefon', sB.tel)}</div>` : ''}</div>` : '';
      const kopHTML = fB || sB ? `<div class="kopb">${fB ? `<div><span>🧾 Fatura / cari</span>${kb('Tümü', fatTum(fB))}${kb('Ünvan', fB.ad)}${kb(fB.vergiNo ? 'VKN' : 'TCKN', fB.vergiNo || fB.tc)}${kb('V.D.', fB.vergiDairesi)}${kb('Adres', fB.adres)}${kb('İlçe', fB.ilce)}${kb('İl', fB.il)}${kb('Tel', fB.tel)}${kb('E-posta', fB.eposta)}</div>` : ''}${sB && !ff ? `<div><span>📦 Teslimat</span>${kb('Tümü', sevkTum(sB))}${kb('Alıcı', sB.ad)}${kb('Adres', sB.adres)}${kb('Tel', sB.tel)}</div>` : ''}</div>` : '';
      const zRef = (sayfaOku && sayfaOku.no === s.no && sayfaOku.ref) || s.ref || '', zTar = (sayfaOku && sayfaOku.no === s.no && sayfaOku.tarih) || s.tarih || '';
      const zbHTML = ziraatMi(zRef) ? `<div class="zb"><b>🏦 Ziraat Bankası</b><div>Virmanı gir${zTar ? `, sipariş tarihi: <b>${kac2(String(zTar).split(/\s/)[0].replace(/\//g, '.'))}</b>` : ''}</div><div class="zbn">Ref No: ${kac2(zRef)}</div></div>` : '';
      const hI = ((ek.hesap || {}).indirim || []), hA = Number(String((ek.hesap || {}).ara || '').replace(/\./g, '').replace(',', '.')), hT = hI.reduce((t, x) => t + Number(x.tutar.replace(/\./g, '').replace(',', '.')), 0), hY = hA ? Math.round(hT / hA * 10000) / 100 : 0;
      const hcHTML = hI.length ? `<div class="zb" style="background:#7A5A12"><b>🎟 ${kac2(hI.map(x => x.ad).join(' + '))}${hY && Math.abs(hY - Math.round(hY)) < 0.005 ? ' %' + Math.round(hY) : ''}</b><div>${kac2(hI.map(x => x.tutar).join(' + '))} TL (KDV hariç). Logo'da iskonto gir, panelde hazır.</div></div>` : '';
      const vt = sayfaOku && sayfaOku.no === s.no && sayfaOku.vergiNo !== undefined ? sayfaOku : s;
      const vtCoz = s.vergiTcCozuldu && (!vt.vergiNo || s.vergiTcCozuldu.tck === vt.vergiNo);
      const vtHTML = vtCoz ? `<div class="zb" style="background:#1F7A3A"><b>✓ TC Logo'da doğru alana yazıldı</b><div>Cari Kart'ta Tck No: ${kac2(s.vergiTcCozuldu.tck)} · Vergi No boş</div></div>` : vt.vergiTc ? `<div class="ff"><b>⚠ Vergi no yerine TC yazılmış</b><div>Vergi Numarası: <b>${kac2(vt.vergiNo)}</b> (11 hane${vt.vergiTc === 'tc' ? ', geçerli TC kimlik no' : ''})</div><div class="ffn">Logo bu numaraya bağlı şirkete fatura kesebilir. Logo Cari Kart'ta numarayı Tck No alanına yaz, Vergi No'yu boş bırak ve kaydet: uyarı kendiliğinden kalkar.</div></div>` : '';
      m.innerHTML = ntHTML + zbHTML + hcHTML + vtHTML + ffHTML + `<div class="ust2"><b>#${kac2(s.no)}</b><span class="dl2 ${renk}">${kac2(etiket)}</span>${s.durum ? `<span class="dr2">${kac2(s.durum)}</span>` : ''}</div>${sey}${aciklama ? `<small class="ac2">${aciklama}</small>` : ''}${bilgi ? `<div class="bl-l">${bilgi}</div>` : ''}${kopHTML}${dugmeler ? `<div class="git-l">${dugmeler}</div>` : ''}`;
      kopBagla(m); ntBagla(); fBagla(); ukBagla(); try { hBagla(); } catch (e) {}
    };
    const araBtn = s.iptal ? '' : `<button class="git ar arb">📞 ${s.arama && !s.arama.bitti ? 'Aramayı düzenle' : 'Müşteriyi arayacağım'}</button>`;
    const fVar = c.length && !s.fatura && !s.iptal;
    const eskiBek = fVar && new Date(c[0].z).toDateString() !== new Date().toDateString();
    if (aramaForm) return; // form açıkken yeniden çizme
    const ukBtn = `<button class="git ukap">Düzelttim, uyarıyı kaldır</button>`, tdBtn = `<button class="git y tdog">Numara doğru, bağla</button>`;
    const ukBagla = () => { const b = m.querySelector('.ukap'); if (b) b.onclick = async e => { e.stopPropagation(); b.disabled = true; b.textContent = 'Kaldırılıyor…'; const x = await gonder({ no: s.no, tur: 'uyariKapat' }); if (x && x.ok) ciz(true); else { b.disabled = false; b.textContent = 'Olmadı, tekrar dene'; } }; };
    const hBtn = `<button class="git y hac">Havaleyi programda aç</button>`;
    const hBagla = () => { const b = m.querySelector('.hac'); if (b) b.onclick = e => { e.stopPropagation(); gonder({ no: s.no, tur: 'havaleAc' }); }; };
    const havaleBek = s.havale && s.havale.durum === 'bekliyor' && !s.iptal && !/kargo|teslim|tamamlan|gönderil|sevk/i.test(s.durum || '');
    if (s.iptal) kart('gri', 'İptal', '', '');
    else if (havaleBek && /onay bekliyor/i.test(s.durum || '')) kart('mavi', 'Havale bekleniyor', `Ödeme ${s.banka && s.banka.ad ? kac2(s.banka.ad) + ' hesabına ' : ''}gelince programda Havaleler → Geldi ile işaretle; sonra siparişi onayla.`, hBtn + araBtn);
    else if (havaleBek) kart('kirmizi', 'Havale onaylanmadı', `Sipariş "${kac2(s.durum)}" ama ödeme programda "Geldi" olarak işaretlenmedi. Para geldiyse programda işaretle; gelmediyse paketi hazırlama.`, hBtn + araBtn);
    else if (s.takipUyari) kart('kirmizi', 'Takip no başkasının', `${kac2(s.takipUyari.takip)} numarası ${s.takipUyari.firma === 'dhl' ? 'DHL' : 'Aras'}'ta <b>${kac2(s.takipUyari.alici || '')}</b> adına kayıtlı. Yanlış numara yapıştırılmış olabilir; kontrol edip düzelt. Düzelttiysen uyarıyı kaldır. Paket gerçekten bu kişi adına gittiyse "Numara doğru" de: gönderi bu siparişe bağlanır, bu ad eşi öğrenilir.`, ukBtn + tdBtn + araBtn);
    else if (CIKTISIZ(s)) kart('kirmizi', 'Faturalı, çıktı yok', `Durum "${kac2(s.durum)}" (${gunAdi(s.fatura.z)}), ama kargo bilgisi hiç yazdırılmadı. Paket hazırlandı mı kontrol et. Çıktıyı Logo'dan faturayla aldıysan aşağıdan işaretle.`, `<button class="git y lcik">🧾 Logo'dan faturayla çıktı aldım</button>` + araBtn);
    else if (s.faturaSor && !s.fatura && /kargo|teslim|tamamlan|gönderil|sevk/i.test(s.durum || '')) kart('kirmizi', 'Fatura kesildi mi?', `Durum Hazırlanıyor'a hiç geçmedi, bu yüzden fatura işaretlenmedi. Faturayı kestiysen bas; kesmediysen şimdi kes.`, fBtn + araBtn);
    else if (eskiBek) kart('kirmizi', 'Fatura kesilmedi', `Çıktısı ${gunAdi(c[0].z)} alındı, durum hâlâ "${kac2(s.durum || 'Onaylandı')}". Tekrar göndermeden önce kontrol et; fatura kesildiyse durumu Hazırlanıyor yap ya da işaretle.`, fBtn + araBtn);
    else if (KARGO_BEK(s)) kart('turuncu', 'Kargoya verilmedi', `Faturası ${gunAdi(s.fatura.z)} kesildi, durum hâlâ "${kac2(s.durum)}". ${kg ? 'Takip numarası hazır: durumu Kargoya Verildi yap, numarayı yapıştır.' : 'Kargo takip bilgisini girip durumu Kargoya Verildi yap.'}`, araBtn);
    else if (fVar) kart('turuncu', 'Fatura bekliyor', 'Faturayı kesince durumu Hazırlanıyor yap ya da buradan işaretle.', fBtn + araBtn);
    else if (kg && kg.sorun) kart('kirmizi', kg.sorun, kac2(kg.durumK || '') + ' · Çözüldüyse uyarıyı kaldır.', ukBtn + araBtn);
    else if (kg && kg.teslim && !/teslim|tamamlan/i.test(s.durum || '')) kart('mavi', 'Teslim edildi', 'Kargo teslim edildi: durumu Teslim Edildi yap.', araBtn);
    else kart(d.r === 'kirmizi' ? 'kirmizi' : d.r === 'turuncu' ? 'turuncu' : d.r, d.dl || (c.length ? 'Çıktı alındı' : 'Çıktı alınmadı'), c.length ? '' : 'Yazdır düğmesine basınca çıktı kaydedilir.', araBtn);
    m.insertAdjacentHTML('beforeend', zmSatir());
    kopBagla(m);
    const td = m.querySelector('.tdog'); if (td) td.onclick = async e => { e.stopPropagation(); td.disabled = true; td.textContent = 'Bağlanıyor…'; const x = await gonder({ no: s.no, tur: 'takipDogru' }); if (x && x.ok) ciz(true); else { td.disabled = false; td.textContent = 'Olmadı, tekrar dene'; } };
    siraCiz(m, s);
    const lc = m.querySelector('.lcik'); if (lc) lc.onclick = async e => { e.stopPropagation(); lc.disabled = true; lc.textContent = 'İşaretleniyor…'; const x = await gonder({ no: s.no, tur: 'cikti', buton: "Logo'dan fatura ile çıktı" }); if (!(x && x.ok)) { lc.disabled = false; lc.textContent = 'Kaydedilemedi, tekrar dene'; } else ciz(true); };
    const ab = m.querySelector('.arb'); if (ab) ab.onclick = e => { e.stopPropagation(); aramaFormAc(); };
    if (flas) { r.classList.remove('flas'); void r.offsetWidth; r.classList.add('flas'); }
  }
  // Elle sırayla giriş: takip no girilecek / Teslim Edildi yapılacak sıradaki siparişe tek tıkla geç (API gerekmez)
  let SIRA = { no: '', z: 0, v: null };
  function siraCiz(m, s) {
    if (!s.kargo || s.iptal) return;
    const koy = v => { if (!v || !v.sonraki || m.querySelector('.sira2')) return; const x = v.sonraki, d = document.createElement('div'); d.className = 'git-l sira2';
      d.innerHTML = `<button class="git m" title="${v.gir} siparişe takip no girilecek, ${v.teslim} sipariş Teslim Edildi yapılacak">Sıradaki: #${String(x.no).replace(/\D/g, '')} ${x.is === 'teslim' ? 'Teslim Edildi yap' : 'takip no gir'} (${v.kalan} kaldı)</button>`;
      d.querySelector('button').onclick = e => { e.stopPropagation(); location.href = location.origin + '/panel/orders/edit/' + String(x.no).replace(/\D/g, ''); };
      const z = m.querySelector('.zm'); m.insertBefore(d, z || null); };
    const an = s.no + '|' + s.durum; if (SIRA.no === an && Date.now() - SIRA.z < 15000) { koy(SIRA.v); return; }
    SIRA = { no: an, z: Date.now(), v: null };
    yolla('/sira?no=' + s.no).then(x => { if (SIRA.no !== an || !x || !x.ok) return; SIRA.v = x.veri; if (sonKayit && sonKayit.no === s.no) koy(x.veri); });
  }
  let NOT_GOR = '';
  // not yazma penceresi: sipariş sayfasından da, listeden de aynı pencere açılır
  const NOT_HAZIR = ['Adres değişecek: ', 'Müşteriyi ara: ', 'Ürün değişecek: ', 'Birlikte gönderilecek: '];
  function notAc(no, ad, eski) {
    const v = document.getElementById('ensar-not'); if (v) v.remove(); kartGizle(0);
    const h = document.createElement('div'); h.id = 'ensar-not'; const g = h.attachShadow({ mode: 'open' }), ka = t => String(t || '').replace(/[<>&"]/g, x => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[x]));
    g.innerHTML = `<style>:host{all:initial}.p{position:fixed;inset:0;background:rgba(20,20,19,.5);display:grid;place-items:center;z-index:2147483646;font:14px/1.45 "Segoe UI",system-ui,sans-serif;color:#1A1A19}.k{width:min(460px,calc(100vw - 32px));background:#fff;border-radius:18px;box-shadow:0 30px 70px -20px rgba(0,0,0,.55);padding:20px 22px;box-sizing:border-box}
      h3{margin:0;font-size:17px}h3 small{display:block;font-weight:400;font-size:13px;color:#666}textarea{width:100%;box-sizing:border-box;margin:12px 0 8px;min-height:96px;resize:vertical;border:1.5px solid #CBCDC6;border-radius:12px;padding:10px 12px;font:15px/1.45 "Segoe UI",system-ui,sans-serif;color:#1A1A19;background:#fff}textarea:focus{outline:3px solid rgba(255,194,14,.45);border-color:#E5A800}
      .h{display:flex;flex-wrap:wrap;gap:6px}button{font:600 13px "Segoe UI",system-ui,sans-serif;border:1px solid #CBCDC6;background:#fff;color:#1A1A19;border-radius:999px;padding:6px 12px;cursor:pointer}button:hover{border-color:#1A1A19}p{margin:10px 0 0;font-size:12.5px;color:#666}.a{display:flex;gap:8px;margin-top:14px;align-items:center}.a .y{background:#FFC20E;border-color:#FFC20E;font-size:14px;padding:9px 20px}.a .s{margin-left:auto;color:#A3241E}.e{color:#A3241E}button:disabled{opacity:.6}</style>
      <div class="p"><div class="k" role="dialog" aria-label="Sipariş notu"><h3>#${ka(no)} için not<small>${ka(ad)}</small></h3><textarea maxlength="500" placeholder="Örn. adres değişecek, yeni adresi sor"></textarea><div class="h">${NOT_HAZIR.map((t, i) => `<button data-h="${i}">${ka(t.replace(/: $/, ''))}</button>`).join('')}</div><p>Bu siparişi IdeaSoft'ta ya da Logo'da açınca karşına çıkar, "Yaptım" diyene kadar durur.</p><div class="a"><button class="y">Kaydet</button><button class="v">Vazgeç</button>${eski ? '<button class="s">Notu sil</button>' : ''}</div></div></div>`;
    document.documentElement.appendChild(h); const t = g.querySelector('textarea'), kapat = () => h.remove(); t.value = eski || ''; setTimeout(() => { t.focus(); t.setSelectionRange(t.value.length, t.value.length); }, 30);
    const yaz = async metin => {
      g.querySelectorAll('.a button').forEach(b => { b.disabled = true; });
      const x = await yolla('/siparis', { tur: 'not', no: String(no), not: metin, uz: SURUM, host: location.hostname }), tuttu = x && x.ok && x.veri && (x.veri.not || '') === metin;
      if (!tuttu) { g.querySelectorAll('.a button').forEach(b => { b.disabled = false; }); const p = g.querySelector('p'); p.className = 'e'; p.textContent = x && x.ok ? 'Not kaydedilmedi: Ensar Asistan programını güncelle.' : 'Kaydedilemedi, tekrar dene.'; return; }
      listeKayit[no] = x.veri; if (sonKayit && sonKayit.no === String(no)) { sonKayit = x.veri; NOT_GOR = x.veri.no + (x.veri.not || ''); ciz(); }
      const L = listeTablosu(); if (L) { listeEtiketle(L, listeSatirlari(L)); listeCiz(); } kapat();
    };
    g.querySelector('.y').onclick = () => { const m = t.value.trim(); if (m || eski) yaz(m); else t.focus(); };
    g.querySelector('.v').onclick = kapat; if (g.querySelector('.s')) g.querySelector('.s').onclick = () => yaz('');
    g.querySelectorAll('[data-h]').forEach(b => { b.onclick = () => { const m = NOT_HAZIR[+b.dataset.h]; t.value = t.value.trim() ? t.value.trim() + '\n' + m : m; t.focus(); }; });
    // yazılanlar IdeaSoft'un kısayollarına gitmesin
    for (const o of ['keydown', 'keyup', 'keypress', 'input']) h.addEventListener(o, e => { e.stopPropagation(); if (o !== 'keydown') return; if (e.key === 'Escape') { e.preventDefault(); kapat(); } else if (e.key === 'Enter' && !e.shiftKey && g.activeElement === t) { e.preventDefault(); g.querySelector('.y').click(); } });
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
    o.uz = SURUM; o.host = location.hostname; if (o.no && o.durum) o.gz = gozlem(o.no, o.durum);
    if (!kok) { rozetKur(); ciz(); }
    const t1 = performance.now(); const x = await yolla('/siparis', o); if (o.tur === 'gorus' && ZM.no === o.no && !ZM.prog) ZM.prog = performance.now() - t1;
    baglanti = !!x.ok; yerel = !!x.yerel; bekleyen = x.bekleyen || 0; okunamadi = false;
    if (x.ok && x.veri) { sonKayit = x.veri; if (!x.yerel) sunucuNo = x.veri.no; }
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
      sonuc.push({ tr: satir, hucre: e.closest('a') || e, o: { no: t, ref: al('ref'), musteri: al('ad'), durum: ((/(onay bekliyor|onaylandı|hazırlanıyor|kargoya verildi|teslim edildi|[iİ]ptal edildi|tedarik sürecinde|kişisel sipariş durumu \d+|hatalı ödeme|sonuçlanmamış ödeme)/i.exec(al('du')) || [])[1] || al('du')), tarih: al('tar'), tutar: al('top'), odeme: al('od'), url: a ? a.href : '' } });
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
  try { listeKayit = JSON.parse(sessionStorage.getItem('ensarListeKayit') || '{}') || {}; } catch (e) { listeKayit = {}; } // sayfa baştan yüklense de son bilinen hâl hemen görünsün
  // ---------- liste: satır başına ilerleme şeridi + durum + çipler; üzerine gelince ayrıntı kartı ----------
  const kac = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function stilKur() {
    if (document.getElementById('ensar-asistan-stil2')) return;
    const st = document.createElement('style'); st.id = 'ensar-asistan-stil2';
    st.textContent = `
      div.ensar-doldur{display:block;position:static;box-sizing:border-box;max-width:100%;margin:8px 0 4px;padding:11px 14px;border:1px solid rgba(255,255,255,.1);border-radius:14px;background:rgba(22,22,21,.96);color:#fff;font:500 13px/1.45 'Segoe UI',system-ui,sans-serif;text-align:left;letter-spacing:0;text-transform:none;box-shadow:0 14px 30px -14px rgba(0,0,0,.5);animation:ensarGir .22s cubic-bezier(.2,.7,.2,1)}
      @keyframes ensarGir{from{opacity:0;transform:translateY(-4px)}}
      div.ensar-doldur[data-r=yesil]{border-color:rgba(61,190,122,.55);background:linear-gradient(rgba(61,190,122,.10),rgba(61,190,122,.10)),rgba(22,22,21,.96)} div.ensar-doldur[data-r=kirmizi]{border-color:rgba(255,107,91,.6);background:linear-gradient(rgba(255,107,91,.10),rgba(255,107,91,.10)),rgba(22,22,21,.96)} div.ensar-doldur[data-r=turuncu]{border-color:rgba(240,153,62,.5)}
      tr.ensar-son-satir > td{background:rgba(255,194,14,.10)!important}
      div.ensar-doldur .ed-ust{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
      div.ensar-doldur .ed-e{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:7px;background:#FFC20E;flex:none} div.ensar-doldur .ed-e img{width:12px;height:auto;display:block}
      div.ensar-doldur b{font-weight:700;color:#fff}
      div.ensar-doldur .ed-f{color:#c9c9c3}
      div.ensar-doldur .ed-dl{font-size:11.5px;font-weight:700;padding:0 8px;border-radius:999px;border:1px solid rgba(255,255,255,.2);color:#ddd;line-height:1.7}
      div.ensar-doldur .ed-dl.y{border-color:rgba(110,210,150,.55);color:#9FE3B8} div.ensar-doldur .ed-dl.t{border-color:rgba(255,160,80,.6);color:#FFC48A}
      div.ensar-doldur .ed-no{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:7px}
      div.ensar-doldur .ed-no span{font:700 17px/1.2 'Segoe UI',system-ui,sans-serif;letter-spacing:.5px;font-variant-numeric:tabular-nums;color:#fff}
      div.ensar-doldur .ed-b{font:700 12.5px/1 'Segoe UI',system-ui,sans-serif;background:#FFC20E;color:#1A1A19;border:none;border-radius:999px;padding:8px 14px;cursor:pointer;transition:transform .12s,background .15s}
      div.ensar-doldur .ed-b:hover{background:#FFD13F} div.ensar-doldur .ed-b:active{transform:scale(.97)} div.ensar-doldur .ed-b.ok{background:#3DBE7A;color:#fff}
      div.ensar-doldur .ed-not{margin-top:6px;color:#bdbdb7;font-size:12px}
      div.ensar-doldur .ed-d{display:block;margin-top:6px;font-size:12.5px;font-weight:600} div.ensar-doldur .ed-d.y{color:#9FE3B8} div.ensar-doldur .ed-d.k{color:#FFB4A8}
      div.ensar-doldur .ed-alt{margin-top:7px;color:#8f8f89;font-size:11.5px}
      span.ensar-etiket{display:flex!important;flex-direction:column;gap:4px;margin:6px 0 2px;max-width:168px;font:500 11.5px/1.35 'Segoe UI',system-ui,sans-serif!important;color:#1A1A19;text-align:left;cursor:default;letter-spacing:0;text-transform:none}
      span.ensar-etiket .ensar-sey{display:flex;gap:2px;align-items:center}
      span.ensar-etiket .ensar-sey i{display:block;width:22px;height:5px;border-radius:3px;background:#DADBD5;transition:background .2s}
      span.ensar-etiket .ensar-sey i.ok{background:#22844E} span.ensar-etiket .ensar-sey i.bek{background:#E2731C} span.ensar-etiket .ensar-sey i.hata{background:#D3362E} span.ensar-etiket .ensar-sey i.mavi{background:#2E6BD1}
      span.ensar-etiket .ensar-sey i.simdi{box-shadow:0 0 0 2px rgba(226,115,28,.25);animation:ensarNabiz 1.6s ease-in-out infinite}
      span.ensar-etiket .ensar-sey i.hata.simdi{box-shadow:0 0 0 2px rgba(211,54,46,.25)}
      @keyframes ensarNabiz{50%{opacity:.55}}
      span.ensar-etiket .ensar-dl{font-weight:700;font-size:11.5px;white-space:normal}
      span.ensar-etiket .ensar-dl.yesil{color:#1B6B3F} span.ensar-etiket .ensar-dl.turuncu{color:#9A4A0C} span.ensar-etiket .ensar-dl.kirmizi{color:#B3261E} span.ensar-etiket .ensar-dl.mavi{color:#1F4E9C} span.ensar-etiket .ensar-dl.gri{color:#62645F}
      span.ensar-etiket .ensar-dl small{font-weight:500;color:#62645F;margin-left:4px}
      span.ensar-etiket .ensar-cip{display:flex;flex-wrap:wrap;gap:3px}
      span.ensar-etiket .ensar-cip > span{display:inline-flex;align-items:center;gap:3px;padding:1px 7px;border-radius:999px;font:600 11px/1.6 'Segoe UI',system-ui,sans-serif;white-space:nowrap;background:#EEEFEB;color:#3d3f3a;border:1px solid transparent}
      span.ensar-etiket b.fr{font-weight:800;font-size:10px;letter-spacing:.2px;padding:0 5px;border-radius:5px;margin-right:2px;line-height:1.5}
      span.ensar-etiket b.fr.aras{background:#1F4E9C;color:#fff} span.ensar-etiket b.fr.dhl{background:#FFCC00;color:#D40511}
      span.ensar-etiket .ensar-cip .ensar-fr{background:transparent!important;border:none!important;padding:0!important}
      span.ensar-etiket .ensar-cip .ensar-kop{cursor:copy;background:#fff;border-color:#CBCDC6;font-variant-numeric:tabular-nums}
      span.ensar-etiket .ensar-cip .ensar-kop:hover{border-color:#1A1A19}
      span.ensar-etiket .ensar-cip .ensar-kop.emin{border-color:#9FD4B2;color:#1B6B3F} span.ensar-etiket .ensar-cip .ensar-kop.belirsiz{border-color:#F0C9A6;color:#9A4A0C;background:#FFF8F1}
      span.ensar-etiket .ensar-cip .k{background:#FCE7E5;color:#A3241E} span.ensar-etiket .ensar-cip .s{background:#FFF1C4;color:#6E5200} span.ensar-etiket .ensar-cip .m{background:#EEE7F7;color:#5b2ea8} span.ensar-etiket .ensar-cip .e{background:#F3E8D8;color:#7a4a20}
      span.ensar-etiket .ensar-nb{cursor:pointer} span.ensar-etiket .ensar-cip .ensar-nb{background:transparent;border:1px dashed #B9BBB4;color:#62645F} span.ensar-etiket .ensar-cip .ensar-nb:hover{border-color:#1A1A19;color:#1A1A19}
      span.ensar-etiket .ensar-ntl{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden;background:#FFC20E;color:#1A1A19;border-radius:8px;padding:4px 8px;margin:3px 0;font:700 12px/1.35 'Segoe UI',system-ui,sans-serif;white-space:normal;word-break:break-word;max-width:190px}
      span.ensar-etiket .ensar-cip .son{background:#FFC20E;color:#1A1A19;font-weight:800}
      .ensar-vurgu{outline:3px solid #FFC20E!important;outline-offset:-3px;background:rgba(255,194,14,.12)!important;transition:outline-color .3s,background .3s}
      @media print{span.ensar-etiket,#ensar-asistan-kart{display:none!important}}
    `;
    (document.head || document.documentElement).appendChild(st);
  }
  // ayrıntı kartı (sayfanın CSS'inden etkilenmesin diye gölge DOM)
  let kart = null, kartG = null, kartZ = null, kartNo = '';
  function kartKur() {
    if (kart) return;
    kart = document.createElement('div'); kart.id = 'ensar-asistan-kart'; kart.style.cssText = 'position:fixed;z-index:2147483645;left:0;top:0;display:none';
    kartG = kart.attachShadow({ mode: 'open' });
    kartG.innerHTML = `<style>
      @media print{:host{display:none!important}}
      .k{width:300px;background:#fff;color:#1A1A19;border:1px solid #DEDFDA;border-radius:16px;box-shadow:0 24px 50px -16px rgba(0,0,0,.35),0 2px 6px rgba(0,0,0,.08);font:13px/1.45 'Segoe UI',system-ui,sans-serif;overflow:hidden;animation:g .16s cubic-bezier(.2,.7,.2,1)}
      @keyframes g{from{opacity:0;transform:translateY(4px) scale(.98)}}
      .b{background:#151514;color:#fff;padding:11px 14px;display:flex;align-items:center;gap:10px}
      .b .e{width:26px;height:26px;border-radius:8px;background:#FFC20E;display:grid;place-items:center;flex:none} .b .e img{width:14px}
      .b b{font-size:14px} .b small{display:block;color:#b9b9b3;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:220px}
      .i{padding:10px 14px 4px}
      .a{display:grid;grid-template-columns:16px 1fr;gap:2px 8px;align-items:start;margin-bottom:6px}
      .a i{width:10px;height:10px;border-radius:50%;margin-top:4px;background:#DADBD5;box-shadow:0 0 0 3px #F3F4F1} .a i.ok{background:#22844E} .a i.bek{background:#E2731C} .a i.hata{background:#D3362E} .a i.mavi{background:#2E6BD1}
      .a b{font-weight:600} .a span{color:#62645F;font-size:12px;display:block}
      .n{background:#FFF8DB;border-radius:10px;padding:7px 10px;margin:4px 0 8px;font-size:12.5px;white-space:pre-wrap;word-break:break-word}
      .u{background:#FCE7E5;color:#7a1712;border-radius:10px;padding:7px 10px;margin:4px 0 8px;font-size:12.5px;font-weight:600}
      .d{display:flex;gap:6px;flex-wrap:wrap;padding:8px 14px 12px;border-top:1px solid #EEEFEB;background:#FAFAF8}
      .d button{font:600 12.5px/1 'Segoe UI',system-ui,sans-serif;border-radius:9px;padding:0 11px;height:32px;cursor:pointer;border:1px solid #CBCDC6;background:#fff;color:#1A1A19}
      .d{flex-wrap:wrap} .d button.ukap{color:#A3241E;border-color:#F1B8B2} .d button.ukap:hover{background:#FCE7E5;border-color:#A3241E}
      .d button:hover{border-color:#1A1A19} .d button.sari{background:#FFC20E;border-color:#FFC20E} .d button:disabled{opacity:.6}
    </style><div class="k"></div>`;
    kart.addEventListener('mouseenter', () => clearTimeout(kartZ));
    kart.addEventListener('mouseleave', () => kartGizle(250));
    document.documentElement.appendChild(kart);
  }
  function kartGizle(ms) { clearTimeout(kartZ); kartZ = setTimeout(() => { if (kart) kart.style.display = 'none'; kartNo = ''; }, ms || 0); }
  function kartGoster(et, x) {
    kartKur(); clearTimeout(kartZ);
    const no = x.o.no, k = listeKayit[no] || {}, d = x.d, c = k.cikti || [], kg = k.kargo;
    const adim = (s, ad, alt) => `<div class="a"><i class="${s}"></i><div><b>${ad}</b>${alt ? `<span>${alt}</span>` : ''}</div></div>`;
    const kg2 = kg ? `${kac(kg.takip)} · ${kg.firma === 'dhl' ? 'DHL' : 'Aras'} · ${kac(kg.alici || '')}${kg.emin || kg.onay ? '' : ' (emin değilim)'}` : '';
    kartG.querySelector('.k').innerHTML = `<div class="b"><div class="e"><img src="${ENSAR_E}" alt=""></div><div><b>#${kac(no)}</b><small>${kac(x.o.musteri || k.musteri || '')}</small></div></div>
      <div class="i">
        ${d.uyari ? `<div class="u">${kac(d.uyari)}</div>` : ''}
        ${adim(d.s[0], 'Kargo çıktısı', c.length ? c.slice(-3).map(y => gunSaat(y.z)).join(' · ') + (c.length > 3 ? ' · +' + (c.length - 3) : '') : 'alınmadı')}
        ${adim(d.s[1], 'Fatura', k.fatura && !k.fatura.ilkGorus ? gunSaat(k.fatura.z) + (k.fatura.el ? ' · elle işaretlendi' : '') : d.s[1] === 'ok' ? 'kesilmiş (durum: ' + kac(d.durum) + ')' : d.s[1] === 'bek' ? 'kesilmedi' : '—')}
        ${adim(d.s[2], 'Kargo', kg2 || (d.s[2] === 'ok' ? kac(d.durum) : d.s[2] === 'bek' ? 'kargoya verilmedi' : '—'))}
        ${adim(d.s[3], 'Teslim', kg && kg.teslim ? kisaT(kg.teslim.tarih) + ' ' + kac(kg.teslim.saat || '') + (kg.teslim.alan ? ' · ' + kac(kg.teslim.alan) : '') : d.s[3] === 'ok' ? 'teslim edildi' : '—')}
        ${k.not ? `<div class="n">${kac(k.not)}</div>` : ''}
      </div>
      <div class="d">${d.grup === 'havale' ? '<button class="hac2">Havaleyi programda aç</button>' : ''}${d.grup === 'uyari' ? '<button class="ukap" title="Uyarıyı düzelttiysen kaldır; aynı uyarı geri gelmez">Düzelttim, kaldır</button>' : ''}${kg ? '<button class="kop">Takip no kopyala</button>' : ''}${c.length && !k.fatura && !k.iptal ? '<button class="sari fat">Faturayı kestim</button>' : ''}<button class="ac">Siparişi aç</button></div>`;
    const kb = kartG.querySelector('.kop'); if (kb) kb.onclick = () => navigator.clipboard.writeText(kg.takip).then(() => { kb.textContent = '✓ Kopyalandı'; });
    const fb = kartG.querySelector('.fat'); if (fb) fb.onclick = async () => { fb.disabled = true; fb.textContent = 'Kaydediliyor…'; const r = await yolla('/siparis', { tur: 'fatura', no, uz: SURUM, host: location.hostname }); if (r && r.ok && r.veri) { listeKayit[no] = r.veri; fb.textContent = '✓ İşaretlendi'; const L2 = listeTablosu(); if (L2) listeEtiketle(L2, listeSatirlari(L2)); listeCiz(); } else fb.textContent = 'Olmadı, tekrar dene'; };
    const hb = kartG.querySelector('.hac2'); if (hb) hb.onclick = () => { yolla('/siparis', { tur: 'havaleAc', no, uz: SURUM, host: location.hostname }); kartGizle(0); };
    const ub = kartG.querySelector('.ukap'); if (ub) ub.onclick = async () => { ub.disabled = true; ub.textContent = 'Kaldırılıyor…'; const r = await yolla('/siparis', { tur: 'uyariKapat', no, uz: SURUM, host: location.hostname }); if (r && r.ok && r.veri) { listeKayit[no] = r.veri; ub.textContent = '✓ Kaldırıldı'; const L2 = listeTablosu(); if (L2) listeEtiketle(L2, listeSatirlari(L2)); listeCiz(); setTimeout(() => kartGizle(0), 700); } else { ub.disabled = false; ub.textContent = 'Olmadı, tekrar dene'; } };
    kartG.querySelector('.ac').onclick = () => { const a = x.tr.querySelector('a[href*="order"],a[href]'); if (a) a.click(); };
    kart.style.display = 'block';
    const r = et.getBoundingClientRect(), w = 300, h = kartG.querySelector('.k').offsetHeight || 280;
    let L = r.right + 12, T = r.top - 8; if (L + w > innerWidth - 8) L = Math.max(8, r.left - w - 12); if (T + h > innerHeight - 8) T = Math.max(8, innerHeight - h - 8);
    kart.style.left = L + 'px'; kart.style.top = T + 'px'; kartNo = no;
  }
  let listeGrup = {};
  function satirDurum(k, o, enSon) {
    k = k || {}; const c = k.cikti || [], durum = o.durum || k.durum || '', kg = k.kargo;
    const kargoda = /kargo|teslim|tamamlan|gönderil|gonderil|sevk/i.test(durum), teslimde = /teslim|tamamlan/i.test(durum);
    const faturaOk = !!k.fatura || (!ACIK_DURUM(durum) && !(k.faturaSor && kargoda));
    const s = [c.length ? 'ok' : CIKTISIZ(k, durum) ? 'hata' : (faturaOk ? 'ok' : ''), faturaOk ? 'ok' : (k.faturaSor && kargoda ? 'hata' : c.length ? 'bek' : ''),
      kargoda ? 'ok' : KARGO_BEK(k, durum) ? 'bek' : '', teslimde ? 'ok' : (kg && kg.teslim) ? 'mavi' : ''];
    let dl = '', r = 'gri', alt = '', uyari = '', simdi = -1, grup = '';
    const havaleBek = k.havale && k.havale.durum === 'bekliyor' && !k.iptal;
    if (k.iptal || /[iİ]ptal/i.test(durum)) { dl = 'İptal'; }
    else if (havaleBek && !kargoda) { dl = 'Havale bekleniyor'; r = /onay bekliyor/i.test(durum) ? 'mavi' : 'kirmizi'; uyari = /onay bekliyor/i.test(durum) ? 'Ödeme gelince programda Havaleler → Geldi' : 'Ödeme programda onaylanmadan ' + durum + ' yapıldı'; grup = 'havale'; s[0] = s[1] = s[2] = ''; }
    else if (k.takipUyari) { dl = 'Takip no başkasının'; r = 'kirmizi'; uyari = `Girilen ${k.takipUyari.takip} kargoda ${k.takipUyari.alici || ''} adına`; grup = 'uyari'; }
    else if (kg && kg.sorun) { dl = kg.sorun; r = 'kirmizi'; uyari = kg.durumK || kg.sorun; grup = 'uyari'; simdi = 3; s[3] = 'hata'; }
    else if (CIKTISIZ(k, durum)) { dl = 'Faturalı, çıktı yok'; r = 'kirmizi'; uyari = 'Faturası kesildi ama kargo çıktısı alınmadı: paket hazırlandı mı?'; grup = 'ciktisiz'; simdi = 0; }
    else if (k.faturaSor && kargoda && !k.fatura) { dl = 'Fatura kesildi mi?'; r = 'kirmizi'; uyari = `Hazırlanıyor'a geçmeden ${durum} oldu`; grup = 'fatura'; simdi = 1; }
    else if (c.length && !faturaOk) { dl = 'Fatura bekliyor'; r = 'turuncu'; alt = gunSaat(c[c.length - 1].z); grup = 'fatura'; simdi = 1; }
    else if (KARGO_BEK(k, durum)) { dl = 'Kargoya verilmedi'; r = 'turuncu'; alt = 'fatura ' + gunSaat(k.fatura.z).split(' ')[0]; grup = 'kargo'; simdi = 2; }
    else if (kg && kg.teslim && !teslimde) { dl = 'Teslim edildi'; r = 'mavi'; alt = '· Teslim Edildi yap'; grup = 'teslim'; simdi = 3; }
    else if (teslimde) { dl = 'Teslim edildi'; r = 'yesil'; alt = kg && kg.teslim ? kisaT(kg.teslim.tarih) : ''; }
    else if (kargoda) { dl = 'Kargoda'; r = 'yesil'; alt = kg && kg.tarih ? kisaT(kg.tarih) : ''; }
    else if (faturaOk && c.length) { dl = 'Hazır'; r = 'yesil'; alt = 'çıktı ' + gunSaat(c[c.length - 1].z); }
    else if (faturaOk) { dl = 'Faturalı'; r = 'yesil'; alt = durum ? '· ' + durum.toLocaleLowerCase('tr') : ''; }
    else if (/onay bekliyor/i.test(durum)) { dl = 'Ödeme bekleniyor'; }
    else if (ACIK_DURUM(durum)) { dl = 'Yazdırılmadı'; r = 'mavi'; grup = 'yaz'; simdi = 0; }
    return { s, dl, r, alt, uyari, simdi, grup, durum };
  }
  function etiketTemizle(satirlar, son) {
    // son kontrol: IdeaSoft satırları yeniden kullanınca eski çizimden kalan etiket/işaret olabilir → satır başına tek etiket, sayfada tek "kaldığın yer"
    const gorulen = new Map(), simdiNo = new Set(satirlar.map(x => x.o.no));
    document.querySelectorAll('span.ensar-etiket').forEach(e => {
      if (e.classList.contains('ensar-doldur')) return;
      const no = e.dataset.no; if (!no) return;
      if (!simdiNo.has(no)) { const t = e.closest('tr'); if (t) t.classList.remove('ensar-son-satir'); e.remove(); return; } // artık listede sayılmayan satırın eski etiketi
      if (gorulen.has(no) && gorulen.get(no) !== e) { const eski = gorulen.get(no); if (!eski.isConnected || !eski.closest('body')) { gorulen.set(no, e); return; } e.remove(); return; }
      gorulen.set(no, e);
      const sn = e.querySelector('.son');
      if (sn && (!son || son.no !== no)) { sn.remove(); const satir = (satirlar.find(x => x.o.no === no) || {}).tr || e.closest('tr'); if (satir) satir.classList.remove('ensar-son-satir'); }
    });
  }
  function listeEtiketle(L, satirlar) {
    stilKur();
    let son = null, nC = 0, nB = 0, nY = 0, nK = 0, nX = 0; listeGrup = {};
    satirlar.forEach(({ o }) => { const k = listeKayit[o.no]; const c = k && k.cikti || []; if (c.length && (!son || Number(o.no) > Number(son.no))) son = { no: o.no, z: c[c.length - 1].z }; }); // kaldığın yer: çıktısı alınmış en yeni sipariş (saatçe sonra yazdırılan eski sipariş değil)
    satirlar.forEach(x => {
      const { tr, hucre, o } = x;
      tr.querySelectorAll('.ensar-etiket').forEach(e => e.remove());
      tr.classList.remove('ensar-son-satir');
      const k = listeKayit[o.no], c = k && k.cikti || [], durum = o.durum || (k && k.durum) || '';
      if (k && k.eski) { // güncel olmayan sipariş: programda tutulmaz, uyarı üretmez
        x.d = { s: ['', '', '', ''], dl: '', r: 'gri', alt: '', simdi: -1, grup: '' };
        const es = document.createElement('span'); es.className = 'ensar-etiket'; es.dataset.no = o.no; es.innerHTML = '<span class="ensar-dl gri" title="Ensar Asistan yalnız güncel siparişleri takip eder; bu sipariş programa eklenmedi">eski sipariş, takip dışı</span>';
        hucre.insertAdjacentElement('afterend', es); return;
      }
      if (c.length) nC++;
      const d = satirDurum(k, o); x.d = d;
      if (d.grup === 'fatura') nB++; if (d.grup === 'yaz') nY++; if (d.grup === 'kargo') nK++; if (d.grup === 'ciktisiz') nX++;
      if (d.grup) (listeGrup[d.grup] ||= []).push(tr);
      const zir = ziraatMi(o.ref || (k && k.ref));
      if (!k && !d.dl && !zir) return;
      const cip = [];
      if (zir) cip.push(`<span class="ensar-fr" title="Ref No ${kac(o.ref || k.ref)}: Ziraat Bankası, virman girilecek"><b class="fr" style="background:#C8102E;color:#fff">🏦 Ziraat Bankası</b></span>`);
      if (k && k.vergiTc && !k.vergiTcCozuldu) cip.push(`<span class="ensar-fr" title="Vergi Numarası alanında 11 haneli numara (TC): ${kac(k.vergiNo || '')}. Logo'da cari kontrol et"><b class="fr" style="background:#E5534B;color:#fff">⚠ Vergi no = TC</b></span>`);
      if (k && /adres/.test(k.faturaFark || '')) cip.push(`<span class="ensar-fr" title="Teslimat (sevk) adresi fatura adresinden farklı: Logo'da Sevk Adresi'ne yaz"><b class="fr" style="background:#E5534B;color:#fff">⚠ Sevk adresi farklı</b></span>`);
      if (k && k.kargo) { const kg = k.kargo, ok = kg.emin || kg.onay; cip.push(`<span class="ensar-kop ${ok ? 'emin' : 'belirsiz'}" data-t="${kac(kg.takip)}" title="${kg.firma === 'dhl' ? 'DHL eCommerce' : 'Aras Kargo'} · ${ok ? '' : 'Emin değilim: ' + kac(kg.alici || '') + ' · '}${kac(kg.takip)} · tıkla: kopyala"><b class="fr ${kg.firma === 'dhl' ? 'dhl' : 'aras'}">${kg.firma === 'dhl' ? 'DHL' : 'Aras'}</b>${ok ? '' : '?'} ${kac(String(kg.takip).slice(-6))} ⧉</span>`); }
      else if (k && !k.firmaGirili && (k.firmaSecili === 'dhl' || k.firmaSecili === 'aras') && !/kargo|teslim|[iİ]ptal/i.test(durum)) cip.push(`<span class="ensar-fr" title="Müşterinin seçtiği kargo: bu firmayla gönder"><b class="fr ${k.firmaSecili}" style="opacity:.85">→ ${k.firmaSecili === 'dhl' ? 'DHL' : 'Aras'}</b></span>`);
      else if (k && k.firmaGirili) cip.push(`<span class="ensar-fr" title="Siparişe girilen kargo firması"><b class="fr ${/dhl/i.test(k.firmaGirili) ? 'dhl' : 'aras'}">${/dhl/i.test(k.firmaGirili) ? 'DHL' : /aras/i.test(k.firmaGirili) ? 'Aras' : kac(k.firmaGirili.slice(0, 10))}</b></span>`);
      const kargoN = c.filter(y => /kargo/i.test(y.b || '')).length;
      if (kargoN > 1) cip.push(`<span class="k" title="Kargo bilgisi ${kargoN} kez yazdırıldı: aynı paket iki kez hazırlanmasın">${kargoN} kez çıktı</span>`);
      const bz = k && (k.benzer || []).filter(n => !(k.benzerOk || []).includes(n));
      if (bz && bz.length && !k.iptal) cip.push(`<span class="s" title="Aynı müşterinin yakın tarihli başka siparişi: tek pakette mi, ayrı mı?">👥 ${bz.map(n => '#' + kac(n)).join(' ')}</span>`);
      const ETAD = { iptal: 'İptal', iade: 'İade', degisim: 'Değişim', teslimat: 'Teslimat değişikliği', bekle: 'Bekletiliyor', diger: 'Not' };
      if (k && k.etiket && ETAD[k.etiket]) cip.push(`<span class="e" title="${kac(k.not || '')}">🏷 ${ETAD[k.etiket]}</span>`);
      if (k && k.arama && !k.arama.bitti) cip.push(`<span class="m" title="${kac(k.arama.konu || '')}">📞 ${kac(k.arama.saat)}</span>`);
      const notlu = k && k.not && !k.notOk, acikS = !/kargo|teslim|tamamlan|[iİ]ptal|[iİ]ade/i.test(durum);
      if (k && !k.not && acikS) cip.push('<span class="ensar-nb" title="Bu siparişe not bırak: açınca karşına çıkar">＋ not</span>');
      if (k && k.not && k.notOk) cip.push(`<span class="ensar-nb" title="${kac(k.not)}">✓ not</span>`);
      if (son && son.no === o.no) { cip.push(`<span class="son" title="Kaldığın yer: çıktısı alınmış en yeni sipariş. Üstündekiler henüz yazdırılmadı.">KALDIĞIN YER</span>`); tr.classList.add('ensar-son-satir'); }
      const sp = document.createElement('span'); sp.className = 'ensar-etiket'; sp.dataset.no = o.no;
      sp.innerHTML = `<span class="ensar-sey">${d.s.map((v, i) => `<i class="${v}${i === d.simdi ? ' simdi' : ''}"></i>`).join('')}</span>${d.dl ? `<span class="ensar-dl ${d.r}">${kac(d.dl)}${d.alt ? `<small>${kac(d.alt)}</small>` : ''}</span>` : ''}${notlu ? `<span class="ensar-ntl ensar-nb" title="${kac(k.not)}">📝 ${kac(k.not)}</span>` : ''}${cip.length ? `<span class="ensar-cip">${cip.join('')}</span>` : ''}`;
      hucre.insertAdjacentElement('afterend', sp);
      sp.querySelectorAll('.ensar-kop').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); const t0 = b.innerHTML; navigator.clipboard.writeText(b.dataset.t).then(() => { b.textContent = '✓ kopyalandı'; setTimeout(() => { b.innerHTML = t0; }, 1500); }); }, true));
      sp.querySelectorAll('.ensar-nb').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); notAc(o.no, o.musteri || k.musteri || '', k.not || ''); }, true));
      sp.addEventListener('mouseenter', () => { clearTimeout(kartZ); kartZ = setTimeout(() => kartGoster(sp, x), 280); });
      sp.addEventListener('mouseleave', () => kartGizle(220));
      sp.addEventListener('click', e => { if (!e.target.closest('.ensar-kop,.ensar-nb')) { e.stopPropagation(); } }, true);
    });
    etiketTemizle(satirlar, son);
    listeOzet = { nC, nB, nY, nK, nX, son };
  }
  // köşedeki panelden bir gruba tıklayınca o satırlara sırayla git
  const GIT_SIRA = {};
  function grubaGit(g) {
    const l = (listeGrup[g] || []).filter(tr => tr.isConnected); if (!l.length) return;
    GIT_SIRA[g] = ((GIT_SIRA[g] ?? -1) + 1) % l.length;
    document.querySelectorAll('.ensar-vurgu').forEach(e => e.classList.remove('ensar-vurgu'));
    l.forEach(tr => tr.classList.add('ensar-vurgu'));
    l[GIT_SIRA[g]].scrollIntoView({ behavior: 'smooth', block: 'center' });
    clearTimeout(grubaGit.z); grubaGit.z = setTimeout(() => document.querySelectorAll('.ensar-vurgu').forEach(e => e.classList.remove('ensar-vurgu')), 6000);
    listeCiz();
  }
  // ödemesi tamamlanmamış denemeler (gerçek sipariş değil): bu sayfalarda ve bu durumdaki satırlarda kayıt yok, etiket yok
  const ODEME_YOK = /hatalı ödeme|hatali odeme|sonuçlanmamış|sonuclanmamis/i;
  const odemeSayfasi = () => /[?&]paymentStatus=(failed|in_transaction)/i.test(location.search);
  let listeSira = 0;
  async function listeTara(L) {
    if (odemeSayfasi()) { document.querySelectorAll('.ensar-etiket').forEach(e => e.remove()); listeOzet = null; return; }
    const satirlar = listeSatirlari(L).filter(x => !ODEME_YOK.test(x.o.durum || '')); if (!satirlar.length) return;
    listeSon = satirlar;
    (globalThis.__ensarOkunan = globalThis.__ensarOkunan || {}).siparis = { ad: 'IdeaSoft sipariş listesi', ver: () => {
      const L2 = listeTablosu(); if (!L2) return []; const AD = { id: 'ID', ref: 'Ref No', ad: 'Adı Soyadı', du: 'Sipariş Durumu', tar: 'Tarih', top: 'Toplam', not: 'Not', od: 'Ödeme türü' };
      return Object.keys(L2.sutun).map(k => ({ ad: 'sütun: ' + (AD[k] || k), deger: 'bulundu', r: L2.sutun[k], tur: k === 'id' ? 'kimlik' : '' })).concat(listeSon.map(y => { const k = listeKayit[y.o.no]; return { ad: '#' + y.o.no + (k && k.eski ? ' eski, takip dışı' : k ? ' kayıtlı' : ''), deger: [y.o.musteri, y.o.durum, y.o.tarih, y.o.tutar, y.o.odeme, k && k.kargo && 'kargo ' + k.kargo.takip].filter(Boolean).join(' · '), el: y.tr, tur: k && k.eski ? 'sessiz' : y.d && y.d.r === 'kirmizi' ? 'uyari' : 'tamam' }; })); } };
    const anahtar = satirlar.map(x => x.o.no + ':' + x.o.durum + (ziraatMi(x.o.ref) ? ':z' : '')).join('|');
    const eksik = satirlar.some(({ tr }) => !tr.querySelector('.ensar-etiket')) && Object.keys(listeKayit).length;
    if (anahtar === listeAnahtar && Date.now() - listeZaman < 20000) { if (eksik) listeEtiketle(L, satirlar); else etiketTemizle(satirlar, listeOzet && listeOzet.son); return; }
    listeAnahtar = anahtar; listeZaman = Date.now();
    if (eksik) listeEtiketle(L, satirlar); // sayfa değişti: önce eldeki bilgiyle hemen göster, sonra tazele
    const sira = ++listeSira;
    const x = await yolla('/liste', { satirlar: satirlar.map(y => Object.assign({}, y.o, { gz: gozlem(y.o.no, y.o.durum) })), uz: SURUM, host: location.hostname });
    if (sira !== listeSira) return; // bu arada daha yeni bir tarama başladı: eski (eksik satırlı) cevap üstüne yazmasın
    baglanti = !!x.ok; if (x.ok) { listeKayit = Object.assign({}, listeKayit, x.veri || {}); try { sessionStorage.setItem('ensarListeKayit', JSON.stringify(listeKayit)); } catch (e) {} }
    const simdi = listeSatirlari(L).filter(y => !ODEME_YOK.test(y.o.durum || ''));
    listeEtiketle(L, simdi); rozetKur(); listeCiz();
    // sayfa satırları geç çizdiyse (detaydan dönüş) cevapta olmayan satır kalır: beklemeden bir daha sor
    const soruldu = new Set(satirlar.map(y => y.o.no));
    if (x.ok && simdi.some(y => !soruldu.has(y.o.no))) { listeZaman = 0; degisti = true; hemen(); }
  }
  function listeCiz() {
    if (!kok) return;
    const r = govde.querySelector('.r'), m = govde.querySelector('.m'); r.classList.remove('uyari', 'turuncu');
    r.classList.toggle('k', kucult || cakisKucuk);
    if (koptu) { r.classList.add('turuncu'); m.innerHTML = `<b>Ensar Asistan güncellendi</b><small>Yeni sürüm birkaç saniye içinde kendiliğinden yüklenir; bu kutu kalırsa sayfayı yenile (F5)</small>`; return; }
    if (!baglanti) { m.innerHTML = `<b>Ensar Asistan'a ulaşılamadı</b><small>Uzantıyı tarayıcıda yenile (chrome://extensions → ↻)</small>`; return; }
    const o = listeOzet || { nC: 0, nB: 0, nY: 0 };
    if (o.nX) r.classList.add('uyari'); else if (o.nB) r.classList.add('turuncu');
    const G = [['ciktisiz', o.nX, 'faturalı, çıktısız', 'k'], ['uyari', (listeGrup.uyari || []).length, 'uyarı', 'k'], ['havale', (listeGrup.havale || []).length, 'havale bekleniyor', 'mv'], ['kargo', o.nK, 'kargoya verilmedi', 't'], ['fatura', o.nB, 'fatura bekliyor', 't'], ['teslim', (listeGrup.teslim || []).length, 'Teslim Edildi yapılacak', 'mv'], ['yaz', o.nY, 'yazdırılmadı', 'mv']].filter(x => x[1]);
    m.innerHTML = `<b>Bu sayfada</b>${G.length ? `<span class="git-l">${G.map(([g, n, ad, c]) => `<button class="git ${c}" data-g="${g}" title="Tıkla: bu siparişlere sırayla git">${n} ${ad}${GIT_SIRA[g] != null && (listeGrup[g] || []).length ? ` <em>${GIT_SIRA[g] + 1}/${(listeGrup[g] || []).length}</em>` : ''}</button>`).join('')}</span>` : '<small>Bu sayfada yapılacak iş yok</small>'}<small>${o.nC} çıktı alındı${o.son ? ' · kaldığın yer #' + o.son.no + ' (çıktı ' + gunSaat(o.son.z) + ')' : ''}</small>`;
    m.querySelectorAll('.git').forEach(b => b.onclick = e => { e.stopPropagation(); grubaGit(b.dataset.g); });
    const ks = DOLDUR_ACIK ? ksAdaylar().uygun.length : 0;
    if (ks) { const d = document.createElement('span'); d.className = 'git-l'; d.innerHTML = `<button class="git t ks" title="Firma ve takip numarasını sırayla yazar, Onayla'ya sen basarsın">📦 ${ks} kargoyu sırayla gir</button>`; d.firstChild.onclick = e => { e.stopPropagation(); ksAc(); }; m.appendChild(d); }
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
  // TEŞHİS (yalnızca okur): gerçek kargo penceresinin yapısını ve firma listesinin nasıl açılıp kapandığını kaydeder.
  // Kaydet/Onayla/Vazgeç'e basmaz, Esc göndermez, pencere dışına tıklamaz, seçimi değiştirmez. Rakamlar # ile maskelenir.
  function teshisSer(kok, sinir) {
    let n = 0;
    const maske = t => String(t || '').replace(/\d/g, '#').replace(/\s+/g, ' ').trim().slice(0, 50);
    const git = (e, d) => {
      if (n++ > sinir || d > 16 || e.closest && e.closest('.ensar-etiket')) return null;
      const o = { t: e.tagName.toLowerCase() };
      const c = typeof e.className === 'string' ? e.className.trim().slice(0, 90) : ''; if (c) o.c = c;
      for (const at of ['id', 'role', 'type', 'name', 'placeholder', 'aria-expanded', 'aria-selected', 'aria-haspopup', 'aria-controls', 'data-state', 'readonly', 'disabled', 'tabindex']) { const v = e.getAttribute && e.getAttribute(at); if (v != null) o[at] = maske(v); }
      if (e.tagName === 'INPUT') o.v = maske(e.value);
      const x = [...e.childNodes].filter(k => k.nodeType === 3).map(k => k.textContent).join(' '); if (maske(x)) o.x = maske(x);
      if (!gorunur(e)) o.gizli = 1;
      const ck = [...e.children].map(k => git(k, d + 1)).filter(Boolean); if (ck.length) o.k = ck;
      return o;
    };
    return git(kok, 0);
  }
  let teshisSonuc = '';
  function panoyaYaz(t) {
    const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    const kap = document.querySelector('.ensar-doldur') || document.body; kap.appendChild(ta);
    const once = document.activeElement; ta.focus(); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    ta.remove(); try { once && once.focus && once.focus(); } catch (e) {}
    if (!ok) { try { navigator.clipboard.writeText(t); ok = true; } catch (e) {} }
    return ok;
  }
  async function teshis() {
    const fr = alanBul('kargo firmasi'), tk = alanBul('kargo takip numarasi');
    if (!fr || !tk) throw new Error('kargo penceresi bulunamadı');
    let kap = fr.inp; while (kap.parentElement && !(kap.contains(tk.inp) && /onayla|kaydet/i.test(kap.innerText || ''))) kap = kap.parentElement;
    const listeBul = () => { const o = [...document.querySelectorAll('li,div,span,a,button,[role=option]')].filter(e => !e.closest('.ensar-etiket') && e.childElementCount <= 2 && norm(e.innerText) === norm('Yurtiçi Kargo') && gorunur(e)).pop(); if (!o) return null; let k = o; for (let i = 0; i < 5 && k.parentElement; i++) { k = k.parentElement; if (k.querySelectorAll('li,[role=option]').length >= 3 || (k.innerText || '').indexOf('PTT') >= 0) break; } return k; };
    const r = { surum: chrome.runtime.getManifest().version, url: location.pathname, firmaDeger: fr.inp.value, takipDolu: !!tk.inp.value, kapIcinde: kap === document.body ? 'body' : kap.tagName + '.' + String(kap.className).slice(0, 60) };
    r.pencere = teshisSer(kap, 900);
    r.listeOnce = !!listeBul();
    tikla(fr.inp); fr.inp.focus(); await bekle(500);
    const l = listeBul(); r.listeAcildi = !!l;
    if (l) { r.liste = teshisSer(l, 300); r.listePencereIcinde = kap.contains(l); }
    // kapatma denemesi: takip alanına tıklamak (insanın yaptığı gibi, pencerenin içinde)
    tikla(tk.inp); tk.inp.focus(); await bekle(400);
    r.takipTiklaKapatti = !listeBul(); r.firmaSonra = fr.inp.value;
    if (!r.takipTiklaKapatti) { fr.inp.blur(); tk.inp.blur(); await bekle(300); r.blurKapatti = !listeBul(); }
    r.pencereHalaAcik = kap.isConnected && gorunur(fr.inp);
    return JSON.stringify(r);
  }
  // İzleme dönemi: eşleşmeler doğrulanana kadar otomatik doldurma kapalı, yalnızca kopyalama var.
  const DOLDUR_ACIK = true; // 1.22.9: gerçek pencere (ng-select) görüldü; yalnızca kullanıcı 'Doldur'a basınca, yalnızca emin eşleşmede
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
  // IdeaSoft Kargo Firması bir Angular ng-select: seçili firma input'ta değil .ng-value-label'da durur (input yalnızca arama kutusu)
  function ngSelect(fr) { return fr && (fr.inp.closest('ng-select') || (fr.grup && fr.grup.querySelector('ng-select'))); }
  function firmaDeger(fr) {
    if (!fr) return '';
    const ns = ngSelect(fr);
    if (ns) { const l = ns.querySelector('.ng-value-label'); return l ? l.textContent.trim() : ''; }
    return fr.inp.value.trim();
  }
  function secenekBul(hedef, inp) {
    const n = norm(hedef);
    return [...document.querySelectorAll('li,div,span,a,button,[role=option]')].filter(e => e !== inp && !e.contains(inp) && !e.closest('.ensar-etiket') && e.childElementCount <= 2 && norm(e.innerText) === n && gorunur(e)).pop();
  }
  async function firmaSec(fr, hedef, tkInp) {
    if (norm(firmaDeger(fr)) === norm(hedef)) return true;
    const ns = ngSelect(fr);
    if (!ns) return false; // tanımadığımız alan: dokunma, kullanıcı elle seçsin
    const panel = () => ns.querySelector('.ng-dropdown-panel') || document.querySelector('.ng-dropdown-panel');
    const kont = ns.querySelector('.ng-select-container') || ns;
    if (!panel()) { kont.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, view: window })); await bekle(300); }
    const p = panel(); if (!p) return false;
    const o = [...p.querySelectorAll('.ng-option')].find(x => norm(x.textContent) === norm(hedef));
    if (o) { o.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, view: window })); o.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })); await bekle(300); }
    // liste hâlâ açıksa: gerçek pencerede doğrulandı — takip alanına tıklamak listeyi kapatır, pencereyi kapatmaz
    if (panel() && tkInp) { tikla(tkInp); await bekle(250); }
    return norm(firmaDeger(fr)) === norm(hedef);
  }
  function cakisma(el) {
    let c = false;
    if (el && el.isConnected && kok) { const a = el.getBoundingClientRect(); c = a.width > 0 && a.left < 560 && a.bottom > innerHeight - 260; }
    if (c !== cakisKucuk) { cakisKucuk = c; try { if (listeOzet) listeCiz(); else ciz(); } catch (e) {} }
  }
  function doldurucu() {
    try { doldurucuCiz(); } finally { cakisma(document.querySelector('.ensar-doldur')); }
  }
  function doldurucuCiz() {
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
    const anahtar = no + '|' + (k && k.kargo ? k.kargo.takip : '') + '|' + (fr ? norm(firmaDeger(fr)) : '') + '|' + tk.inp.value;
    if (el && el.dataset.a === anahtar && el.isConnected) return;
    if (el && el.dataset.dolu && el.dataset.no === no) { el.dataset.a = anahtar; return; } // doldurduktan sonra mesajı koru
    stilKur();
    if (!el) { el = document.createElement('div'); el.className = 'ensar-etiket ensar-doldur'; }
    if (el.parentElement !== grup || el !== grup.lastElementChild) grup.appendChild(el);
    el.dataset.a = anahtar; el.dataset.no = no; delete el.dataset.dolu;
    el.style.cssText = '';
    const g = k && k.kargo;
    const E = `<span class="ed-e"><img src="${ENSAR_E}" alt="E"></span>`;
    const kacD = t => String(t == null ? '' : t).replace(/[<>&"]/g, x => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[x]));
    if (!no) { el.dataset.r = 'gri'; el.innerHTML = `<div class="ed-ust">${E}<b>Hangi sipariş?</b></div><div class="ed-not">Bu pencerenin hangi siparişe ait olduğunu anlayamadım. Takip numarasını elle gir.</div>`; return; }
    if (!g) { el.dataset.r = 'gri'; el.innerHTML = `<div class="ed-ust">${E}<b>#${kacD(no)}</b><span class="ed-dl">Eşleşme yok</span></div><div class="ed-not">Kargo listesinde bu siparişe ait gönderi bulunamadı. Aras/DHL raporunu açtıysan numarayı elle gir.</div>`; return; }
    const hedef = FIRMA_AD[g.firma] || 'Aras Kargo', ok = g.emin || g.onay;
    const frD = firmaDeger(fr), yanlisFirma = !!(fr && frD && norm(frD) !== norm(hedef));
    const dolu = tk.inp.value.replace(/\s/g, '');
    const durum = dolu === g.takip ? (yanlisFirma ? 'firma' : 'tamam') : dolu ? 'farkli' : 'bos';
    el.dataset.r = durum === 'tamam' ? 'yesil' : durum === 'bos' ? (ok ? 'sari' : 'turuncu') : 'kirmizi';
    const satir = {
      tamam: '<span class="ed-d y">✓ Alandaki numara doğru. Kaydet\'e basabilirsin.</span>',
      firma: `<span class="ed-d k">Numara doğru ama seçili firma "${kacD(frD)}". ${hedef} olarak değiştir.</span>`,
      farkli: `<span class="ed-d k">Alandaki numara bu gönderiyle aynı değil. Kontrol et.</span>`,
      bos: ''
    }[durum];
    el.innerHTML = `<div class="ed-ust">${E}<b>#${kacD(no)}</b><span class="ed-f">${kacD(hedef)}</span><span class="ed-dl ${ok ? 'y' : 't'}">${ok ? 'Eşleşme emin' : 'Emin değilim'}</span></div>
      <div class="ed-no"><span>${kacD(g.takip)}</span>${durum === 'tamam' ? '' : DOLDUR_ACIK && ok ? '<button type="button" class="ed-b ensar-dbtn">Doldur</button>' : '<button type="button" class="ed-b ensar-kbtn">Kopyala ve alana yapıştır</button>'}</div>
      <div class="ed-not">Kargodaki alıcı: <b>${kacD(g.alici || '?')}</b> · ${kisaT(g.tarih)}${ok ? ' — siparişteki adla aynıysa yapıştır' : ' — emin değilim: ad tutuyorsa kullan, tutmuyorsa elle gir'}</div>
      ${satir}${yanlisFirma && durum !== 'firma' ? `<span class="ed-d k">Seçili firma "${kacD(frD)}", gönderinin firması ${hedef}.</span>` : ''}
      <div class="ed-alt"><a href="#" class="ensar-teshis" style="color:inherit;text-decoration:underline">Pencere yapısını kopyala</a> · düzeltme için Claude'a yapıştır (hiçbir şeyi değiştirmez)</div>`;
    const ts = el.querySelector('.ensar-teshis');
    if (ts && teshisSonuc) ts.textContent = 'Hazır — kopyalamak için tekrar tıkla';
    if (ts) ts.onclick = async e => {
      e.preventDefault(); e.stopPropagation();
      if (teshisSonuc) { // ikinci tık: kullanıcı hareketi içinde, beklemeden kopyala
        const ok = panoyaYaz(teshisSonuc); ts.textContent = ok ? '✓ Kopyalandı, sohbete Ctrl+V ile yapıştır' : 'Kopyalanamadı'; if (ok) teshisSonuc = ''; return;
      }
      ts.textContent = 'Okunuyor…';
      try { teshisSonuc = await teshis(); const t2 = document.querySelector('.ensar-teshis'); if (t2) t2.textContent = 'Hazır — kopyalamak için tekrar tıkla'; }
      catch (x) { ts.textContent = 'Olmadı: ' + (x && x.message || x); }
    };
    const kb = el.querySelector('.ensar-kbtn');
    if (kb) kb.onclick = e => { e.preventDefault(); e.stopPropagation(); navigator.clipboard.writeText(g.takip).then(() => { kb.textContent = '✓ Kopyalandı · Ctrl+V'; kb.classList.add('ok'); try { tk.inp.focus(); tk.inp.select(); } catch (x) {} }, () => { kb.textContent = 'Kopyalanamadı'; }); };
    const db = el.querySelector('.ensar-dbtn');
    if (!DOLDUR_ACIK || !db) return;
    db.onclick = async e => {
      e.preventDefault(); e.stopPropagation();
      db.disabled = true; db.textContent = 'Dolduruluyor…';
      const f2 = alanBul('kargo firmasi'), t2 = alanBul('kargo takip numarasi');
      let firmaOk = false, takipOk = false;
      try {
        if (t2) { degerYaz(t2.inp, g.takip); t2.inp.dispatchEvent(new Event('blur', { bubbles: true })); }
        if (f2) firmaOk = await firmaSec(f2, hedef, t2 && t2.inp);
        const t3 = alanBul('kargo takip numarasi');
        if (t3 && t3.inp.value.replace(/\s/g, '') !== g.takip) { degerYaz(t3.inp, g.takip); await bekle(100); }
        takipOk = !!t3 && t3.inp.value.replace(/\s/g, '') === g.takip;
        firmaOk = norm(firmaDeger(alanBul('kargo firmasi'))) === norm(hedef);
      } catch (x) {}
      try { yolla('/siparis', { no, tur: 'doldur', sonuc: { firmaOk, takipOk, takip: g.takip, firma: hedef }, uz: SURUM, host: location.hostname }); } catch (x) {}
      const kutu = document.querySelector('.ensar-doldur') || el;
      kutu.dataset.dolu = '1';
      kutu.dataset.r = firmaOk && takipOk ? 'yesil' : 'kirmizi';
      kutu.innerHTML = firmaOk && takipOk
        ? `<div class="ed-ust">${E}<b>Dolduruldu</b><span class="ed-f">${kacD(hedef)}</span></div><div class="ed-no"><span>${kacD(g.takip)}</span></div><span class="ed-d y">Firma ve numara kontrol edildi. Bir bak, sonra ${d ? 'üstteki Kaydet\'e' : 'Onayla\'ya'} bas.</span>`
        : `<div class="ed-ust">${E}<b>Tam dolduramadım — elle düzelt</b></div><span class="ed-d k">${firmaOk ? '✓' : '✗'} Kargo Firması: "${kacD(firmaDeger(alanBul('kargo firmasi')) || 'boş')}" (olması gereken ${kacD(hedef)})<br>${takipOk ? '✓' : '✗'} Takip no (olması gereken ${kacD(g.takip)})</span>`;
    };
  }

  // ---------- kargoları sırayla gir (2.9, API'siz) ----------
  // Sipariş listesinde: durum menüsünden "Kargoya Verildi" seçilir, açılan pencereye firma + numara yazılır (yukarıdaki Doldur'un aynısı).
  // ONAYLA'YA HER ZAMAN KULLANICI BASAR (kullanıcı isteği 25.12); o basınca sıradaki siparişe geçilir. Escape gönderilmez, Vazgeç'e basılmaz.
  const KS = { calis: false, l: [], i: -1, onay: 0, dur: false, el: null, not: '', acik: false };
  const ksSatir = no => { const a = document.querySelector(`a[href$="/orders/edit/${no}"]`), y = a && a.closest('datatable-body-row'); if (y) return y; const x = listeSon.find(z => z.o.no === no && z.tr.isConnected); return x ? x.tr : null; };
  const ksSecici = tr => tr && (tr.querySelector('ng-select.order-status-select') || (tr.querySelectorAll('ng-select').length === 1 ? tr.querySelector('ng-select') : null));
  const ksDurum = tr => { const n = ksSecici(tr); return n ? temiz((n.querySelector('.ng-value') || n).textContent) : ''; };
  const ksAcikMi = d => /^(onaylandı|hazırlanıyor)$/i.test(temiz(d));
  // sipariş sırayla girilebilir mi: '' = evet, yoksa nedeni
  function ksEngel(k) {
    const g = k && k.kargo; if (!g || !g.takip) return 'gönderi yok';
    if (k.iptal || k.etiket === 'iptal') return 'iptal';
    if (k.havale && k.havale.durum === 'bekliyor') return 'havale bekleniyor';
    if (!(g.emin || g.onay)) return 'eşleşme emin değil';
    if (!FIRMA_AD[g.firma]) return 'kargo firması bilinmiyor';
    if (k.firmaSecili && k.firmaSecili !== g.firma) return 'müşteri başka kargo seçmiş';
    if (k.takipGirili && String(k.takipGirili).replace(/\s/g, '') !== g.takip) return "IdeaSoft'ta başka numara var";
    return '';
  }
  function ksAdaylar() {
    const uygun = [], elle = [];
    for (const y of listeSon) { const k = listeKayit[y.o.no]; if (!k || !k.kargo || !y.tr.isConnected) continue; const d = ksDurum(ksSatir(y.o.no)) || y.o.durum; if (!ksAcikMi(d)) continue;
      const n = ksEngel(k), x = { no: y.o.no, ad: k.alici || k.musteri || y.o.musteri || '', kargodaki: k.kargo.alici || '', takip: k.kargo.takip, firma: k.kargo.firma, tarih: k.kargo.tarih, sec: !(k.not && !k.notOk), son: '', neden: n || (k.not && !k.notOk ? 'notun var: ' + k.not : '') }; (n ? elle : uygun).push(x); }
    const s = (a, b) => Number(a.no) - Number(b.no); return { uygun: uygun.sort(s), elle: elle.sort(s) };
  }
  const ksKac = t => String(t == null ? '' : t).replace(/[<>&"]/g, x => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[x]));
  function ksKapat() { KS.dur = true; KS.calis = false; KS.acik = false; if (KS.el) KS.el.remove(); KS.el = null; }
  function ksCiz() {
    if (!KS.acik) return;
    if (!KS.el || !KS.el.isConnected) { KS.el = document.createElement('div'); KS.el.id = 'ensar-kargo-sira'; KS.el.attachShadow({ mode: 'open' }); document.documentElement.appendChild(KS.el); }
    const sec = KS.l.filter(x => x.sec), bit = KS.l.filter(x => x.son === 'ok').length, IS = { ok: ['✓', 'y'], elle: ['✋', 't'], atla: ['–', 'g'], hata: ['✗', 'k'], simdi: ['▶', 's'] };
    const kut = KS.el.shadowRoot, kay = kut.querySelector('.l') ? kut.querySelector('.l').scrollTop : 0;
    kut.innerHTML = `<style>:host{all:initial}.p{position:fixed;right:18px;top:18px;width:400px;max-height:calc(100vh - 36px);display:flex;flex-direction:column;background:#fff;border-radius:16px;box-shadow:0 18px 60px rgba(0,0,0,.35);z-index:2147483645;font:14px/1.4 "Segoe UI",system-ui,sans-serif;color:#1c1c1c;overflow:hidden}
      .b{background:#1c1c1c;color:#fff;padding:12px 16px;display:flex;align-items:center;gap:8px}.b b{flex:1;font-size:15px}.b button{background:none;border:0;color:#bbb;font-size:20px;cursor:pointer}
      .n{padding:10px 16px;font-weight:600;border-bottom:1px solid #eee}.n.s{background:#FFF6D9}.n.k{background:#FDE7E4;color:#8f1d14}.n.y{background:#E6F5EA;color:#1b6632}.n small{display:block;font-weight:400;color:#555}
      .l{overflow:auto;padding:4px 8px}.r{display:grid;grid-template-columns:22px 1fr auto;gap:8px;align-items:center;padding:7px 8px;border-radius:10px}.r+.r{border-top:1px solid #f1f1f1}.r.simdi{background:#FFF6D9}.r small{display:block;color:#666;font-size:12px}.r i{font-style:normal;font-weight:700;text-align:center}.y{color:#1b8a3e}.t{color:#a86300}.k{color:#c0271a}.g{color:#888}.s{color:#a86300}
      .f{font:700 11px "Segoe UI",sans-serif;padding:2px 7px;border-radius:6px;background:#eee}.f.dhl{background:#FFCC00;color:#C8102E}.f.aras{background:#E3ECFB;color:#143F8C}
      h4{margin:8px 8px 2px;font-size:12.5px;color:#777;font-weight:600}.a{display:flex;gap:8px;padding:12px 16px;border-top:1px solid #eee}.a button{font:700 14px "Segoe UI",sans-serif;border-radius:999px;padding:9px 16px;cursor:pointer;border:2px solid #ddd;background:#fff;color:#444}.a .m{background:#FFC20E;border-color:#FFC20E;color:#1c1c1c;flex:1}.a button:disabled{opacity:.5;cursor:default}</style>
      <div class="p"><div class="b"><b>📦 Kargoları sırayla gir${KS.calis ? ` · ${bit}/${sec.length}` : ''}</b><button class="x" title="Kapat">×</button></div>
      <div class="n ${KS.renk || ''}">${KS.not || (KS.l.length ? `${sec.length} sipariş girilecek<small>Firma ve numarayı ben yazarım, Onayla'ya sen basarsın. Bastıkça sıradaki açılır.</small>` : 'Bu sayfada girilecek kargo yok<small>Aras / DHL raporunu açıp programın okumasını bekle, sonra yeniden dene.</small>')}</div>
      <div class="l">${KS.l.map((x, i) => `<label class="r ${x.son}">${KS.calis || KS.bitti ? `<i class="${(IS[x.son] || ['·', 'g'])[1]}">${x.sec ? (IS[x.son] || ['·'])[0] : ''}</i>` : `<input type="checkbox" data-i="${i}" ${x.sec ? 'checked' : ''}>`}<span><b>#${ksKac(x.no)}</b> ${ksKac(x.ad)}<small>${ksKac(x.takip)}${x.kargodaki && norm(x.kargodaki) !== norm(x.ad) ? ' · kargoda: ' + ksKac(x.kargodaki) : ''}${x.neden ? ' · ' + ksKac(x.neden) : ''}</small></span><span class="f ${ksKac(x.firma)}">${x.firma === 'dhl' ? 'DHL' : 'Aras'}</span></label>`).join('')}
      ${(KS.elle || []).length ? `<h4>Elle bakılacak, buna girmiyorum</h4>${KS.elle.map(x => `<div class="r"><i class="t">✋</i><span><b>#${ksKac(x.no)}</b> ${ksKac(x.ad)}<small>${ksKac(x.neden)}</small></span><span class="f ${ksKac(x.firma)}">${x.firma === 'dhl' ? 'DHL' : 'Aras'}</span></div>`).join('')}` : ''}</div>
      <div class="a">${KS.bekle ? '<button class="m dv">Devam et</button><button class="dr">Bitir</button>' : KS.calis ? '<button class="dr">Durdur</button>' : KS.bitti || !KS.l.length ? '<button class="m x">Kapat</button>' : `<button class="m bs" ${sec.length ? '' : 'disabled'}>Başlat (${sec.length})</button>`}</div></div>`;
    kut.querySelector('.l').scrollTop = kay;
    kut.querySelectorAll('.x').forEach(b => { b.onclick = ksKapat; });
    kut.querySelectorAll('[data-i]').forEach(c => { c.onchange = () => { KS.l[+c.dataset.i].sec = c.checked; ksCiz(); }; });
    const q = c => kut.querySelector(c); if (q('.bs')) q('.bs').onclick = () => { ksBaslat(); }; if (q('.dr')) q('.dr').onclick = () => { KS.dur = true; if (KS.bekle) KS.bekle(false); ksNot('Durduruluyor…', ''); }; if (q('.dv')) q('.dv').onclick = () => { if (KS.bekle) KS.bekle(true); };
    const sm = q('.r.simdi'); if (sm) sm.scrollIntoView({ block: 'nearest' });
  }
  function ksNot(t, renk) { KS.not = t; KS.renk = renk || ''; ksCiz(); }
  function ksAc() { if (KS.calis) return; const a = ksAdaylar(); Object.assign(KS, { l: a.uygun, elle: a.elle, acik: true, bitti: false, not: '', renk: '', bekle: null }); ksCiz(); }
  // Onayla'ya kullanıcı gerçekten bastı mı (betik tıklaması sayılmaz)
  window.addEventListener('click', e => { if (!KS.calis || !e.isTrusted) return; const b = e.target && e.target.closest && e.target.closest('button'); if (b && /^onayla$/i.test(temiz(b.textContent)) && b.closest('.modal-content,.modal-dialog,.modal-container,[role=dialog]')) KS.onay = Date.now(); }, true);
  const ksBekle = async (f, ms, ara = 120) => { const son = Date.now() + ms; for (;;) { if (KS.dur || !canli()) return null; const v = f(); if (v) return v; if (Date.now() > son) return null; await bekle(ara); } };
  const ksPencere = () => alanBul('kargo takip numarasi');
  async function ksBir(x) {
    const son = (d, n) => { x.son = d; x.neden = n || ''; return d; };
    if (ksPencere()) return son('hata', 'açık bir kargo penceresi var, önce onu kapat');
    // son hâli programdan yeniden sor: araya iptal / değişiklik girmiş olabilir
    const c = await yolla('/siparis?no=' + x.no), k = c && c.ok && c.veri && c.veri.no === x.no ? c.veri : null; if (!k) return son('hata', 'programa ulaşılamadı');
    listeKayit[x.no] = k; const eng = ksEngel(k); if (eng) return son('atla', eng);
    if (k.kargo.takip !== x.takip || k.kargo.firma !== x.firma) return son('atla', 'gönderi eşleşmesi değişti, yeniden bak');
    let tr = ksSatir(x.no); if (!tr) return son('atla', 'sipariş bu sayfada görünmüyor');
    if (!ksAcikMi(ksDurum(tr))) return son('atla', 'durumu "' + (ksDurum(tr) || 'okunamadı') + '"');
    tr.scrollIntoView({ block: 'center' }); await bekle(250);
    const ns = ksSecici(tr), kont = ns && ns.querySelector('.ng-select-container'); if (!kont) return son('hata', 'durum menüsü bulunamadı');
    if (document.querySelector('.ng-dropdown-panel')) return son('hata', 'açık bir menü var, kapatıp yeniden dene');
    sonSatir = { no: x.no, z: Date.now() };
    kont.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, view: window }));
    const pan = await ksBekle(() => ns.querySelector('.ng-dropdown-panel') || document.querySelector('.ng-dropdown-panel'), 3000); if (!pan) return son('hata', 'durum menüsü açılmadı');
    const sc = await ksBekle(() => [...pan.querySelectorAll('.ng-option')].find(o => norm(o.textContent) === 'kargoya verildi'), 1500); if (!sc) return son('hata', '"Kargoya Verildi" seçeneği bulunamadı');
    sonSatir = { no: x.no, z: Date.now() }; KS.onay = 0;
    sc.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, view: window })); sc.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
    if (!await ksBekle(ksPencere, 7000)) return son('hata', 'kargo penceresi açılmadı, siparişin durumuna bak');
    sonSatir = { no: x.no, z: Date.now() };
    // pencerenin içindeki kutu (doldurucu): aynı sipariş için Doldur'a basılır, sonucu o kutudan okunur
    const ku = () => { try { doldurucu(); } catch (e) {} const e = document.querySelector('.ensar-doldur'); return e && e.dataset.no === x.no ? e : null; };
    const b = await ksBekle(() => { const e = ku(); return e && (e.dataset.r === 'yesil' ? e : e.querySelector('.ensar-dbtn')); }, 4000);
    // Doldur'un işi bitince kutuya 'dolu' yazılır; ondan önceki yeşil, doldurma sürerken görünen ara hâldir
    const dl = b && b.matches('.ensar-dbtn') ? (b.click(), await ksBekle(() => { const e = document.querySelector('.ensar-doldur'); return e && e.dataset.dolu ? e : null; }, 8000)) : b;
    const tk = ksPencere(), tam = !!(dl && dl.dataset.r === 'yesil' && tk && tk.inp.value.replace(/\s/g, '') === x.takip && norm(firmaDeger(alanBul('kargo firmasi'))) === norm(FIRMA_AD[x.firma]));
    if (KS.dur) return son('elle', 'durduruldu, pencere açık kaldı');
    if (tam) ksNot(`#${ksKac(x.no)} ${ksKac(x.ad)} hazır: Onayla'ya bas<small>${FIRMA_AD[x.firma]} · ${ksKac(x.takip)}</small>`, 's');
    else ksNot(`#${ksKac(x.no)} tam doldurulamadı, elle düzelt<small>Olması gereken: ${FIRMA_AD[x.firma]} · ${ksKac(x.takip)}. Düzeltip Onayla'ya ya da Vazgeç'e bas.</small>`, 'k');
    while (ksPencere()) { if (KS.dur || !canli()) return son('elle', 'durduruldu, pencere açık kaldı'); await bekle(150); }
    if (!KS.onay) return son('atla', 'Onayla\'ya basılmadı');
    // kaydedildi mi: satırın durumu Kargoya Verildi olmalı
    const ok = await ksBekle(() => { const t = ksSatir(x.no); return t && norm(ksDurum(t)) === 'kargoya verildi'; }, 8000);
    return ok ? son('ok') : son('hata', KS.dur ? 'durduruldu, durumunu kontrol et' : 'Onayla\'ya basıldı ama durumu Kargoya Verildi görünmüyor, kontrol et');
  }
  async function ksBaslat() {
    if (KS.calis) return; Object.assign(KS, { calis: true, dur: false, bitti: false });
    for (const x of KS.l.filter(y => y.sec)) {
      if (KS.dur) break; x.son = 'simdi'; x.neden = ''; ksNot(`#${ksKac(x.no)} açılıyor…`, '');
      let d; try { d = await ksBir(x); } catch (e) { x.son = d = 'hata'; x.neden = String(e && e.message || e).slice(0, 80); }
      if (KS.dur) break;
      if (d === 'hata' || (d === 'atla' && /basılmadı/.test(x.neden))) { // bir terslik varsa kendiliğinden sürme
        const dv = new Promise(r => { KS.bekle = r; }); ksNot(`#${ksKac(x.no)}: ${ksKac(x.neden)}<small>Diğerleriyle devam edeyim mi?</small>`, d === 'hata' ? 'k' : 's');
        const y = await dv; KS.bekle = null; if (!y) break;
      } else await bekle(500);
    }
    KS.bekle = null; KS.calis = false; if (!KS.acik) return; KS.bitti = true;
    const n = t => KS.l.filter(x => x.sec && x.son === t).length, tp = KS.l.filter(x => x.sec).length;
    ksNot(`${n('ok')} sipariş Kargoya Verildi yapıldı${tp - n('ok') ? `<small>${tp - n('ok')} sipariş girilmedi, nedeni yanında yazıyor.</small>` : ''}`, n('ok') === tp ? 'y' : 's');
    try { listeZaman = 0; listeAnahtar = ''; degisti = true; hemen(); } catch (e) {}
  }

  // ---------- izleme ----------
  let sonAnahtar = '';
  let degisti = true, sonTam = 0;
  const bizim = n => n.nodeType === 1 && (n.classList.contains('ensar-etiket') || n.id === 'ensar-asistan-rozet' || n.id === 'ensar-asistan-kart' || n.id === 'ensar-kargo-sira' || n.id === 'ensar-not' || n.id === 'ensar-asistan-stil2' || n.id === 'ensar-gelistirici');
  // sipariş sayfası adresi (/panel/orders/edit/123): içerik gelmeden de sipariş no bilinir
  const urlNo = () => (/\/orders\/(?:edit|detail|show)\/(\d{3,12})/.exec(location.pathname) || [])[1] || '';
  // bu adreste henüz sipariş okunamadıysa: sayfa gizli/yükleniyor olabilir (görünür olması yalnızca class/style değişimiyle olur)
  const bekliyor = () => { const u = urlNo(); return !!u && ZM.no !== u && performance.now() - ZM.t0 < 60000; };
  let hemenZ = null; const hemen = () => { clearTimeout(hemenZ); hemenZ = setTimeout(() => { try { tara(); } catch (e) {} }, (kok && sonKayit) || listeOzet ? 60 : 20); }; // henüz bir şey gösterilmiyorsa daha çabuk bak
  const gozcu = new MutationObserver(kay => { if (degisti) return; const bk = bekliyor(); if (kay.some(k => (k.type !== 'attributes' || bk) && !(k.target.closest && k.target.closest('.ensar-etiket,#ensar-asistan-rozet,#ensar-asistan-kart')) && !(k.type === 'childList' && [...k.addedNodes, ...k.removedNodes].length && [...k.addedNodes, ...k.removedNodes].every(bizim)))) { degisti = true; hemen(); } })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'aria-hidden'] });
  document.addEventListener('click', () => { clearTimeout(hemenZ); hemenZ = setTimeout(() => { try { tara(); } catch (e) {} }, 350); }, true); // tıklayınca açılan pencere için beklemeden bak
  document.addEventListener('input', e => { if (!(e.target && e.target.closest && e.target.closest('.ensar-etiket'))) { degisti = true; hemen(); } }, true);
  function tara() {
    // uzantı güncellendi/yeniden yüklendi: bu kopya artık çalışmasın (yenisi sekmeye takılır)
    if (!canli()) { clearInterval(zaman); clearInterval(zaman2); try { gozcu.disconnect(); } catch (e) {} koptu = true; try { if (listeOzet) listeCiz(); else ciz(); } catch (e) {} return; }
    if (location.href !== ZM.url) ZM = { t0: performance.now(), betik: 0, url: location.href, bekle: '' };
    try { doldurucu(); } catch (e) {} // pencere yalnızca görünürlüğü değişerek açılabilir: her turda bak (ön elemeli, hafif)
    if (!degisti && Date.now() - sonTam < 20000) return;
    degisti = false; sonTam = Date.now();
    const L = listeTablosu();
    if (L) { okunamadi = false; sonKayit = null; sonAnahtar = ''; listeTara(L); return; }
    if (listeAnahtar) { listeAnahtar = ''; listeOzet = null; } // listeKayit kalır: listeye dönünce etiketler beklemeden gelsin, sonra tazelenir
    const un = urlNo();
    // içerik henüz okunamıyorsa adresteki numarayla bilinen kaydı hemen göster
    if (un && ZM.no !== un && (!sonKayit || sonKayit.no !== un)) { const on = listeKayit[un]; if (on) { sonKayit = Object.assign({}, on); rozetKur(); ciz(); } else if (!ZM.stor) { ZM.stor = 1; try { chrome.storage.local.get('s:' + un).then(y => { const k = y && y['s:' + un]; if (k && !ZM.no && urlNo() === un && (!sonKayit || sonKayit.no !== un)) { sonKayit = Object.assign({}, k); rozetKur(); ciz(); } }).catch(() => {}); } catch (e) {} } }
    // programa adresteki numarayı sor: API açıksa sipariş IdeaSoft'tan gelir, sayfa okunmadan kart dolar
    if (un && ZM.sorulan !== un) { ZM.sorulan = un; const t1 = performance.now(); yolla('/siparis-url', { no: un, uz: SURUM, host: location.hostname }).then(x => { if (!x || !x.ok || !x.veri || urlNo() !== un) return; ZM.api = performance.now() - t1; listeKayit[un] = x.veri; if (!sonKayit || sonKayit.no !== un || ZM.no !== un) { sonKayit = Object.assign({}, x.veri, sayfaOku && sayfaOku.no === un && sayfaOku.durum ? { durum: sayfaOku.durum } : {}); rozetKur(); ciz(); } }).catch(() => {}); }
    // SPA geçişinde adres yeni siparişi gösterirken sayfada bir süre ÖNCEKİ sipariş durur: onu yeni sipariş sanma
    let s = oku(); if (s && un && s.no !== un) { ZM.bekle = 'önceki sipariş ekranda'; s = null; }
    if (s) (globalThis.__ensarOkunan = globalThis.__ensarOkunan || {}).siparis = { ad: 'IdeaSoft sipariş sayfası #' + s.no, ver: () => {
      if (urlNo() && urlNo() !== s.no) return []; const q = sayfaOku && sayfaOku.no === s.no ? sayfaOku : s, e = q.ek || {}, f = e.fatura || {}, v = e.sevk || {};
      const T4 = 'teslimat bilgileri', F4 = 'fatura bilgileri', ili = b => [b.ilce, b.il].filter(Boolean).join(' / '), vNo = f.vergiNo || q.vergiNo || '';
      const L3 = [['Sipariş no', q.no, 'kimlik'], ['Ref No', q.ref, 'kimlik'], ['Sipariş tarihi', q.tarih], ['Durum', q.durum, 'tamam'],
        ['Teslimat alıcısı', q.alici, 'tamam', T4], ['Teslimat e-posta', v.eposta, '', T4], ['Teslimat adresi', v.adres || q.teslimAdres, '', T4], ['Teslimat ilçe / il', ili(v) || q.il, '', T4, v.il || q.il], ['Teslimat telefonu', v.tel, '', T4, String(v.tel || '').trim().slice(-9)],
        ['Fatura adı', f.ad || q.faturaAd, 'tamam', F4], ['Fatura e-posta', f.eposta, '', F4], ['Fatura adresi', f.adres || q.faturaAdres, '', F4], ['Fatura ilçe / il', ili(f), '', F4, f.il], ['Fatura telefonu', f.tel, '', F4, String(f.tel || '').trim().slice(-9)],
        [vNo.length === 11 ? 'Vergi Numarası: 11 hane, TC yazılmış' : 'Vergi Numarası', vNo, vNo.length === 11 ? 'uyari' : 'kimlik', F4, vNo, 'vergi numarası'], ['Vergi Dairesi', f.vergiDairesi, '', F4, f.vergiDairesi, 'vergi dairesi'], ['TC Kimlik No', f.tc, 'kimlik', F4, f.tc, 'tc kimlik numarası'],
        ['Seçilen kargo', q.kargoSecili], ['Kargo ücreti', q.kargoUcret], ['KDV', q.kdvTutar], ['Genel toplam', q.tutar, 'tamam'], ['Ödeme', q.odeme], ['Girili takip no', q.takipGirili, 'kimlik'], ['Girili firma', q.firmaGirili]]
        .map(([ad, d, tur, bolum, metin, etiket]) => ({ ad, deger: d || '', tur, bolum, etiket, metin: String(metin || d || '').split('\n')[0].slice(0, 60) }));
      (q.kalemler || []).forEach((k, i) => L3.push({ ad: 'Ürün ' + (i + 1), deger: [k.adet, k.ad, k.stok, k.tutar].filter(Boolean).join(' · '), metin: String(k.ad || k.stok || '').slice(0, 60), tur: 'tamam' }));
      const tk = alanBul('kargo takip numarasi'); if (tk && tk.inp) { const fr = alanBul('kargo firmasi'); L3.push({ ad: 'Doldur: takip no kutusu', deger: tk.inp.value || '(boş)', el: tk.inp, tur: 'kimlik' }); if (fr && fr.inp) L3.push({ ad: 'Doldur: firma', deger: firmaDeger(fr) || '(seçilmedi)', el: fr.grup || fr.inp, tur: 'kimlik' }); }
      return L3; } };
    if (s) { sayfaOku = s; if (ZM.no !== s.no) { ZM.no = s.no; ZM.oku = performance.now(); ZM.kart = 0; ZM.prog = 0; } }
    if (!s) {
      // sipariş sayfasına benziyor ama okunamadıysa sessiz kalma: kullanıcı kilidin çalışmadığını bilsin
      const k = kucuk(document.body ? document.body.innerText : '');
      const benziyor = k.includes('sipariş durumu') && /kargo bilgisini|sipariş detayını/.test(k);
      if (benziyor) { okunamadi = true; rozetKur(); ciz(); sonAnahtar = 'okunamadi'; return; }
      if (bekliyor()) { okunamadi = false; if (kok) ciz(); return; } // sipariş adresi: içerik gelene dek bekle, kartı silme
      if (kok) { kok.remove(); kok = null; sonKayit = null; } okunamadi = false; sonAnahtar = ''; return;
    }
    const a = s.no + '|' + s.durum + '|' + (s.takipGirili || '') + '|' + (s.firmaGirili || '') + '|' + (s.faturaFark || '') + '|' + [s.kargoSecili, s.kargoUcret, s.kdvTutar, s.tutar, (s.kalemler || []).length].join('|'); // sayfa parça parça geliyor: geç gelen kargo / tutar da programa gitsin
    if (a === sonAnahtar) return;
    sonAnahtar = a;
    // başka siparişe geçildiyse eskisini gösterme: listeden bilinen hâli hemen çiz, program cevabıyla tazelenir
    if (!sonKayit || sonKayit.no !== s.no) {
      const on = listeKayit[s.no]; sonKayit = on ? Object.assign({}, on, { durum: s.durum || on.durum }) : null; rozetKur(); ciz();
      // listede görülmemişse tarayıcıdaki son kaydı hemen göster (programın cevabı gelince tazelenir; servis çalışanını uyandırmayı beklemez)
      if (!on) { const no = s.no; try { chrome.storage.local.get('s:' + no).then(y => { const k = y && y['s:' + no]; if (k && sunucuNo !== no && (!sonKayit || sonKayit.no !== no || !sonKayit.cikti)) { sonKayit = Object.assign({}, k, { durum: s.durum || k.durum }); ciz(); } }).catch(() => {}); } catch (e) {} }
    }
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
  function havaleUyar(b, s) {
    if (modalAcik) return; modalAcik = true; rozetKur();
    const p = document.createElement('div'); p.className = 'perde';
    p.innerHTML = `<div class="kutu"><div class="kb"><span class="ke"><img src="${ENSAR_E}" alt="E"></span>Havale henüz onaylanmadı</div><div class="ki">
      <p><b>#${String(s.no).replace(/[<>&]/g, '')}</b>${s.hesap || s.musteri ? ' · ' + String(s.hesap || s.musteri).replace(/[<>&]/g, '') : ''}${s.tutar ? ' · ' + String(s.tutar).replace(/[<>&]/g, '') : ''}</p>
      <p class="not">Bu sipariş havale ile ödenecek ve ödeme Ensar Asistan'da "Geldi" olarak işaretlenmedi. Para gelmeden paketi hazırlamayalım.</p>
    </div><div class="ka"><button class="yine">Yine de yazdır</button><button class="vaz hac">Havaleyi programda aç</button></div></div>`;
    govde.appendChild(p);
    const kapat = () => { p.remove(); modalAcik = false; document.removeEventListener('keydown', tus, true); };
    const tus = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kapat(); } };
    document.addEventListener('keydown', tus, true);
    p.onclick = e => { if (e.target === p) kapat(); };
    p.querySelector('.hac').onclick = () => { kapat(); gonder({ no: s.no, tur: 'havaleAc' }); };
    p.querySelector('.yine').onclick = () => { kapat(); izinli = b; dugmeyeBas(b); };
    setTimeout(() => p.querySelector('.hac').focus(), 30);
  }
  function benzerUyar(b, s, bd) {
    if (modalAcik) return; modalAcik = true; rozetKur();
    const p = document.createElement('div'); p.className = 'perde';
    p.innerHTML = `<div class="kutu sari"><div class="kb"><span class="ke"><img src="${ENSAR_E}" alt="E"></span>Bu müşterinin başka siparişi de hazırlandı</div><div class="ki">
      <p><b>#${s.no}</b>${s.musteri ? ' · ' + String(s.musteri).replace(/[<>&]/g, '') : ''}</p>
      <ul>${bd.slice(0, 4).map(x => `<li><a href="${location.origin}/panel/orders/edit/${encodeURIComponent(x.no)}" target="_blank" style="color:#1A1A19;font-weight:700">#${x.no}</a> — kargo çıktısı ${gunAdi(x.cikti)} alındı · ${String(x.durum || '').replace(/[<>&]/g, '')}</li>`).join('')}</ul>
      <p class="not">İki ayrı paket mi gidecek, yoksa tek pakette mi birleştireceksin? Birleştireceksen bu çıktıyı almana gerek olmayabilir.</p>
    </div><div class="ka"><button class="yine">Ayrı paket, yazdır</button><button class="vaz">Vazgeç</button></div></div>`;
    govde.appendChild(p);
    const kapat = () => { p.remove(); modalAcik = false; };
    p.querySelector('.vaz').onclick = kapat;
    p.querySelector('.yine').onclick = () => { kapat(); izinli = b; dugmeyeBas(b); };
  }
  let kontrolEdiliyor = false;
  function kontrolBildir(metin) {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:2147483647;background:#1c1c1c;color:#fff;font:600 14px system-ui;padding:10px 16px;border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.3)';
    d.textContent = 'Ensar Asistan: ' + metin; (document.body || document.documentElement).appendChild(d); return d;
  }
  // program kapalı/yanıtsız ve tarayıcıda da kayıt yok: kör yazdırma yerine sor
  function baglantiYokUyar(b, no) {
    if (modalAcik) return; modalAcik = true;
    const p = document.createElement('div'); p.id = 'ensar-asistan-modal';
    const kok = p.attachShadow ? p.attachShadow({ mode: 'open' }) : p;
    kok.innerHTML = `<style>.ar{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:2147483646;display:flex;align-items:center;justify-content:center;font:15px system-ui}.k{background:#fff;border-radius:18px;padding:22px 24px;max-width:460px;box-shadow:0 20px 60px rgba(0,0,0,.3)}.k b{font-size:18px;display:block;margin-bottom:8px}.k p{color:#444;line-height:1.5;margin:0 0 16px}.a{display:flex;gap:10px;justify-content:flex-end}button{font:700 15px system-ui;border-radius:999px;padding:10px 20px;cursor:pointer}.y{background:#fff;color:#b3261e;border:2px solid #f1b9b2}.v{background:#1c1c1c;color:#FFC20E;border:0}</style><div class="ar"><div class="k"><b>Çıktı geçmişine bakılamadı</b><p>#${no} — Ensar Asistan programına ulaşılamadı (kapalı ya da açılıyor). Bu siparişin daha önce yazdırılıp yazdırılmadığını kontrol edemedim. Programı açıp tekrar dene ya da paketin hazırlanmadığından eminsen yazdır.</p><div class="a"><button class="y">Yine de yazdır</button><button class="v">Vazgeç</button></div></div></div>`;
    document.documentElement.appendChild(p);
    const kapat = () => { p.remove(); modalAcik = false; };
    kok.querySelector('.v').onclick = kapat;
    kok.querySelector('.y').onclick = () => { kapat(); izinli = b; dugmeyeBas(b); };
    setTimeout(() => kok.querySelector('.v').focus(), 30);
  }
  function ciftCiktiUyar(b, t, s, onceki) {
    if (modalAcik) return; modalAcik = true; rozetKur();
    const p = document.createElement('div'); p.className = 'perde';
    const c = s.cikti || [];
    p.innerHTML = `<div class="kutu"><div class="kb"><span class="ke"><img src="${ENSAR_E}" alt="E"></span>Bu siparişin çıktısı zaten alındı</div><div class="ki">
      <p><b>#${s.no}</b>${s.urun ? ' · ' + s.urun.replace(/[<>&]/g, '') : ''}</p>
      <ul>${onceki.slice(-4).map(x => `<li>${gunAdi(x.z)} — ${String(x.b || '').replace(/[<>&]/g, '')}</li>`).join('')}</ul>
      <p>Fatura: ${s.fatura ? `<span class="f var">✓ kesildi (${gunAdi(s.fatura.z)})</span>` : '<span class="f yok">kesilmedi — durum: ' + (s.durum || 'Onaylandı') + '</span>'}</p>
      <p class="not">Aynı ürün iki kez gönderilmesin diye yazdırmayı durdurdum. Bu siparişin paketi hazırlandı mı, kontrol et.</p>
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
    // çıktı geçmişine göre durdur: true dönerse uyarı açıldı, yazdırma yapılmaz
    const engelle = k => {
      if (!k) return false;
      if (k.havale && k.havale.durum === 'bekliyor' && grup(t) === 'kargo') { havaleUyar(b, k); return true; }
      const onceki = (k.cikti || []).filter(x => grup(x.b) === grup(t));
      if (onceki.length) { ciftCiktiUyar(b, t, k, onceki); return true; }
      const bd = (k.benzerDetay || []).filter(x => x.cikti);
      if (bd.length && grup(t) === 'kargo' && !(k.cikti || []).length) { benzerUyar(b, k, bd); return true; }
      return false;
    };
    if (izinli === b) { izinli = null; }
    else if (sonKayit && sonKayit.no === s.no && baglanti) {
      if (engelle(sonKayit)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    } else {
      // Sayfa yeni açıldı, kayıt henüz gelmedi (ya da başka siparişin kaydı duruyor): ESKİDEN tıklama kontrolsüz geçiyordu.
      // Artık yazdırma bekletilir, çıktı geçmişi o an programa sorulur; temizse yazdırma kendiliğinden devam eder (tıklama 5 sn geçerli).
      e.preventDefault(); e.stopImmediatePropagation();
      if (kontrolEdiliyor) return; kontrolEdiliyor = true;
      const bil = kontrolBildir('Çıktı geçmişi kontrol ediliyor…');
      (async () => {
        try {
          let k = null, ulasti = false;
          // sayfanın her açılışta zaten gönderdiği "görüldü" bildirimi: kaydı (çıktı geçmişiyle) geri döndürür; eski programlarda da çalışır
          const x = await Promise.race([yolla('/siparis', Object.assign({}, s, { uz: SURUM, host: location.hostname, gz: gozlem(s.no, s.durum) })), new Promise(r => setTimeout(() => r({ ok: false, zaman: true }), 3000))]);
          if (x && x.ok && !x.yerel) { ulasti = true; k = x.veri || null; if (k && k.no === s.no) { sonKayit = k; baglanti = true; } }
          else if (x && x.ok && x.veri) k = x.veri; // program kapalı: tarayıcıdaki kayıt
          if (!ulasti) { // program yanıt vermedi: tarayıcıdaki son kayıtlara bak
            try { const y = await chrome.storage.local.get('s:' + s.no); k = y['s:' + s.no] || null; } catch (er) {}
            if (!k && listeKayit && listeKayit[s.no]) k = listeKayit[s.no];
          }
          bil.remove();
          if (engelle(k)) return;
          if (!ulasti && !(k && (k.cikti || []).length)) { baglantiYokUyar(b, s.no); return; }
          izinli = b; dugmeyeBas(b);
        } finally { kontrolEdiliyor = false; try { bil.remove(); } catch (er) {} }
      })();
      return;
    }
    if (Date.now() - sonFlas < 800) return; sonFlas = Date.now();
    gonder(Object.assign({ tur: 'cikti', buton: t }, s), true);
  }, true);
  // ---------- "Hazırlanıyor" yapılırken çıktı yoksa dur ----------
  // Artık çıktı Logo'dan faturayla alınabiliyor: IdeaSoft'ta çıktı kaydı olmayan sipariş Hazırlanıyor yapılınca sor.
  // Seçenekler: "Faturayı Logo'dan kestim" (çıktı + fatura birlikte işaretlenir, durum değişikliği sürer) · "Yine de devam" · "Vazgeç".
  let hzSatir = { no: "", z: 0 };
  window.addEventListener('click', e => { // listedeki satırın ⋮ menüsü sayfanın başka yerine açılabilir: son tıklanan satırı hatırla
    try { const r = e.target && e.target.closest && e.target.closest('tr,[role=row]'); const et = r && r.querySelector('.ensar-etiket[data-no]'); if (et) hzSatir = { no: et.dataset.no, z: Date.now() }; } catch (x) {}
  }, true);
  let hzIzinli = null;
  window.addEventListener('click', e => {
    if (!canli()) return;
    const b = e.target && e.target.closest && e.target.closest('li,button,a,[role=menuitem],[role=option],.dropdown-item,.ng-option');
    if (!b || b.closest('#ensar-asistan-rozet,#ensar-asistan-kart,.ensar-etiket,#ensar-asistan-modal,thead,select,form[role=search]')) return;
    if (!/^hazırlanıyor$/i.test(temiz(b.innerText || b.textContent || ''))) return;
    if (hzIzinli === b) { hzIzinli = null; return; }
    // hangi sipariş: detay sayfası ya da az önce tıklanan liste satırı
    const d = oku(); let no = d && d.no, k = null;
    if (no) k = sonKayit && sonKayit.no === no ? sonKayit : listeKayit[no];
    else if (hzSatir.no && Date.now() - hzSatir.z < 15000) { no = hzSatir.no; k = listeKayit[no]; }
    if (!no) return;
    const hvBek = !!(k && k.havale && k.havale.durum === 'bekliyor' && !k.iptal);
    if (!hvBek && k && ((k.cikti || []).length || k.fatura || k.iptal)) return; // çıktısı/faturası zaten var, havale de beklemiyor
    e.preventDefault(); e.stopImmediatePropagation();
    // kart eski olabilir (fatura az önce Logo'da kesilip program kendiliğinden işaretlemiş olabilir): programa son hâlini sor
    const yedek = k || (d ? Object.assign({}, d) : { no });
    Promise.race([yolla('/siparis-url', { no, uz: SURUM, host: location.hostname }), new Promise(r => setTimeout(() => r(null), 2500))]).then(x => {
      const k2 = x && x.ok && x.veri && x.veri.no === no ? x.veri : null;
      if (k2) { listeKayit[no] = k2; if (sonKayit && sonKayit.no === no) { sonKayit = Object.assign({}, sonKayit, k2); try { ciz(); } catch (er) {} } }
      const kk = k2 || yedek, hv = !!(kk.havale && kk.havale.durum === 'bekliyor' && !kk.iptal);
      if (!hv && ((kk.cikti || []).length || kk.fatura || kk.iptal)) { hzIzinli = b; dugmeyeBas(b); return; }
      hazirlaniyorSor(b, no, kk);
    });
  }, true);
  function hazirlaniyorSor(b, no, k) {
    if (modalAcik) return; modalAcik = true;
    const p = document.createElement('div'); p.id = 'ensar-asistan-modal';
    const kokM = p.attachShadow ? p.attachShadow({ mode: 'open' }) : p;
    const ad = String(k.hesap || k.musteri || '').replace(/[<>&]/g, '');
    const hvBek = !!(k.havale && k.havale.durum === 'bekliyor'), ciktisiz = !((k.cikti || []).length || k.fatura);
    const bas = `<p><b>#${String(no).replace(/[<>&]/g, '')}</b>${ad ? ' · ' + ad : ''}${k.tutar ? ' · ' + String(k.tutar).replace(/[<>&]/g, '') : ''}<br>`;
    const govde = hvBek
      ? `<b class="t">Havale programda gelmedi görünüyor</b>${bas}Ödeme Havale/EFT ve programda "Geldi" işaretlenmedi. Para hesaba geçtiyse "Havale geldi"ye bas: program açılır, kimin teyit ettiğini yazıp kaydedersin; durum da Hazırlanıyor olur.${ciktisiz ? ' Faturayı da kestiysen programda çıktı + fatura birlikte işaretlenir.' : ''}</p><div class="a"><button class="vaz">Vazgeç</button><button class="dev">Yine de devam</button><button class="hv">💰 Havale geldi${ciktisiz ? '' : ''}</button>${ciktisiz ? '<button class="kes">💰 Havale geldi + 🧾 faturayı kestim</button>' : ''}</div>`
      : `<b class="t">Bu siparişin çıktısı alınmadı</b>${bas}Durumu Hazırlanıyor yapıyorsun ama programda çıktı kaydı yok. Faturayı Logo'dan kesip faturayla çıktı aldıysan "Faturayı Logo'dan kestim"e bas: çıktı ve fatura birlikte işaretlenir.</p><div class="a"><button class="vaz">Vazgeç</button><button class="dev">Yine de devam</button><button class="kes">🧾 Faturayı Logo'dan kestim</button></div>`;
    kokM.innerHTML = `<style>.ar{position:fixed;inset:0;background:rgba(0,0,0,.38);z-index:2147483646;display:flex;align-items:center;justify-content:center;font:15px system-ui}.k{background:#fff;border-radius:18px;padding:22px 24px;max-width:500px;box-shadow:0 20px 60px rgba(0,0,0,.3)}.k b.t{font-size:18px;display:block;margin-bottom:6px}.k p{color:#444;line-height:1.5;margin:0 0 14px}.a{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}button{font:700 14px system-ui;border-radius:999px;padding:10px 16px;cursor:pointer}.kes,.hv{background:#1c1c1c;color:#FFC20E;border:0}.dev{background:#fff;color:#444;border:2px solid #ddd}.vaz{background:#fff;color:#b3261e;border:2px solid #f1b9b2}</style>
      <div class="ar"><div class="k">${govde}</div></div>`;
    document.documentElement.appendChild(p);
    const kapat = () => { p.remove(); modalAcik = false; };
    const devam = () => { kapat(); hzIzinli = b; dugmeyeBas(b); };
    kokM.querySelector('.vaz').onclick = kapat;
    kokM.querySelector('.dev').onclick = devam;
    const taban = { no, uz: SURUM, host: location.hostname };
    const hvBtn = kokM.querySelector('.hv');
    if (hvBtn) hvBtn.onclick = async () => { hvBtn.disabled = true; await yolla('/siparis', Object.assign({}, taban, { tur: 'havaleAc' })); devam(); };
    const kesBtn = kokM.querySelector('.kes');
    if (kesBtn) kesBtn.onclick = async ev => {
      const bt = ev.currentTarget; bt.disabled = true; bt.textContent = 'İşaretleniyor…';
      await yolla('/siparis', Object.assign({}, taban, { tur: 'cikti', buton: "Logo'dan fatura ile çıktı" }));
      const x = await yolla('/siparis', Object.assign({}, taban, { tur: 'fatura' }));
      if (hvBek) await yolla('/siparis', Object.assign({}, taban, { tur: 'havaleAc' }));
      if (x && x.ok && x.veri) { if (sonKayit && sonKayit.no === no) sonKayit = x.veri; listeKayit[no] = x.veri; }
      devam();
      try { listeZaman = 0; listeAnahtar = ''; sonAnahtar = ''; degisti = true; hemen(); } catch (er) {}
    };
    setTimeout(() => { const f = kokM.querySelector('.hv') || kokM.querySelector('.kes'); if (f) f.focus(); }, 30);
  }
  try { chrome.runtime.onMessage.addListener(m => { if (m && m.ensarTazele === 'ideasoft' && canli()) { listeZaman = 0; listeAnahtar = ''; sonAnahtar = ''; degisti = true; hemen(); } }); } catch (e) {}
  const zaman = setInterval(() => { try { tara(); } catch (e) {} }, 1500);
  const zaman2 = setInterval(() => { try { if (bekliyor()) { degisti = true; tara(); } } catch (e) {} }, 250); // sipariş adresinde okunana dek sık bak (en fazla 60 sn)
  // sayfa açılınca beklemeden bak; IdeaSoft içeriği geç çizerse kısa aralıklarla tekrar dene
  [0, 250, 700].forEach(ms => setTimeout(() => { try { degisti = true; tara(); } catch (e) {} }, ms));
})();
