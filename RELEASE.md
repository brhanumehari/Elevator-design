# Release: signed APK/AAB

## 1. Create a keystore (once, keep it backed up — losing it blocks updates)
```bash
keytool -genkeypair -v -keystore release.keystore -alias elevator-architect \
  -keyalg RSA -keysize 2048 -validity 10000
```

## 2. Wire signing in `android/app/build.gradle` (after `npx cap add android`)
```gradle
android {
  signingConfigs {
    release {
      storeFile file(project.property('RELEASE_STORE_FILE'))
      storePassword project.property('RELEASE_STORE_PASSWORD')
      keyAlias project.property('RELEASE_KEY_ALIAS')
      keyPassword project.property('RELEASE_KEY_PASSWORD')
    }
  }
  buildTypes { release { signingConfig signingConfigs.release; minifyEnabled true } }
}
```
Local `android/gradle.properties` (never commit secrets):
```properties
RELEASE_STORE_FILE=../release.keystore
RELEASE_STORE_PASSWORD=…
RELEASE_KEY_ALIAS=elevator-architect
RELEASE_KEY_PASSWORD=…
```

## 3. Build
```bash
npm ci && npm test && npm run build
npx cap sync android
cd android
./gradlew assembleRelease   # signed APK
./gradlew bundleRelease     # signed AAB for Play Store
```

## 4. CI (GitHub Actions)
- `.github/workflows/ci.yml` — test + web build on every push/PR.
- `.github/workflows/android.yml` — manual dispatch: debug APK always; signed
  release when repo secrets `ANDROID_KEYSTORE_BASE64` (`base64 -w0 release.keystore`),
  `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` are set.

## 5. Version bump checklist
- `package.json` version, `android/app/build.gradle` versionCode/versionName,
  service-worker `CACHE` name in `public/sw.js`, standards-data `version` fields.
