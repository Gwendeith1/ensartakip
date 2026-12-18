param([int]$x = 0)
# Ensar Asistan - Logo yanı paneli: Logo'da SEÇİLİ fiş sekmesinin adını (SIPARIS-<cari> -<ünvan> / FATURA-<cari>-<ünvan>) bir kez okur ve çıkar.
# Kısa ömürlü süreç: UI Automation bağlantısı iş bitince kapanır (kalıcı UIA istemcisi Logo'yu yavaşlatabilir). Yalnızca OKUR.
$ErrorActionPreference = 'Continue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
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
  $secili = ''; $aktif = ''; foreach ($t in $l) { if ($t.secili -and $t.ad -match 'S[İI]PAR[İI][SŞ]') { $secili = $t.ad }; if ($t.secili -and $t.ad -match '^\s*(S[İI]PAR[İI][SŞ]|FATURA|[İI]RSAL[İI]YE)\s*-') { $aktif = $t.ad } }
  return @{ sekme = $secili; aktif = $aktif; sekmeler = @($l | ForEach-Object { $_.ad }); dugum = $say; sure = $sw.ElapsedMilliseconds }
}

$o = Sekmeler
[Console]::Out.WriteLine((ConvertTo-Json -Compress -Depth 4 -InputObject $o)); [Console]::Out.Flush()
