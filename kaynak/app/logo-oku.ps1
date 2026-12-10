$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
# Logo Asistan penceresindeki tabloları (DevExpress) ekran okuyucu kanalıyla (MSAA / IAccessible) okur.
# Kayıtları değiştirmez. 'yenile' verilirse önce listelerin "[F5] Yenile" düğmelerine basar (yalnızca listeyi tazeler).
# Çıktı: her tablo için satırların hücre değerleri (';' ile) ve ilk satırdan alınan sütun sırası.
$yenile = ($args.Count -gt 0 -and $args[0] -eq 'yenile')
$kod = @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;
using Accessibility;

public static class LogoOku2 {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc f, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr p, EnumProc f, IntPtr l);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out RECT r);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
  [DllImport("oleacc.dll")] static extern int AccessibleObjectFromWindow(IntPtr h, uint id, ref Guid g, [MarshalAs(UnmanagedType.IUnknown)] out object o);
  [DllImport("oleacc.dll")] static extern int AccessibleChildren(IAccessible p, int start, int n, [Out] object[] arr, out int got);
  [DllImport("oleacc.dll")] static extern int WindowFromAccessibleObject(IAccessible acc, out IntPtr h);
  [DllImport("user32.dll")] static extern bool PostMessage(IntPtr h, uint msg, IntPtr w, IntPtr l);
  [DllImport("user32.dll")] static extern bool GetClientRect(IntPtr h, out RECT r);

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
  static List<Tablo> tablolar = new List<Tablo>();
  static int toplamSatir = 0;
  static System.Diagnostics.Stopwatch saat = System.Diagnostics.Stopwatch.StartNew();
  static bool Doldu() { return saat.ElapsedMilliseconds > 70000; }
  static bool kesik = false;

  // satır kabını bulana kadar in; satırları değerleriyle topla, yalnızca ilk satırın hücrelerinden sütun sırasını al
  static void Gez(IAccessible a, int d, Tablo t) {
    if (a == null || d > 30 || toplamSatir > 60000) return;
    if (Doldu()) { kesik = true; return; }
    var ch = Cocuklar(a, 60000);
    foreach (object c in ch) {
      if (Doldu()) { kesik = true; return; }
      IAccessible ca = c as IAccessible;
      object id = ca != null ? (object)0 : c;
      IAccessible kaynak = ca ?? a;
      string ad = Ad(kaynak, id);
      int rol = Rol(kaynak, id);
      if ((rol == 28 || rol == 34) && SATIR.IsMatch(ad.Trim())) {
        if (t == null) { t = new Tablo(); tablolar.Add(t); }
        if (t.satir.Count >= 25000) continue;
        t.satir.Add(Deger(kaynak, id)); toplamSatir++;
        if (t.sutun.Count == 0 && ca != null) {
          foreach (object h in Cocuklar(ca, 500)) {
            IAccessible ha = h as IAccessible; object hid = ha != null ? (object)0 : h; IAccessible hk = ha ?? ca;
            var m = HUCRE1.Match(Ad(hk, hid).Trim());
            t.sutun.Add(m.Success ? m.Groups[1].Value.Trim() : "");
          }
        }
        continue;
      }
      if (ca != null) Gez(ca, d + 1, rol == 24 || rol == 33 ? null : t);
    }
  }
  static List<IAccessible> f5 = new List<IAccessible>();
  static void F5Bul(IAccessible a, int d) {
    if (a == null || d > 8) return;
    foreach (object c in Cocuklar(a, 400)) {
      IAccessible ca = c as IAccessible; if (ca == null) continue;
      int rol = Rol(ca, 0);
      if (rol == 28 || rol == 34 || rol == 29) continue; // tablo satırlarına inme
      string ad = Ad(ca, 0);
      if (rol == 43 && (ad.Contains("[F5]") || ad.Trim() == "Ara")) f5.Add(ca); // listeyi yenile / Cari Liste'de ara (yalnızca listeyi tazeler)
      F5Bul(ca, d + 1);
    }
  }

  public static string Oku(bool yenile) {
    IntPtr ana = IntPtr.Zero; string baslik = "";
    EnumWindows((h, l) => { if (!IsWindowVisible(h)) return true; var s = new StringBuilder(512); GetWindowText(h, s, 512); string t = s.ToString(); if (t.Contains("Logo Asistan")) { ana = h; baslik = t; return false; } return true; }, IntPtr.Zero);
    if (ana == IntPtr.Zero) return "{\"hata\":\"Logo Asistan penceresi bulunamadı\"}";
    var hedefler = new List<IntPtr>();
    EnumChildWindows(ana, (h, l) => { RECT r; GetWindowRect(h, out r); if (r.R - r.L >= 300 && r.B - r.T >= 150) hedefler.Add(h); return true; }, IntPtr.Zero);
    Guid g = new Guid("618736E0-3C3D-11CF-810C-00AA00389B71");
    var erisim = new List<IAccessible>();
    foreach (var h in hedefler) { object o; try { if (AccessibleObjectFromWindow(h, 0xFFFFFFFC, ref g, out o) == 0 && o is IAccessible) erisim.Add((IAccessible)o); } catch { } }
    int basilan = 0;
    if (yenile) {
      foreach (var a in erisim) F5Bul(a, 0);
      var gorulen = new HashSet<IntPtr>(); // aynı düğme birden çok pencereden bulunabilir: bir kez bas
      // tıklamayı düğmenin kendi penceresine mesaj olarak bırak: beklemeden döner, fareyi oynatmaz
      foreach (var b in f5) {
        IntPtr bh = IntPtr.Zero; try { WindowFromAccessibleObject(b, out bh); } catch { }
        if (bh == IntPtr.Zero || bh == ana || !gorulen.Add(bh)) continue;
        RECT r; GetClientRect(bh, out r); int w = r.R - r.L, y = r.B - r.T;
        if (w <= 0 || y <= 0 || w > 300 || y > 80) continue; // yalnızca düğme boyutunda pencere (yanlış yere tıklamasın)
        IntPtr konum = (IntPtr)(((y / 2) << 16) | (w / 2));
        PostMessage(bh, 0x0201, (IntPtr)1, konum); PostMessage(bh, 0x0202, IntPtr.Zero, konum);
        basilan++;
      }
      if (basilan > 0) System.Threading.Thread.Sleep(7000);
      erisim.Clear();
      foreach (var h in hedefler) { object o; try { if (AccessibleObjectFromWindow(h, 0xFFFFFFFC, ref g, out o) == 0 && o is IAccessible) erisim.Add((IAccessible)o); } catch { } }
    }
    object ok; IAccessible anaA = null;
    try { if (AccessibleObjectFromWindow(ana, 0xFFFFFFFC, ref g, out ok) == 0) anaA = ok as IAccessible; } catch { }
    if (anaA != null) Gez(anaA, 0, null);
    if (tablolar.Count == 0) foreach (var a in erisim) { if (Doldu()) { kesik = true; break; } Gez(a, 0, null); }
    // aynı tablo iç içe pencerelerden birden çok kez okunabilir: sütunları ve ilk satırı aynı olanları tekle
    var sb = new StringBuilder(); var tek = new HashSet<string>(); bool ilk = true;
    foreach (var t in tablolar) {
      if (t.satir.Count == 0) continue;
      string anahtar = string.Join("|", t.sutun) + "#" + t.satir.Count + "#" + t.satir[0];
      if (!tek.Add(anahtar)) continue;
      if (!ilk) sb.Append(","); ilk = false;
      sb.Append("{\"sutun\":[");
      for (int i = 0; i < t.sutun.Count; i++) { if (i > 0) sb.Append(","); sb.Append("\"" + J(t.sutun[i]) + "\""); }
      sb.Append("],\"satir\":[");
      for (int i = 0; i < t.satir.Count; i++) { if (i > 0) sb.Append(","); sb.Append("\"" + J(t.satir[i]) + "\""); }
      sb.Append("]}");
    }
    return "{\"pencere\":\"" + J(baslik) + "\",\"yenilenen\":" + basilan + ",\"kesik\":" + (kesik ? "true" : "false") + ",\"tablolar\":[" + sb.ToString() + "]}";
  }
}
'@
Add-Type -TypeDefinition $kod -ReferencedAssemblies 'Accessibility'
$sw = [Diagnostics.Stopwatch]::StartNew()
$s = [LogoOku2]::Oku($yenile)
if ($s.StartsWith('{"pencere"')) { $s = '{"sure":' + $sw.ElapsedMilliseconds + ',' + $s.Substring(1) }
$s
