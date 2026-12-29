#!/usr/bin/env bash
# Arma la APK sin Android Studio ni Gradle.
# Requisitos en Ubuntu: apt-get install aapt apksigner zipalign dalvik-exchange libandroid-23-java default-jdk
set -euo pipefail
cd "$(dirname "$0")"
VERSION=$(node -p "require('../package.json').version")
CODIGO=$(node -p "const [a,b,c]='$VERSION'.split('.').map(Number);a*10000+b*100+c")
JAR=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
OBRA=../dist/android; SALIDA=../dist/vivarium-$VERSION.apk
rm -rf "$OBRA"; mkdir -p "$OBRA"/{clases,assets}
cp ../dist/index.html "$OBRA/assets/"
aapt2 compile --dir app/res -o "$OBRA/res.zip"
aapt2 link -I "$JAR" --manifest app/AndroidManifest.xml -A "$OBRA/assets" --min-sdk-version 24 --target-sdk-version 34 \
  --version-code "$CODIGO" --version-name "$VERSION" -o "$OBRA/base.apk" "$OBRA/res.zip"
javac -nowarn -source 8 -target 8 -bootclasspath "$JAR" -d "$OBRA/clases" $(find app/java -name '*.java') 2>&1 | grep -v -i -E "warning|^Picked up|^Note" || true
dalvik-exchange --dex --min-sdk-version=24 --output="$OBRA/classes.dex" "$OBRA/clases"
(cd "$OBRA" && zip -q -j base.apk classes.dex)
zipalign -f 4 "$OBRA/base.apk" "$OBRA/alineada.apk"
apksigner sign --ks vivarium.keystore --ks-pass pass:vivarium --ks-key-alias vivarium --out "$SALIDA" "$OBRA/alineada.apk"
apksigner verify --min-sdk-version 24 "$SALIDA"
rm -f "$SALIDA.idsig"; ls -lh "$SALIDA"
