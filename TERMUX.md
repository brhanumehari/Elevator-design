# Termux + Capacitor — every command

## A. Run/develop on the phone in Termux (no root)
```bash
pkg update && pkg upgrade -y
pkg install -y nodejs git unzip
termux-setup-storage            # optional: access ~/storage
cd ~
unzip elevator-architect.zip    # or: git clone <your-repo>
cd elevator-architect
npm install                     # first run needs internet; app itself is offline
npm test
npm run dev -- --host 0.0.0.0 --port 5173
# open http://localhost:5173 in the phone browser
```
Production/offline build on-device:
```bash
npm run build                   # outputs dist/
npx vite preview --host 0.0.0.0 --port 4173
```

## B. Android APK (Capacitor) — needs a PC or CI with JDK 17 + Android SDK
Termux cannot practically run Gradle/Android SDK, so do this step on a computer:
```bash
npm install
npm run build
npx cap add android             # first time only
npx cap sync android
cd android
./gradlew assembleDebug         # APK: android/app/build/outputs/apk/debug/app-debug.apk
# release (signed): configure signing in android/app/build.gradle, then
./gradlew bundleRelease         # AAB for Play Store
```
Or open in Android Studio: `npx cap open android`, then Run ▶ / Build > Generate Signed Bundle.
Install the debug APK on the phone with `adb install app-debug.apk` or by copying it over.

## C. No-PC alternative
Host `dist/` anywhere static (or open via a local server app) and "Add to Home screen".
All calculation/drawing/export runs on-device; projects persist in IndexedDB.
