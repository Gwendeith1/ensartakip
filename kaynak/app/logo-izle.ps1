param([int]$ana = 0)
# 1.37.5: başlık InternalGetWindowText ile okunur (GetWindowText öteki programlara WM_GETTEXT mesajı yollar, Logo'yu her 0,5 sn'de
# meşgul ediyordu); UI Automation artık ayrı, kısa ömürlü bir süreçte (Start-Job) ve yalnızca fatura tipi penceresi açılınca çalışır:
# sürekli bağlı bir UIA istemcisi DevExpress/WinForms programlarını (Logo) yavaşlatabiliyor. Açılıştaki teşhis taraması kaldırıldı.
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
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int InternalGetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr c);
  [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
  public static void Dpi() { try { if (!SetProcessDpiAwarenessContext(new IntPtr(-4))) SetProcessDPIAware(); } catch { try { SetProcessDPIAware(); } catch {} } }
  // Logo ana penceresi (başlığında "Logo Asistan" geçen, Logo sürecine ait): öne mi, simge durumunda mı, nerede (fiziksel piksel)
  public static string Ana(Dictionary<string, int> pidler) {
    IntPtr ana = IntPtr.Zero; IntPtr on = GetForegroundWindow(); uint onPid = 0; GetWindowThreadProcessId(on, out onPid);
    EnumWindows((h, x) => { if (!IsWindowVisible(h)) return true; uint p; GetWindowThreadProcessId(h, out p);
      if (!pidler.ContainsKey(p.ToString())) return true; var sb = new StringBuilder(512); InternalGetWindowText(h, sb, 512);
      if (sb.ToString().IndexOf("Logo Asistan", StringComparison.OrdinalIgnoreCase) >= 0) { ana = h; return false; } return true; }, IntPtr.Zero);
    if (ana == IntPtr.Zero) return "";
    RECT r; GetWindowRect(ana, out r);
    return (pidler.ContainsKey(onPid.ToString()) ? "1" : "0") + "|" + (IsIconic(ana) ? "1" : "0") + "|" + r.L + "|" + r.T + "|" + r.R + "|" + r.B;
  }
  public static List<string> Hepsi() {
    var l = new List<string>();
    EnumWindows((h, x) => { if (!IsWindowVisible(h)) return true; uint p; GetWindowThreadProcessId(h, out p);
      var sb = new StringBuilder(1024); InternalGetWindowText(h, sb, 1024); var t = sb.ToString(); if (t.Length > 0) l.Add(p.ToString() + "|" + t); return true; }, IntPtr.Zero);
    return l;
  }
}
"@
} catch { [Console]::Out.WriteLine((ConvertTo-Json -Compress -InputObject @{ hata = 'Add-Type: ' + $_.Exception.Message })); exit 1 }
$SEKME_KOD = @'
$uia = $true
try { Add-Type -AssemblyName UIAutomationClient; Add-Type -AssemblyName UIAutomationTypes } catch { $uia = $false }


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

Sekmeler
'@

function Yaz($o) { [Console]::Out.WriteLine((ConvertTo-Json -Compress -Depth 4 -InputObject $o)); [Console]::Out.Flush() }

# Sekme okuma ayrı süreçte (Start-Job): iş bitince UIA bağlantısı da kapanır, Logo'ya kalıcı istemci bağlı kalmaz.
# Beklemez: başlık izleme sürerken iş arka planda biter, sonraki turlarda sonucu alınır (en fazla 20 sn).
$isS = $null; $isZ = $null
function SekmeBak {
  if ($script:isS -eq $null) { return }
  $bitti = $script:isS.State -ne 'Running' -and $script:isS.State -ne 'NotStarted'
  $gecti = ([DateTime]::Now - $script:isZ).TotalSeconds -gt 20
  if (-not $bitti -and -not $gecti) { return }
  $o = @{ neden = 'diyalog'; toplam = [int]([DateTime]::Now - $script:isZ).TotalMilliseconds }
  try {
    if ($bitti) { $r = Receive-Job $script:isS -ErrorAction SilentlyContinue | Select-Object -Last 1; if ($r -ne $null) { foreach ($k in $r.Keys) { $o[$k] = $r[$k] } } else { $o['sekmeHata'] = 'sonuc yok' } }
    else { Stop-Job $script:isS; $o['sekmeHata'] = 'zaman asimi' }
    Remove-Job $script:isS -Force
  } catch { $o['sekmeHata'] = 'Job: ' + $_.Exception.Message }
  $script:isS = $null; Yaz $o
}

try { [EnsarPencere3]::Dpi() } catch {}
$son = ''; $nabiz = [DateTime]::MinValue; $diyOnce = $false
while ($true) {
  if ($ana -gt 0 -and -not (Get-Process -Id $ana -ErrorAction SilentlyContinue)) { exit }
  $pid2 = @{}
  foreach ($p in (Get-Process -Name '*logo*' -ErrorAction SilentlyContinue)) { $pid2[[string]$p.Id] = 1 }
  $hepsi = @()
  try { $hepsi = @([EnsarPencere3]::Hepsi()) } catch { Yaz @{ hata = 'Enum: ' + $_.Exception.Message }; Start-Sleep -Seconds 5; continue }
  $w = New-Object System.Collections.ArrayList
  foreach ($x in $hepsi) { $i = $x.IndexOf('|'); $pp = $x.Substring(0, $i); $t = $x.Substring($i + 1)
    if ($pid2.ContainsKey($pp) -or $t -match 'Logo Asistan|S[İI]PAR[İI][SŞ] *-|Fatura Tipi|rsaliye|Fatura Kay') { [void]$w.Add($t) } }
  $diy = $false; foreach ($t in $w) { if ($t -match 'Fatura Tipi') { $diy = $true } }
  # fatura tipi penceresi yeni açıldı: hangi fiş olduğunu sekmeden oku
  if ($diy -and -not $diyOnce -and $isS -eq $null) { try { $isS = Start-Job -ScriptBlock ([scriptblock]::Create($SEKME_KOD)); $isZ = [DateTime]::Now } catch { Yaz @{ neden = 'diyalog'; sekmeHata = 'Job: ' + $_.Exception.Message } } }
  $diyOnce = $diy
  # Logo yanı paneli için: Logo öne mi, pencerenin yeri (yalnız okur: GetForegroundWindow/GetWindowRect mesaj yollamaz)
  $on = ''; try { $d2 = New-Object 'System.Collections.Generic.Dictionary[string,int]'; foreach ($k in $pid2.Keys) { $d2[$k] = 1 }; $on = [EnsarPencere3]::Ana($d2) } catch {}
  $j = ConvertTo-Json -Compress -InputObject @{ w = @($w); on = $on }
  $simdi = [DateTime]::Now
  if ($j -ne $son -or ($simdi - $nabiz).TotalSeconds -gt 60) { Yaz @{ w = @($w); p = $pid2.Count; n = $hepsi.Count; on = $on }; $son = $j; $nabiz = $simdi }
  SekmeBak
  Start-Sleep -Milliseconds 500
}
