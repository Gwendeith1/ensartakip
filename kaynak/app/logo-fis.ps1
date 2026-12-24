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
  class Tablo { public List<string> sutun = new List<string>(); public List<string> satir = new List<string>(); }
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
    tablolar = new List<Tablo>();
    object o; try { if (AccessibleObjectFromWindow(h, 0xFFFFFFFC, ref G, out o) == 0 && o is IAccessible) Gez((IAccessible)o, 0, null); } catch { }
    return tablolar;
  }
  // Cari Kart penceresi: etiket (statik metin) ve alanların (düzenleme kutusu) adı, değeri, ekrandaki yeri. Yalnızca OKUR.
  static StringBuilder ogeler; static int ogeSay;
  static void Topla(IAccessible a, int d) {
    if (a == null || d > 16 || saat.ElapsedMilliseconds > 4000 || dugum > 4000 || ogeSay > 600) return;
    foreach (object c in Cocuklar(a, 300)) {
      dugum++;
      IAccessible ca = c as IAccessible; object id = ca != null ? (object)0 : c; IAccessible k = ca ?? a;
      int st = Durum(k, id); if ((st & 0x8000) != 0) continue;
      int rol = Rol(k, id);
      if (rol == 41 || rol == 42 || rol == 46) {
        string ad = Ad(k, id), dg = rol == 41 ? "" : Deger(k, id);
        if ((ad.Length > 0 && ad.Length < 120) || (dg.Length > 0 && dg.Length < 200)) {
          int x = 0, y = 0, w = 0, h = 0; try { k.accLocation(out x, out y, out w, out h, id); } catch { }
          if (ogeSay > 0) ogeler.Append(",");
          ogeler.Append("[" + rol + ",\"" + J(ad) + "\",\"" + J(dg) + "\"," + x + "," + y + "," + w + "," + h + "]"); ogeSay++;
        }
      }
      if (ca != null) Topla(ca, d + 1);
    }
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
    saat = System.Diagnostics.Stopwatch.StartNew(); dugum = 0; ogeler = new StringBuilder(); ogeSay = 0;
    IntPtr pen = IntPtr.Zero;
    EnumWindows((h, l) => { if (!IsWindowVisible(h)) return true; var s = new StringBuilder(256); InternalGetWindowText(h, s, 256); if (s.ToString().Trim().StartsWith("Cari Kart")) { pen = h; return false; } return true; }, IntPtr.Zero);
    if (pen == IntPtr.Zero) return "{\"cari\":true,\"yok\":true}";
    object o; try { if (AccessibleObjectFromWindow(pen, 0xFFFFFFFC, ref G, out o) == 0 && o is IAccessible) Topla((IAccessible)o, 0); } catch { }
    return "{\"cari\":true,\"ms\":" + saat.ElapsedMilliseconds + ",\"dugum\":" + dugum + ",\"ogeler\":[" + ogeler.ToString() + "]}";
  }
  public static string Oku() {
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
    sb.Append("{\"s\":3,\"ms\":" + saat.ElapsedMilliseconds + ",\"dugum\":" + dugum + ",\"kaynak\":\"" + kaynak + "\",\"onde\":" + onSay + ",\"arka\":" + arkaSay);
    if (bulunan != null) {
      sb.Append(",\"sutun\":[");
      for (int i = 0; i < bulunan.sutun.Count; i++) { if (i > 0) sb.Append(","); sb.Append("\"" + J(bulunan.sutun[i]) + "\""); }
      sb.Append("],\"satir\":[");
      for (int i = 0; i < bulunan.satir.Count; i++) { if (i > 0) sb.Append(","); sb.Append("\"" + J(bulunan.satir[i]) + "\""); }
      sb.Append("]"); RECT yr; if (hatirla != IntPtr.Zero && GetWindowRect(hatirla, out yr)) sb.Append(",\"yer\":[" + yr.L + "," + yr.T + "," + (yr.R - yr.L) + "," + (yr.B - yr.T) + "]");
    } else sb.Append(",\"yok\":true");
    sb.Append("}");
    return sb.ToString();
  }
}
'@
try { Add-Type -TypeDefinition $kod -ReferencedAssemblies 'Accessibility' } catch { [Console]::Out.WriteLine('{"hata":"Add-Type"}'); [Console]::Out.Flush(); exit 1 }
[Console]::Out.WriteLine('{"hazir":true}'); [Console]::Out.Flush()
while ($true) {
  $l = [Console]::In.ReadLine()
  if ($l -eq $null) { exit }
  if ($l.Trim() -eq 'tani') { $s = '{"tani":true,"hata":"tani"}'; try { $s = [LogoFis]::Tani() } catch { $s = '{"tani":true,"hata":"' + ($_.Exception.Message -replace '["\\]', ' ') + '"}' }; [Console]::Out.WriteLine($s); [Console]::Out.Flush(); continue }
  if ($l.Trim() -eq 'cari') { $s = '{"hata":"cari"}'; try { $s = [LogoFis]::Cari() } catch { $s = '{"hata":"' + ($_.Exception.Message -replace '["\\]', ' ') + '"}' }; [Console]::Out.WriteLine($s); [Console]::Out.Flush(); continue }
  if ($l.Trim() -eq 'oku') { $s = '{"hata":"okuma"}'; try { $s = [LogoFis]::Oku() } catch { $s = '{"hata":"' + ($_.Exception.Message -replace '["\\]', ' ') + '"}' }; [Console]::Out.WriteLine($s); [Console]::Out.Flush() }
}
