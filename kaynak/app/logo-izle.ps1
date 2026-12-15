param([int]$ana = 0)
# Ensar Asistan - Logo izleyici. Yalnızca OKUR: Logo pencerelerinin başlıkları (Win32) ve fatura tipi penceresi açılınca
# Logo'daki seçili sekmenin adı (UI Automation). Logo'ya tıklamaz, yazmaz. Ana program kapanınca kendini kapatır.
$ErrorActionPreference = 'Continue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
try {
Add-Type -TypeDefinition @"
using System; using System.Text; using System.Collections.Generic; using System.Runtime.InteropServices;
public static class EnsarPencere3 {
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
$uia = $true
try { Add-Type -AssemblyName UIAutomationClient; Add-Type -AssemblyName UIAutomationTypes } catch { $uia = $false }

function Yaz($o) { [Console]::Out.WriteLine((ConvertTo-Json -Compress -Depth 4 -InputObject $o)); [Console]::Out.Flush() }

# Logo ana penceresindeki sekmeler (TabItem) ve hangisinin seçili olduğu; yüzeyden derine, en fazla 3000 düğüm / 6 sn
function Sekmeler {
  if (-not $uia) { return @{ sekmeHata = 'UIAutomation yok' } }
  $A = [System.Windows.Automation.AutomationElement]; $sw = [Diagnostics.Stopwatch]::StartNew()
  $w = $null
  try { foreach ($x in $A::RootElement.FindAll([System.Windows.Automation.TreeScope]::Children, [System.Windows.Automation.Condition]::TrueCondition)) { try { if ($x.Current.Name -like '*Logo Asistan*') { $w = $x; break } } catch {} } } catch {}
  if (-not $w) { return @{ sekmeHata = 'ana pencere bulunamadi' } }
  $gez = [System.Windows.Automation.TreeWalker]::ControlViewWalker
  $SIP = [System.Windows.Automation.SelectionItemPattern]::Pattern
  $TAB = [System.Windows.Automation.ControlType]::TabItem
  $kuyruk = New-Object System.Collections.Queue
  $kuyruk.Enqueue((New-Object 'object[]' 2)); $ilk = $kuyruk.Peek(); $ilk[0] = $w; $ilk[1] = 0
  $say = 0; $l = New-Object System.Collections.ArrayList
  while ($kuyruk.Count -gt 0 -and $say -lt 3000 -and $sw.ElapsedMilliseconds -lt 6000) {
    $q = $kuyruk.Dequeue(); $e = $q[0]; $d = $q[1]; $say++
    try {
      $c = $e.Current
      if ($c.ControlType -eq $TAB) {
        $sec = $false; try { $p = $null; if ($e.TryGetCurrentPattern($SIP, [ref]$p)) { $sec = $p.Current.IsSelected } } catch {}
        [void]$l.Add(@{ ad = [string]$c.Name; secili = $sec }); continue
      }
    } catch {}
    if ($d -ge 9) { continue }
    $ch = $null; try { $ch = $gez.GetFirstChild($e) } catch {}
    while ($ch -ne $null) { $y = New-Object 'object[]' 2; $y[0] = $ch; $y[1] = $d + 1; $kuyruk.Enqueue($y); try { $ch = $gez.GetNextSibling($ch) } catch { $ch = $null } }
  }
  $secili = ''; foreach ($t in $l) { if ($t.secili -and $t.ad -match 'S[İI]PAR[İI][SŞ]') { $secili = $t.ad } }
  return @{ sekme = $secili; sekmeler = @($l | ForEach-Object { $_.ad }); dugum = $say; sure = $sw.ElapsedMilliseconds }
}

$son = ''; $nabiz = [DateTime]::MinValue; $diyOnce = $false; $ilkSekme = $true
while ($true) {
  if ($ana -gt 0 -and -not (Get-Process -Id $ana -ErrorAction SilentlyContinue)) { exit }
  $pid2 = @{}
  foreach ($p in (Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.ProcessName -like '*logo*' })) { $pid2[[string]$p.Id] = 1 }
  $hepsi = @()
  try { $hepsi = @([EnsarPencere3]::Hepsi()) } catch { Yaz @{ hata = 'Enum: ' + $_.Exception.Message }; Start-Sleep -Seconds 5; continue }
  $w = New-Object System.Collections.ArrayList
  foreach ($x in $hepsi) { $i = $x.IndexOf('|'); $pp = $x.Substring(0, $i); $t = $x.Substring($i + 1)
    if ($pid2.ContainsKey($pp) -or $t -match 'Logo Asistan|S[İI]PAR[İI][SŞ] *-|Fatura Tipi|rsaliye|Fatura Kay') { [void]$w.Add($t) } }
  $diy = $false; foreach ($t in $w) { if ($t -match 'Fatura Tipi') { $diy = $true } }
  # fatura tipi penceresi yeni açıldı: hangi fiş olduğunu sekmeden oku (ilk açılışta bir kez de teşhis için)
  $logoVar = $false; foreach ($t in $w) { if ($t -like '*Logo Asistan*') { $logoVar = $true } }
  if (($diy -and -not $diyOnce) -or ($ilkSekme -and $logoVar)) { $ilkSekme = $false; $s = Sekmeler; $s['neden'] = $(if ($diy) { 'diyalog' } else { 'baslangic' }); Yaz $s }
  $diyOnce = $diy
  $j = ConvertTo-Json -Compress -InputObject @{ w = @($w) }
  $simdi = [DateTime]::Now
  if ($j -ne $son -or ($simdi - $nabiz).TotalSeconds -gt 60) { Yaz @{ w = @($w); p = $pid2.Count; n = $hepsi.Count }; $son = $j; $nabiz = $simdi }
  Start-Sleep -Milliseconds 500
}
