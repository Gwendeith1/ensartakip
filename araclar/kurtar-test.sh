#!/bin/bash
# kurtar.js denemesi: programı bilerek bozar, kendini onarıyor mu bakar. Kullanım: kurtar-test.sh <electron kurulu çalışma kopyası>
M=${1:-/home/claude/masaustu}; T=/tmp/kt; pkill -x Xvfb; Xvfb :97 -screen 0 1600x1000x24 >/dev/null 2>&1 & sleep 1; export DISPLAY=:97 TZ=Europe/Istanbul ENSAR_TEST=1 ENSAR_TEST_DOSYA=/tmp/kt/bos.js; mkdir -p $T; echo 'module.exports = () => {};' > $T/bos.js
V=$(node -p "require('$M/package.json').version"); mkdir -p $T/yayin; echo "sahte kurulum" > $T/yayin/k.exe; SHA=$(sha256sum $T/yayin/k.exe | cut -d' ' -f1)
(cd $T/yayin && python3 -m http.server 8765 >/dev/null 2>&1 &) ; sleep 1
yayin(){ python3 - "$1" "$2" "$SHA" > $T/yayin/g.tmp <<'P'
import json,sys
a,b,h=sys.argv[1:]; k=lambda v:{"url":"http://127.0.0.1:8765/k.exe","sha256":h,"programSurum":v}
d={"surum":a,"programSurum":a,"kurulum":k(a)}
if b: d["onceki"]=k(b)
print(json.dumps(d))
P
mv $T/yayin/g.tmp $T/yayin/guncelleme.json; }
kos(){ # ad, saniye
  export XDG_CONFIG_HOME=$T/ev; K="$T/ev/Ensar Is Takip"; mkdir -p "$K"; [ -n "$HAZIRLA" ] && eval "$HAZIRLA"
  (cd $T/app && ENSAR_KURTAR_KLASOR="$K" ENSAR_GUNCELLEME_URL=http://127.0.0.1:8765/guncelleme.json timeout $2 ./node_modules/electron/dist/electron . --no-sandbox --disable-gpu > $T/$1.log 2>&1); sleep ${3:-1}; echo "== $1"; sed 's/.* · [0-9.]* · /  /' "$K/kurtar.log" 2>/dev/null ; cat "$K/acilis.json"; echo; [ -d "$K/arayuz" ] && echo "paket hâlâ duruyor"; pkill -x electron; sleep 1; rm -rf $T/ev $T/app /tmp/ensar-test; HAZIRLA=""; }
yeni(){ rm -rf $T/app $T/ev; mkdir -p $T/app; cp -r $M/app $M/uzanti $M/build $M/*.js $M/package.json $T/app/; ln -s $M/node_modules $T/app/node_modules; }
yayin $V; yeni; kos saglam 9
yayin 99.0.0; yeni; echo 'bozuk ( kod' > $T/app/main.js; kos main-bozuk-yeni-var 15
yayin $V 0.0.1; yeni; echo 'throw new Error("x")' > $T/app/main.js; kos main-bozuk-onceki 15
yayin $V; yeni; echo 'throw new Error("x")' > $T/app/main.js; (sleep 7; yayin 99.1.0) & kos main-bozuk-sonradan-yayin 25
yayin $V; yeni; HAZIRLA='mkdir -p "$K/arayuz"; echo "<html><meta name=\"ensar-surum\" content=\"98.0.0\"><script>throw 1</script>ensar_isler_v2" > "$K/arayuz/index.html"'; kos paket-bozuk 12 12
yayin 99.2.0; yeni; sed -i 's/window.ensar.arayuzHazir()/yokBoyle()/' $T/app/app/index.html; kos yerlesik-arayuz-bozuk 12 30
pkill -x Xvfb; pkill -f "http.server 8765"
