$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
$A = [System.Windows.Automation.AutomationElement]
$kok = $A::RootElement
$w = $null
foreach ($x in $kok.FindAll([System.Windows.Automation.TreeScope]::Children, [System.Windows.Automation.Condition]::TrueCondition)) { try { if ($x.Current.Name -like '*Logo Asistan*') { $w = $x; break } } catch {} }
if (-not $w) { '{"hata":"Logo Asistan penceresi bulunamadı"}'; exit }
$gez = [System.Windows.Automation.TreeWalker]::RawViewWalker
$VP = [System.Windows.Automation.ValuePattern]::Pattern
$out = New-Object System.Collections.ArrayList
$sw = [Diagnostics.Stopwatch]::StartNew()
function Gez($e, $d) {
  if ($out.Count -ge 8000 -or $d -gt 18 -or $sw.ElapsedMilliseconds -gt 60000) { return }
  $t = ''; $n = ''; $k = ''; $v = ''; $y = 0; $x = 0
  try { $c = $e.Current; $t = ($c.ControlType.ProgrammaticName -replace 'ControlType\.', ''); $n = $c.Name; $k = $c.ClassName
    $r = $c.BoundingRectangle; if (-not $r.IsEmpty -and -not [double]::IsInfinity($r.Y)) { $y = [int]$r.Y; $x = [int]$r.X } } catch {}
  try { $p = $null; if ($e.TryGetCurrentPattern($VP, [ref]$p)) { $v = $p.Current.Value } } catch {}
  [void]$out.Add([ordered]@{ d = $d; t = $t; n = $n; v = $v; k = $k; y = $y; x = $x })
  $ch = $null; try { $ch = $gez.GetFirstChild($e) } catch {}
  while ($ch -ne $null) { Gez $ch ($d + 1); try { $ch = $gez.GetNextSibling($ch) } catch { $ch = $null } }
}
Gez $w 0
[ordered]@{ pencere = $w.Current.Name; sure = $sw.ElapsedMilliseconds; dugum = $out } | ConvertTo-Json -Depth 4 -Compress
