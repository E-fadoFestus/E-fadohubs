# Google Play Console Launch Guide — EFADO CBT - JAMB, Post-UTME

> Only **EFADO CBT - JAMB, Post-UTME** is submitted to Google Play Store now (`com.efado.jambcbt`).  
> **EFADO Super App** lives on the web at `https://e-fado.com` as an installable PWA (with per-hub Home Screen installers for EFADO CBT - JAMB, Post-UTME, Nexus Hub, Job CBT, and Game Arena).

---

## 1. App Store Listing Metadata (Copy & Paste)

- **App Name**: `EFADO CBT - JAMB, Post-UTME`
- **Package Name**: `com.efado.jambcbt` *(Locked — do not alter)*
- **Version (New App)**: `versionCode 1`, `versionName "1.0.0"` *(Default in `android/app/build.gradle`)*
- **Version (Updating Existing `EFADO JAMB CBT` in Play Console)**: `versionCode 5`, `versionName "1.0.4"` *(Pass `-PefadoVersionCode=5 -PefadoVersionName=1.0.4` to Gradle)*
- **Minimum Android Version**: Android 8.0 (`minSdkVersion = 26`)
- **App Category**: `Education`
- **Content Rating**: `Everyone` / `3+`
- **Website**: `https://e-fado.com`
- **Privacy Policy URL**: `https://e-fado.com`
- **Support Email**: `efadojambtech@gmail.com`

### Short Description (80 chars max — exact locked copy, 72 chars)
```text
JAMB, Post-UTME, Job CBT & Interview Practice - 4800+ Questions, Offline
```

### Full Description (Copy & Paste)
```text
Prepare with confidence using EFADO CBT - JAMB, Post-UTME — your complete Offline CBT App for JAMB Practice, Post-UTME Practice, Job CBT, and Job Interview preparation.

KEY FEATURES:
• 4800+ Practice Questions: Access over 4800 verified JAMB UTME questions, yearly repeated questions, answers, and detailed explanations, alongside Post-UTME University & Polytechnic past questions and Job Interview & Aptitude CBT sets.
• Real CBT Timer & Exam Simulation: Experience an authentic computer-based test timer, question navigator, submit screen, and instant score grading before exam day.
• Works Offline After First Setup: Sync your question bank once and keep practicing JAMB, Post-UTME, and Job CBT anywhere without mobile data.
• Simple PIN Activation (500 Naira) with Live Paystack Payment: Unlock full access smoothly via Paystack or verified tutorial centre scratch PINs directly inside the app.
• Connect With Learners in Nexus Hub: Tap "Open Nexus Hub" anytime to discuss difficult questions, attend live classes, and join study rooms.
• Open Full EFADO Super App: One EFADO account connects you to the full EFADO Super App (https://e-fado.com) for Market, Live Classes, Services, and Community.

WHO THIS CBT APP IS FOR:
• JAMB UTME candidates aiming for top scores in one sitting
• Post-UTME University & Polytechnic applicants practicing institution-specific screening tests
• Job seekers preparing for Banking, Oil & Gas, Civil Service, Tech, and Dragnet Job CBT & Job Interview tests

Download EFADO CBT - JAMB, Post-UTME today — practice, time yourself, and excel.
```

---

## 2. Graphic Assets Ready in Repository

- **App Icon (512×512 PNG)**: `public/play-store/icon-512x512.png` (displays `EFADO CBT`)
- **Feature Graphic (1024×500 PNG)**: `public/play-store/feature-graphic-1024x500.png`
- **Android Mipmaps Synced**: `android/app/src/main/res/mipmap-{mdpi,hdpi,xhdpi,xxhdpi,xxxhdpi}/ic_launcher*.png`

### Recommended 8 Phone Screenshots (9:16 portrait from a phone / emulator)
1. **Welcome Page** — Logo, `EFADO CBT - JAMB, Post-UTME`, 3 bullets, `Continue`, `Buy PIN - 500 Naira`, `Login`, Trust & Footer
2. **JAMB CBT Home** — 3 clear exam mode buttons + 6 exam hub cards + offline-synced status bar
3. **Exam Screen with Timer** — Real CBT exam screen showing countdown timer & options
4. **Results Screen** — Graded score breakdown & answer explanations
5. **Post-UTME Home** — University & Polytechnic Post-UTME practice portal
6. **Job CBT Home** — Banking, Oil & Gas, Civil Service & Core Aptitude CBT hub
7. **Nexus Hub Link / Ecosystem Menu** — `Open Full "EFADO Super App"` & `Open Nexus Hub` bridge
8. **Buy PIN Screen** — Sector selector + Paystack PIN checkout flow

---

## 3. Google Play Data Safety Form Answers

- **Does your app collect or share any required user data types?**: **Yes**
- **Is all collected user data encrypted in transit?**: **Yes** (HTTPS / TLS via Firebase & Paystack)
- **Data Types Collected**:
  - **Personal Info -> Name**: Collected for account profile & PIN activation receipt. Optional/Account management.
  - **Personal Info -> Phone number**: Collected for PIN activation & Paystack payment receipt/verification.
  - **Financial Info -> Purchase history / Payment Reference**: Handled via **Paystack** payment gateway only (`Payment Reference`).
- **Data NOT Collected (Select "No" / leave unchecked)**:
  - **Location** (Approximate or Precise): **NOT collected**
  - **Contacts**: **NOT collected**
  - **Files and docs**: **NOT collected**
  - **Photos and videos**: **NOT collected**
  - **App does NOT sell user data or share with third-party advertisers.**

---

## 4. Generating the Signed Release `.aab` Bundle Locally

> Note: This cloud workspace does not bundle a JDK or Android SDK (`java` / `sdkmanager` unavailable), so Capacitor assets and Gradle configs are already synced in `/android` (`com.efado.jambcbt`, `minSdkVersion 26`, release `signingConfigs` pre-configured). Run these final steps on your computer or Android Studio:

### Option A — Android Studio (Simplest)
1. Run `npm run cap:android` (already run in this project) and open the `android/` folder in **Android Studio**.
2. Go to **Build → Generate Signed Bundle / APK → Android App Bundle (.aab) → Next**.
3. Create (first upload only) or choose your upload keystore (`.jks`), back up the `.jks` file and passwords safely!
4. Select **release** build variant and build `android/app/build/outputs/bundle/release/app-release.aab`.

### Option B — Terminal / Command Line
1. Create your upload keystore once (if you do not already have one):
   ```bash
   keytool -genkey -v -keystore android/efado-upload-key.jks -alias efado-cbt -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Create `android/keystore.properties` (never commit `.jks` or `keystore.properties` to git):
   ```properties
   storeFile=efado-upload-key.jks
   storePassword=YOUR_STORE_PASSWORD
   keyAlias=efado-cbt
   keyPassword=YOUR_KEY_PASSWORD
   ```
3. Build the release bundle:
   ```bash
   npm run cap:android
   cd android && ./gradlew bundleRelease
   ```
4. Upload `android/app/build/outputs/bundle/release/app-release.aab` to **Google Play Console → Closed Testing (12 testers for 14 days)** or **Production** (for organization accounts).
