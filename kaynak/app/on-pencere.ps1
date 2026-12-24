param([int]$ana = 0)
# Ensar Asistan - "İşimi kaydet" sürerken: öndeki pencerenin ve ekranda gerçekten GÖRÜNEN pencerelerin başlıkları (değişince tek satır JSON).
# Program bununla özel pencereleri (WhatsApp, banka, posta, sipariş...) tanıyıp o anlarda ekran görüntüsü ALMAZ. Yalnız kayıt sürerken çalışır.
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$kod = @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
public static class OnPencere {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc f, IntPtr l);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int InternalGetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern IntPtr GetAncestor(IntPtr h, uint k);
  [DllImport("user32.dll")] static extern IntPtr WindowFromPoint(POINT p);
  [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
  [StructLayout(LayoutKind.Sequential)] public struct POINT { public int X, Y; public POINT(int x, int y) { X = x; Y = y; } }
  public static void Dpi() { try { SetProcessDPIAware(); } catch { } }
  static string Ad(IntPtr h) { var s = new StringBuilder(300); InternalGetWindowText(h, s, 300); return s.ToString().Trim(); }
  static string J(string s) { var b = new StringBuilder("\""); foreach (char c in s) { if (c == '"' || c == '\\') { b.Append('\\'); b.Append(c); } else if (c < 32) b.Append(' '); else b.Append(c); } return b.Append("\"").ToString(); }
  static bool Gorunuyor(IntPtr h) {
    RECT r; if (!GetWindowRect(h, out r)) return false; int w = r.R - r.L, y = r.B - r.T; if (w < 60 || y < 40) return false;
    for (int i = 0; i < 8; i++) for (int k = 0; k < 8; k++) { IntPtr hit = WindowFromPoint(new POINT(r.L + (int)(w * (i + .5) / 8), r.T + (int)(y * (k + .5) / 8))); if (hit == h || GetAncestor(hit, 2) == h) return true; }
    return false;
  }
  public static string Bak() {
    var l = new List<string>();
    EnumWindows((h, x) => { if (IsWindowVisible(h) && !IsIconic(h)) { string a = Ad(h); if (a.Length > 0 && a != "Program Manager" && Gorunuyor(h)) l.Add(J(a)); } return l.Count < 40; }, IntPtr.Zero);
    return "{\"on\":" + J(Ad(GetForegroundWindow())) + ",\"gor\":[" + string.Join(",", l.ToArray()) + "]}";
  }
}
'@
try { Add-Type -TypeDefinition $kod -IgnoreWarnings } catch { [Console]::Out.WriteLine('{"hata":"Add-Type"}'); exit 1 }
[OnPencere]::Dpi()
$son = ''; $z = [DateTime]::MinValue
while ($true) {
  if ($ana -gt 0 -and -not (Get-Process -Id $ana -ErrorAction SilentlyContinue)) { exit }
  $s = ''; try { $s = [OnPencere]::Bak() } catch { }
  if ($s -and ($s -ne $son -or ([DateTime]::Now - $z).TotalSeconds -gt 3)) { $son = $s; $z = [DateTime]::Now; [Console]::Out.WriteLine($s); [Console]::Out.Flush() }
  Start-Sleep -Milliseconds 250
}
