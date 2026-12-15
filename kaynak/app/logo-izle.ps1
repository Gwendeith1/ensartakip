param([int]$ana = 0)
$ErrorActionPreference = 'Continue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
try {
Add-Type -TypeDefinition @"
using System; using System.Text; using System.Collections.Generic; using System.Runtime.InteropServices;
public static class EnsarPencere2 {
  public delegate bool Gez(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(Gez f, IntPtr l);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
  public static List<string> Hepsi() {
    var l = new List<string>();
    EnumWindows((h, x) => { if (!IsWindowVisible(h)) return true; uint p; GetWindowThreadProcessId(h, out p);
      var sb = new StringBuilder(1024); GetWindowText(h, sb, 1024); var t = sb.ToString(); if (t.Length > 0) l.Add(p.ToString() + "|" + t); return true; }, IntPtr.Zero);
    return l;
  }
}
"@
} catch { [Console]::Out.WriteLine((ConvertTo-Json -Compress -InputObject @{ hata = 'Add-Type: ' + $_.Exception.Message })); exit 1 }
$son = ''; $nabiz = [DateTime]::MinValue
while ($true) {
  if ($ana -gt 0 -and -not (Get-Process -Id $ana -ErrorAction SilentlyContinue)) { exit }
  $pid2 = @{}
  foreach ($p in (Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.ProcessName -like '*logo*' })) { $pid2[[string]$p.Id] = 1 }
  $hepsi = @()
  try { $hepsi = @([EnsarPencere2]::Hepsi()) } catch { [Console]::Out.WriteLine((ConvertTo-Json -Compress -InputObject @{ hata = 'Enum: ' + $_.Exception.Message })); Start-Sleep -Seconds 5; continue }
  $w = New-Object System.Collections.ArrayList
  foreach ($x in $hepsi) { $i = $x.IndexOf('|'); $pp = $x.Substring(0, $i); $t = $x.Substring($i + 1)
    if ($pid2.ContainsKey($pp) -or $t -match 'Logo Asistan|S[İI]PAR[İI][SŞ] *-|Fatura Tipi|rsaliye') { [void]$w.Add($t) } }
  $j = ConvertTo-Json -Compress -InputObject @{ w = @($w) }
  $simdi = [DateTime]::Now
  if ($j -ne $son -or ($simdi - $nabiz).TotalSeconds -gt 60) {
    $o = ConvertTo-Json -Compress -InputObject @{ w = @($w); p = $pid2.Count; n = $hepsi.Count }
    [Console]::Out.WriteLine($o); [Console]::Out.Flush(); $son = $j; $nabiz = $simdi }
  Start-Sleep -Milliseconds 700
}
