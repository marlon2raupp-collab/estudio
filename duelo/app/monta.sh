#!/bin/bash
# Monta e assina o APK. Uso: CHAVE=/caminho/chave.jks SENHA=/caminho/senha.txt bash monta.sh pasta-de-trabalho
# Precisa de: aapt, dalvik-exchange, zipalign, apksigner, libandroid-23-java (pacotes do Ubuntu)
set -e
A=$(cd "$(dirname "$0")"; pwd); D=$(dirname "$A"); W=$1; J=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf "$W/obra"; mkdir -p "$W"/obra/{c,assets/jogo}; cd "$W/obra"; unset JAVA_TOOL_OPTIONS
F=$(cd "$D"; ls index.html *.js lib/*)
for f in $F; do mkdir -p "assets/jogo/$(dirname $f)"; cp "$D/$f" "assets/jogo/$f"; done; cp "$D/versao.txt" assets/jogo/
javac -nowarn -source 8 -target 8 -bootclasspath $J -d c "$A"/src/br/duelopalito/*.java 2>&1 | grep -v "^warning\|warnings\?$" || true
dalvik-exchange --dex --min-sdk-version=24 --output=classes.dex c
aapt package -f -M "$A/AndroidManifest.xml" -S "$A/res" -A assets -I $J -0 arsc -F cru.apk
aapt add cru.apk classes.dex >/dev/null
zipalign -f -p 4 cru.apk reto.apk
apksigner sign --ks "$CHAVE" --ks-pass "file:$SENHA" --min-sdk-version 24 --out "$D/DueloPalito.apk" reto.apk; rm -f "$D/DueloPalito.apk.idsig"
apksigner verify --verbose --min-sdk-version 24 "$D/DueloPalito.apk" | head -5
