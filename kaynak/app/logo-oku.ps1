$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
# Logo Asistan penceresindeki tabloları (DevExpress) ekran okuyucu kanalıyla (MSAA / IAccessible) okur. Yalnızca okur.
$kod = @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
using Accessibility;

public static class LogoOku {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc f, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr p, EnumProc f, IntPtr l);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out RECT r);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
  [DllImport("oleacc.dll")] static extern int AccessibleObjectFromWindow(IntPtr h, uint id, ref Guid g, [MarshalAs(UnmanagedType.IUnknown)] out object o);
  [DllImport("oleacc.dll")] static extern int AccessibleChildren(IAccessible p, int start, int n, [Out] object[] arr, out int got);

  static string Yazi(IntPtr h, bool sinif) { var s = new StringBuilder(512); if (sinif) GetClassName(h, s, 512); else GetWindowText(h, s, 512); return s.ToString(); }
  static string J(string s) {
    if (s == null) return "";
    var b = new StringBuilder();
    foreach (char c in s) { if (c == '"' || c == '\\') { b.Append('\\'); b.Append(c); } else if (c < 32) b.Append(' '); else b.Append(c); }
    return b.ToString();
  }
  static List<string> cikti = new List<string>();
  static int sinir = 6000;
  static void Ekle(int pencere, int d, int rol, string ad, string deger) {
    if (cikti.Count >= sinir) return;
    cikti.Add("{\"p\":" + pencere + ",\"d\":" + d + ",\"t\":\"r" + rol + "\",\"n\":\"" + J(ad) + "\",\"v\":\"" + J(deger) + "\"}");
  }
  static void Gez(IAccessible a, int pencere, int d) {
    if (a == null || d > 7 || cikti.Count >= sinir) return;
    int n = 0; try { n = a.accChildCount; } catch { return; }
    if (n <= 0) return;
    if (n > 3000) n = 3000;
    var arr = new object[n]; int got = 0;
    try { AccessibleChildren(a, 0, n, arr, out got); } catch { return; }
    for (int i = 0; i < got; i++) {
      object c = arr[i];
      IAccessible ca = c as IAccessible;
      if (ca != null) {
        string ad = "", deger = ""; int rol = 0;
        try { ad = ca.get_accName(0); } catch { }
        try { deger = ca.get_accValue(0); } catch { }
        try { rol = Convert.ToInt32(ca.get_accRole(0)); } catch { }
        Ekle(pencere, d, rol, ad, deger);
        Gez(ca, pencere, d + 1);
      } else if (c is int) {
        string ad = "", deger = ""; int rol = 0;
        try { ad = a.get_accName(c); } catch { }
        try { deger = a.get_accValue(c); } catch { }
        try { rol = Convert.ToInt32(a.get_accRole(c)); } catch { }
        Ekle(pencere, d, rol, ad, deger);
      }
    }
  }

  public static string Oku() {
    IntPtr ana = IntPtr.Zero; string baslik = "";
    EnumWindows((h, l) => { if (!IsWindowVisible(h)) return true; string t = Yazi(h, false); if (t.Contains("Logo Asistan")) { ana = h; baslik = t; return false; } return true; }, IntPtr.Zero);
    if (ana == IntPtr.Zero) return "{\"hata\":\"Logo Asistan penceresi bulunamadı\"}";
    var pencereler = new List<string>();
    var hedefler = new List<IntPtr>();
    EnumChildWindows(ana, (h, l) => {
      if (!IsWindowVisible(h)) return true;
      RECT r; GetWindowRect(h, out r);
      int w = r.R - r.L, y = r.B - r.T;
      string s = Yazi(h, true);
      pencereler.Add("{\"s\":\"" + J(s) + "\",\"w\":" + w + ",\"h\":" + y + "}");
      if (w >= 300 && y >= 150) hedefler.Add(h);
      return true;
    }, IntPtr.Zero);
    Guid g = new Guid("618736E0-3C3D-11CF-810C-00AA00389B71");
    int pi = 0;
    foreach (var h in hedefler) {
      object o; IAccessible a = null;
      try { if (AccessibleObjectFromWindow(h, 0xFFFFFFFC, ref g, out o) == 0) a = o as IAccessible; } catch { }
      if (a != null) {
        string ad = "", deger = ""; int rol = 0;
        try { ad = a.get_accName(0); } catch { }
        try { deger = a.get_accValue(0); } catch { }
        try { rol = Convert.ToInt32(a.get_accRole(0)); } catch { }
        Ekle(pi, 0, rol, ad, deger);
        Gez(a, pi, 1);
      }
      pi++;
      if (cikti.Count >= sinir) break;
    }
    return "{\"pencere\":\"" + J(baslik) + "\",\"pencereler\":[" + string.Join(",", pencereler) + "],\"dugum\":[" + string.Join(",", cikti) + "]}";
  }
}
'@
Add-Type -TypeDefinition $kod -ReferencedAssemblies 'Accessibility'
$sw = [Diagnostics.Stopwatch]::StartNew()
$s = [LogoOku]::Oku()
if ($s.StartsWith('{"pencere"')) { $s = '{"sure":' + $sw.ElapsedMilliseconds + ',' + $s.Substring(1) }
$s
