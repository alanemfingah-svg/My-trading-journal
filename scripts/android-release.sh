#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [[ -z "${ANDROID_HOME:-}" ]]; then
  echo "ANDROID_HOME is not set, so the signed APK was not built." >&2
  exit 1
fi

export JAVA_HOME="${JAVA_HOME:-$(dirname "$(dirname "$(readlink -f "$(command -v java)")")")}"

npx expo prebuild --platform android --no-install

KEYSTORE="${TMJ_KEYSTORE:-}"
if [[ -z "$KEYSTORE" ]]; then
  echo "TMJ_KEYSTORE is not set. Refusing to sign with a key stored in the repository." >&2
  exit 1
fi
if [[ ! -f "$KEYSTORE" ]]; then
  echo "The keystore file is missing. The APK was not signed." >&2
  exit 1
fi
if [[ -z "${STORE_PASS:-}" && -n "${STORE_PASS_FILE:-}" ]]; then
  STORE_PASS="$(tr -d '\n' < "$STORE_PASS_FILE")"
  export STORE_PASS
fi
if [[ -z "${STORE_PASS:-}" ]]; then
  echo "STORE_PASS is not set. The APK was not signed." >&2
  exit 1
fi

GRADLE="$ROOT/android/app/build.gradle"
python3 - "$GRADLE" <<'PY'
import pathlib, re, sys
path = pathlib.Path(sys.argv[1])
text = path.read_text()
release = """        release {
            storeFile file(System.getenv("TMJ_KEYSTORE"))
            storePassword System.getenv("STORE_PASS")
            keyAlias "tmj"
            keyPassword System.getenv("STORE_PASS")
        }
"""
if 'keyAlias "tmj"' not in text:
    text = text.replace("signingConfigs {", "signingConfigs {\n" + release, 1)
text = re.sub(
    r"(buildTypes \{.*?release \{.*?signingConfig )signingConfigs\.debug",
    r"\1signingConfigs.release",
    text,
    count=1,
    flags=re.S,
)
path.write_text(text)
if 'signingConfigs.release' not in text:
    raise SystemExit("The release build was not pointed at the external keystore.")
PY

cd "$ROOT/android"
chmod +x ./gradlew
./gradlew assembleRelease --no-daemon

APK="$ROOT/android/app/build/outputs/apk/release/app-release.apk"
if [[ ! -f "$APK" ]]; then
  echo "Gradle finished without an APK." >&2
  exit 1
fi
echo "APK=$APK"
sha256sum "$APK"
