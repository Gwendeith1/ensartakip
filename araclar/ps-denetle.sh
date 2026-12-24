#!/bin/bash
# logo-*.ps1 içindeki C# kodunu Microsoft derleyicisiyle (Roslyn, C# 5, uyarı = hata) derler; yayından ÖNCE çalıştır.
# Windows PowerShell 5.1 Add-Type uyarıyı hata sayar. Gerekenler: apt dotnet-sdk-8.0 mono-mcs libmono-accessibility4.0-cil
cd "$(dirname "$0")/../kaynak/app" || exit 1; CSC=$(ls /usr/lib/dotnet/sdk/*/Roslyn/bincore/csc.dll | tail -1); M=/usr/lib/mono/4.5; T=$(mktemp -d); son=0
for f in logo-fis logo-oku logo-izle on-pencere; do
  python3 -I - "$f.ps1" "$T/$f.cs" <<'P' || { echo "$f: C# bloğu bulunamadı"; son=1; continue; }
import re, sys
s = open(sys.argv[1], encoding='utf8').read(); m = re.search(r"@(['\"])\n(.*?using System;.*?)\n\1@", s, re.S)
if not m: sys.exit(1)
open(sys.argv[2], 'w', encoding='utf8').write(m.group(2))
P
  if dotnet "$CSC" -nologo -noconfig -nostdlib -langversion:5 -warn:4 -warnaserror -target:library -out:"$T/$f.dll" -r:$M/mscorlib.dll -r:$M/System.dll -r:$M/System.Core.dll -r:$M/Accessibility.dll "$T/$f.cs"; then echo "$f: tamam"; else son=1; fi
done
rm -rf "$T"; exit $son
