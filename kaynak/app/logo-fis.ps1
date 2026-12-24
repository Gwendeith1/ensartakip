param([int]$x = 0)
# Ensar Asistan - Logo yanı paneli: Logo'da AÇIK fişin (sipariş/fatura) satır tablosunu okur. Yalnızca OKUR (MSAA / IAccessible).
# Program "oku" satırı yolladıkça bir kez okur ve tek satır JSON yazar; boşta bekler (işlemci harcamaz). Program kapanınca (stdin kapanır) çıkar.
# Yalnızca GÖRÜNÜR pencerelere bakar (gizli sekmelerdeki büyük listeler okunmaz); bulunan tablonun penceresi hatırlanır, sonraki okumalar yalnız ona bakar.
$ErrorActionPreference = 'Continue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$kod = @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;
using Accessibility;

public static class LogoFis {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc f, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr p, EnumProc f, IntPtr l);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int InternalGetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern bool IsWindow(IntPtr h);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out RECT r);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
  [StructLayout(LayoutKind.Sequential)] public struct POINT { public int X, Y; public POINT(int x, int y) { X = x; Y = y; } }
  [DllImport("user32.dll")] static extern IntPtr WindowFromPoint(POINT p);
  [DllImport("user32.dll")] static extern bool IsChild(IntPtr ust, IntPtr alt);
  [DllImport("user32.dll")] static extern IntPtr GetParent(IntPtr h);
  [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr c);
  [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
  // Windows %125/%150 ölçekte bu süreç "ölçekten habersiz" sayılırsa bütün konumlar küçük gelir (1920 → 1536): gerçek piksele geç
  public static void Dpi() { try { if (!SetProcessDpiAwarenessContext(new IntPtr(-4))) SetProcessDPIAware(); } catch { try { SetProcessDPIAware(); } catch { } } }
  // Logo'nun kendi bildirdiği konumlar (accLocation) ile gerçek pencere konumu farklı ölçekte olabilir: pencerenin iki ölçüsünü karşılaştırıp çevir
  static double kX = 0, kY = 0, gX = 0, gY = 0, oX = 1, oY = 1;
  static void Kalibre(IntPtr h) {
    kX = kY = gX = gY = 0; oX = oY = 1; object o; RECT r; int x, y, w, b;
    try {
      if (!GetWindowRect(h, out r) || AccessibleObjectFromWindow(h, 0, ref G, out o) != 0 || !(o is IAccessible)) return;
      ((IAccessible)o).accLocation(out x, out y, out w, out b, 0); if (w < 50 || b < 20) return;
      double sx = (r.R - r.L) / (double)w, sy = (r.B - r.T) / (double)b; if (sx < 0.4 || sx > 4 || sy < 0.4 || sy > 4) return;
      kX = x; kY = y; gX = r.L; gY = r.T; oX = sx; oY = sy;
    } catch { }
  }
  static bool Yer(IAccessible k, object id, out int x, out int y, out int w, out int h) {
    x = y = w = h = 0; try { k.accLocation(out x, out y, out w, out h, id); } catch { return false; }
    x = (int)Math.Round(gX + (x - kX) * oX); y = (int)Math.Round(gY + (y - kY) * oY); w = (int)Math.Round(w * oX); h = (int)Math.Round(h * oY); return w > 0 && h > 0;
  }
  // Logo'da arka sekmelerin pencereleri de "görünür" sayılıyor: gerçekten EN ÖNDE mi? (penceredeki birkaç noktada en üstteki pencere bu ya da çocuğu)
  static readonly double[][] NOKTA = { new[] { .1, .5 }, new[] { .3, .5 }, new[] { .5, .5 }, new[] { .2, .2 }, new[] { .4, .8 }, new[] { .15, .85 } };
  static bool Onde(IntPtr h) {
    RECT r; if (!GetWindowRect(h, out r)) return false; int w = r.R - r.L, y = r.B - r.T;
    foreach (var n in NOKTA) { IntPtr hit = WindowFromPoint(new POINT(r.L + (int)(w * n[0]), r.T + (int)(y * n[1]))); if (hit == h || IsChild(h, hit)) return true; }
    return false;
  }
  [DllImport("oleacc.dll")] static extern int AccessibleObjectFromWindow(IntPtr h, uint id, ref Guid g, [MarshalAs(UnmanagedType.IUnknown)] out object o);
  [DllImport("oleacc.dll")] static extern int AccessibleChildren(IAccessible p, int start, int n, [Out] object[] arr, out int got);

  static readonly Regex SATIR = new Regex(@"^(Satır|Satir|Row)\s+\d+$", RegexOptions.IgnoreCase);
  static readonly Regex HUCRE1 = new Regex(@"^(.*)\s+(satır|satir|row)\s+1$", RegexOptions.IgnoreCase);
  static string J(string s) {
    if (s == null) return "";
    var b = new StringBuilder();
    foreach (char c in s) { if (c == '"' || c == '\\') { b.Append('\\'); b.Append(c); } else if (c < 32) b.Append(' '); else b.Append(c); }
    return b.ToString();
  }
  static string Ad(IAccessible a, object id) { try { return a.get_accName(id) ?? ""; } catch { return ""; } }
  static string Deger(IAccessible a, object id) { try { return a.get_accValue(id) ?? ""; } catch { return ""; } }
  static int Rol(IAccessible a, object id) { try { return Convert.ToInt32(a.get_accRole(id)); } catch { return 0; } }
  static int Durum(IAccessible a, object id) { try { return Convert.ToInt32(a.get_accState(id)); } catch { return 0; } }
  static object[] Cocuklar(IAccessible a, int sinir) {
    int n = 0; try { n = a.accChildCount; } catch { return new object[0]; }
    if (n <= 0) return new object[0];
    if (n > sinir) n = sinir;
    var arr = new object[n]; int got = 0;
    try { AccessibleChildren(a, 0, n, arr, out got); } catch { return new object[0]; }
    if (got < n) Array.Resize(ref arr, got);
    return arr;
  }
  class Tablo { public List<string> sutun = new List<string>(); public List<string> satir = new List<string>(); public List<int[]> hucre = new List<int[]>(); }
  static bool yerIste = false;
  static List<Tablo> tablolar;
  static System.Diagnostics.Stopwatch saat;
  static int dugum;
  static void Gez(IAccessible a, int d, Tablo t) {
    if (a == null || d > 14 || saat.ElapsedMilliseconds > 5000 || dugum > 6000) return;
    foreach (object c in Cocuklar(a, 400)) {
      dugum++;
      IAccessible ca = c as IAccessible; object id = ca != null ? (object)0 : c; IAccessible kaynak = ca ?? a;
      if ((Durum(kaynak, id) & 0x8000) != 0) continue; // görünmez
      string ad = Ad(kaynak, id); int rol = Rol(kaynak, id);
      if ((rol == 28 || rol == 34) && SATIR.IsMatch(ad.Trim())) {
        if (t == null) { t = new Tablo(); tablolar.Add(t); }
        if (t.satir.Count >= 200) continue;
        t.satir.Add(Deger(kaynak, id));
        if (yerIste && ca != null && t.satir.Count <= 12) { int sr = t.satir.Count - 1, si = 0; foreach (object h in Cocuklar(ca, 60)) { IAccessible ha = h as IAccessible; object hid = ha != null ? (object)0 : h; int hx, hy, hw, hh; if ((Durum(ha ?? ca, hid) & 0x8000) == 0 && Yer(ha ?? ca, hid, out hx, out hy, out hw, out hh)) t.hucre.Add(new[] { sr, si, hx, hy, hw, hh }); si++; } }
        if (t.sutun.Count == 0 && ca != null) {
          foreach (object h in Cocuklar(ca, 200)) {
            IAccessible ha = h as IAccessible; object hid = ha != null ? (object)0 : h; IAccessible hk = ha ?? ca;
            var m = HUCRE1.Match(Ad(hk, hid).Trim()); t.sutun.Add(m.Success ? m.Groups[1].Value.Trim() : "");
          }
        }
        continue;
      }
      if (ca != null) Gez(ca, d + 1, rol == 24 || rol == 33 ? null : t);
    }
  }
  static bool FisTablosu(Tablo t) {
    string s = string.Join("|", t.sutun).ToUpperInvariant();
    return s.Contains("TOPLAM TUTAR") && (s.Contains("BİRİM FİYAT") || s.Contains("BIRIM FIYAT") || s.Contains("NET FİYAT") || s.Contains("NET FIYAT"));
  }
  static IntPtr hatirla = IntPtr.Zero; static int onSay = -1, arkaSay = -1;
  static Guid G = new Guid("618736E0-3C3D-11CF-810C-00AA00389B71");
  static List<Tablo> PencereOku(IntPtr h) {
    tablolar = new List<Tablo>(); if (yerIste) Kalibre(h);
    object o; try { if (AccessibleObjectFromWindow(h, 0xFFFFFFFC, ref G, out o) == 0 && o is IAccessible) Gez((IAccessible)o, 0, null); } catch { }
    return tablolar;
  }
  // Form okuma (Cari Kart ve açık fişin üst / alt alanları): etiket 41, kutu 42, işaret kutusu 44, açılır liste 46. Yalnızca OKUR.
  // Pencere ilk kez okunurken ağaç gezilir; sonraki okumalarda yalnız bilinen kutuların değeri sorulur (Logo'yu yormaz).
  // Bir kutu gizlenince (Genel / Detaylar sekmesi değişince) ya da pencere taşınınca yeniden gezilir.
  class Oge { public IAccessible k; public object id; public int rol; public string ad; public int x, y, w, h; }
  class FormB { public IntPtr pen = IntPtr.Zero; public List<Oge> l = new List<Oge>(); public RECT r; public DateTime z; }
  static FormB fCari = new FormB(), fFis = new FormB();
  static StringBuilder ogeler; static int ogeSay;
  static int DurumH(Oge o) { try { return Convert.ToInt32(o.k.get_accState(o.id)); } catch { return 0x8000; } }
  static void Topla(IAccessible a, int d, List<Oge> l) {
    if (a == null || d > 18 || saat.ElapsedMilliseconds > 4000 || dugum > 4000 || l.Count > 400) return;
    foreach (object c in Cocuklar(a, 300)) {
      dugum++;
      IAccessible ca = c as IAccessible; object id = ca != null ? (object)0 : c; IAccessible k = ca ?? a;
      if ((Durum(k, id) & 0x8000) != 0) continue;
      int rol = Rol(k, id);
      if (rol == 24 || rol == 28 || rol == 33 || rol == 34) continue; // tablo / liste içine girme: satırlar ayrı okunuyor
      if (rol == 41 || rol == 42 || rol == 44 || rol == 45 || rol == 46) {
        int x, y, w, h; if (Yer(k, id, out x, out y, out w, out h)) l.Add(new Oge { k = k, id = id, rol = rol, ad = Ad(k, id), x = x, y = y, w = w, h = h });
      }
      if (ca != null) Topla(ca, d + 1, l);
    }
  }
  static string FormOku(string tur, IntPtr pen, FormB f) {
    saat = System.Diagnostics.Stopwatch.StartNew(); dugum = 0; bool gez = true; RECT r; GetWindowRect(pen, out r);
    var dg = new List<string>();
    if (f.pen == pen && f.l.Count > 0 && f.r.L == r.L && f.r.T == r.T && f.r.R == r.R && f.r.B == r.B && (DateTime.Now - f.z).TotalSeconds < 60) {
      gez = false;
      foreach (var o in f.l) { if (o.rol == 41) { dg.Add(""); continue; } int st = DurumH(o); if ((st & 0x8000) != 0) { gez = true; break; } dg.Add(o.rol == 44 || o.rol == 45 ? ((st & 0x10) != 0 ? "1" : "0") : Deger(o.k, o.id)); }
    }
    if (gez) {
      f.pen = pen; f.r = r; f.z = DateTime.Now; f.l = new List<Oge>(); dg.Clear(); Kalibre(pen);
      object a; try { if (AccessibleObjectFromWindow(pen, 0xFFFFFFFC, ref G, out a) == 0 && a is IAccessible) Topla((IAccessible)a, 0, f.l); } catch { }
      foreach (var o in f.l) dg.Add(o.rol == 41 ? "" : o.rol == 44 || o.rol == 45 ? ((DurumH(o) & 0x10) != 0 ? "1" : "0") : Deger(o.k, o.id));
    }
    var sb = new StringBuilder("{\"" + tur + "\":true,\"gez\":" + (gez ? "true" : "false") + ",\"olcek\":\"" + oX.ToString("0.###", System.Globalization.CultureInfo.InvariantCulture) + "\",\"ogeler\":[");
    for (int i = 0; i < f.l.Count && i < dg.Count; i++) { var o = f.l[i]; string ad = o.ad.Length > 120 ? o.ad.Substring(0, 120) : o.ad, v = dg[i] ?? ""; if (v.Length > 300) v = v.Substring(0, 300);
      if (i > 0) sb.Append(","); sb.Append("[" + o.rol + ",\"" + J(ad) + "\",\"" + J(v) + "\"," + o.x + "," + o.y + "," + o.w + "," + o.h + "]"); }
    sb.Append("],\"ms\":" + saat.ElapsedMilliseconds + ",\"dugum\":" + dugum + "}"); return sb.ToString();
  }
  // açık fişin sayfası: satır tablosunun penceresinden MDICLIENT'in altındaki sayfaya kadar çık
  public static string Form() {
    if (hatirla == IntPtr.Zero || !IsWindow(hatirla) || !Onde(hatirla)) return "{\"form\":true,\"yok\":true}";
    IntPtr p = hatirla; var c = new StringBuilder(128);
    for (int i = 0; i < 14; i++) { IntPtr u = GetParent(p); if (u == IntPtr.Zero) break; c.Length = 0; GetClassName(u, c, 128); if (c.ToString().ToUpperInvariant().Contains("MDICLIENT")) return FormOku("form", p, fFis); p = u; }
    return "{\"form\":true,\"yok\":true,\"neden\":\"sayfa\"}";
  }
  // Teşhis: görünen tüm alt pencereler (sınıf, boyut) + bulunan tüm tablolar (sütun + ilk satır) + en büyük pencerenin ilk öğeleri. Yalnızca OKUR.
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  public static string Tani() {
    saat = System.Diagnostics.Stopwatch.StartNew(); dugum = 0;
    IntPtr ana = IntPtr.Zero;
    EnumWindows((h, l) => { if (!IsWindowVisible(h)) return true; var s = new StringBuilder(512); InternalGetWindowText(h, s, 512); if (s.ToString().Contains("Logo Asistan")) { ana = h; return false; } return true; }, IntPtr.Zero);
    if (ana == IntPtr.Zero) return "{\"tani\":true,\"hata\":\"Logo yok\"}";
    var pen = new List<KeyValuePair<long, IntPtr>>(); var sb = new StringBuilder("{\"tani\":true,\"pencereler\":[");
    int i = 0;
    EnumChildWindows(ana, (h, l) => { if (!IsWindowVisible(h)) return true; RECT r; GetWindowRect(h, out r); long w = r.R - r.L, y = r.B - r.T; if (w < 200 || y < 40) return true;
      var c = new StringBuilder(128); GetClassName(h, c, 128); bool on = Onde(h); if (on) pen.Add(new KeyValuePair<long, IntPtr>(w * y, h));
      if (i++ < 60) { if (i > 1) sb.Append(","); sb.Append("\"" + J(c.ToString().Replace("WindowsForms10.", "WF.")) + " " + w + "x" + y + (on ? " ÖN" : "") + "\""); } return true; }, IntPtr.Zero);
    sb.Append("],\"tablolar\":[");
    pen.Sort((p, q) => p.Key.CompareTo(q.Key)); int tn = 0; var gor = new HashSet<string>();
    foreach (var kv in pen) {
      if (saat.ElapsedMilliseconds > 8000) break;
      foreach (var t in PencereOku(kv.Value)) {
        string ilk = t.satir.Count > 0 ? t.satir[0] : ""; string anahtar = string.Join("|", t.sutun) + "#" + ilk; if (gor.Contains(anahtar)) continue; gor.Add(anahtar);
        if (tn++ > 0) sb.Append(","); if (tn > 12) break;
        sb.Append("{\"satirSay\":" + t.satir.Count + ",\"sutun\":\"" + J(string.Join("|", t.sutun)) + "\",\"ilk\":\"" + J(ilk.Length > 300 ? ilk.Substring(0, 300) : ilk) + "\"}");
      }
    }
    sb.Append("],\"ogeler\":[");
    // en büyük görünür pencerede ilk 150 öğe: rol:ad=değer (tablo neden tanınmadı)
    if (pen.Count > 0) { ogeler = new StringBuilder(); ogeSay = 0; object o; try { if (AccessibleObjectFromWindow(pen[pen.Count - 1].Value, 0xFFFFFFFC, ref G, out o) == 0 && o is IAccessible) TaniTopla((IAccessible)o, 0); } catch { } sb.Append(ogeler.ToString()); }
    sb.Append("],\"ms\":" + saat.ElapsedMilliseconds + "}");
    return sb.ToString();
  }
  static void TaniTopla(IAccessible a, int d) {
    if (a == null || d > 12 || ogeSay > 150 || saat.ElapsedMilliseconds > 12000) return;
    foreach (object c in Cocuklar(a, 60)) {
      IAccessible ca = c as IAccessible; object id = ca != null ? (object)0 : c; IAccessible k = ca ?? a;
      int rol = Rol(k, id), st = Durum(k, id); string ad = Ad(k, id), dg = Deger(k, id);
      if (ogeSay > 0) ogeler.Append(",");
      ogeler.Append("\"" + d + ":" + rol + ((st & 0x8000) != 0 ? "g" : "") + ":" + J(ad.Length > 40 ? ad.Substring(0, 40) : ad) + "=" + J(dg.Length > 60 ? dg.Substring(0, 60) : dg) + "\""); ogeSay++;
      if (ca != null) TaniTopla(ca, d + 1);
      if (ogeSay > 150) return;
    }
  }
  public static string Cari() {
    saat = System.Diagnostics.Stopwatch.StartNew(); dugum = 0;
    IntPtr pen = IntPtr.Zero;
    EnumWindows((h, l) => { if (!IsWindowVisible(h)) return true; var s = new StringBuilder(256); InternalGetWindowText(h, s, 256); if (s.ToString().Trim().StartsWith("Cari Kart")) { pen = h; return false; } return true; }, IntPtr.Zero);
    if (pen == IntPtr.Zero) return "{\"cari\":true,\"yok\":true}";
    return FormOku("cari", pen, fCari);
  }
  public static string Oku(bool yer) {
    yerIste = yer;
    saat = System.Diagnostics.Stopwatch.StartNew(); dugum = 0;
    IntPtr ana = IntPtr.Zero;
    EnumWindows((h, l) => { if (!IsWindowVisible(h)) return true; var s = new StringBuilder(512); InternalGetWindowText(h, s, 512); if (s.ToString().Contains("Logo Asistan")) { ana = h; return false; } return true; }, IntPtr.Zero);
    if (ana == IntPtr.Zero) return "{\"hata\":\"Logo Asistan penceresi yok\"}";
    Tablo bulunan = null; string kaynak = "hafiza";
    if (hatirla != IntPtr.Zero && IsWindow(hatirla) && IsWindowVisible(hatirla) && Onde(hatirla)) { foreach (var t in PencereOku(hatirla)) if (FisTablosu(t)) { bulunan = t; break; } }
    if (bulunan == null) {
      kaynak = "arama"; hatirla = IntPtr.Zero;
      var aday = new List<KeyValuePair<long, IntPtr>>();
      int arka = 0;
      EnumChildWindows(ana, (h, l) => { if (!IsWindowVisible(h)) return true; RECT r; GetWindowRect(h, out r); long w = r.R - r.L, y = r.B - r.T; if (w >= 300 && y >= 60) { if (Onde(h)) aday.Add(new KeyValuePair<long, IntPtr>(w * y, h)); else arka++; } return true; }, IntPtr.Zero);
      onSay = aday.Count; arkaSay = arka;
      aday.Sort((p, q) => p.Key.CompareTo(q.Key)); // küçükten büyüğe: önce tablonun kendi penceresi
      foreach (var kv in aday) {
        if (saat.ElapsedMilliseconds > 5000) break;
        foreach (var t in PencereOku(kv.Value)) if (FisTablosu(t)) { bulunan = t; hatirla = kv.Value; break; }
        if (bulunan != null) break;
      }
    }
    var sb = new StringBuilder();
    sb.Append("{\"s\":4,\"ms\":" + saat.ElapsedMilliseconds + ",\"dugum\":" + dugum + ",\"kaynak\":\"" + kaynak + "\",\"onde\":" + onSay + ",\"arka\":" + arkaSay);
    if (bulunan != null) {
      sb.Append(",\"sutun\":[");
      for (int i = 0; i < bulunan.sutun.Count; i++) { if (i > 0) sb.Append(","); sb.Append("\"" + J(bulunan.sutun[i]) + "\""); }
      sb.Append("],\"satir\":[");
      for (int i = 0; i < bulunan.satir.Count; i++) { if (i > 0) sb.Append(","); sb.Append("\"" + J(bulunan.satir[i]) + "\""); }
      sb.Append("]"); RECT yr; if (hatirla != IntPtr.Zero && GetWindowRect(hatirla, out yr)) sb.Append(",\"yer\":[" + yr.L + "," + yr.T + "," + (yr.R - yr.L) + "," + (yr.B - yr.T) + "]");
      if (bulunan.hucre.Count > 0) { sb.Append(",\"hucre\":["); for (int i = 0; i < bulunan.hucre.Count; i++) { if (i > 0) sb.Append(","); sb.Append("[" + string.Join(",", bulunan.hucre[i]) + "]"); } sb.Append("]"); }
    } else sb.Append(",\"yok\":true");
    sb.Append("}");
    return sb.ToString();
  }
}
'@
# -IgnoreWarnings: Windows PowerShell derleyici UYARISINI da hata sayar (2.1.0'da kullanılmayan bir alan yüzünden okuyucu hiç açılmadı)
try { Add-Type -TypeDefinition $kod -ReferencedAssemblies 'Accessibility' -IgnoreWarnings } catch { [Console]::Out.WriteLine('{"hata":"Add-Type: ' + ($_.Exception.Message -replace '["\\\r\n\t]', ' ').PadRight(160).Substring(0, 160).Trim() + '"}'); [Console]::Out.Flush(); exit 1 }
[LogoFis]::Dpi()
[Console]::Out.WriteLine('{"hazir":true}'); [Console]::Out.Flush()
while ($true) {
  $l = [Console]::In.ReadLine()
  if ($l -eq $null) { exit }
  if ($l.Trim() -eq 'tani') { $s = '{"tani":true,"hata":"tani"}'; try { $s = [LogoFis]::Tani() } catch { $s = '{"tani":true,"hata":"' + ($_.Exception.Message -replace '["\\]', ' ') + '"}' }; [Console]::Out.WriteLine($s); [Console]::Out.Flush(); continue }
  if ($l.Trim() -eq 'cari') { $s = '{"hata":"cari"}'; try { $s = [LogoFis]::Cari() } catch { $s = '{"hata":"' + ($_.Exception.Message -replace '["\\]', ' ') + '"}' }; [Console]::Out.WriteLine($s); [Console]::Out.Flush(); continue }
  if ($l.Trim() -eq 'form') { $s = '{"form":true,"hata":"form"}'; try { $s = [LogoFis]::Form() } catch { $s = '{"form":true,"hata":"' + ($_.Exception.Message -replace '["\\]', ' ') + '"}' }; [Console]::Out.WriteLine($s); [Console]::Out.Flush(); continue }
  if ($l.Trim() -eq 'oku' -or $l.Trim() -eq 'oku yer') { $s = '{"hata":"okuma"}'; try { $s = [LogoFis]::Oku($l.Trim() -eq 'oku yer') } catch { $s = '{"hata":"' + ($_.Exception.Message -replace '["\\]', ' ') + '"}' }; [Console]::Out.WriteLine($s); [Console]::Out.Flush() }
}
