# Nee Tower Fight - Comprehensive Deployment, AdMob, and Revenue Share Guide
**Application Name:** Nee Tower Fight  
**Package Identifier:** `com.osama.towerdefense`  
**AdMob App ID:** `ca-app-pub-6199828614841979~8134799322`  
**AdSense Client ID:** `ca-pub-6199828614841979`  
**Master Support Email:** `hababi660@gmail.com`  
**Minimum Withdrawal:** **$25.00 USD**  
**Revenue Share Rate:** **10%** of gross ad revenue generated per player

---

## 1. Fix for Termux Android Release Compilation & Gradle Wrapper Restoration

### Gradle Wrapper Restoration:
If you encounter `Error: Unable to access jarfile ... gradle-wrapper.jar`, the Gradle wrapper binary JAR was missing from the `gradle/wrapper/` directory.
- Restored `android/gradle/wrapper/gradle-wrapper.jar` (official v8.2.1 binary JAR, 63,375 bytes).
- Restored `gradle/wrapper/gradle-wrapper.jar` in the root repository.
- Created `android/gradlew` and `gradlew` with **automatic self-healing**: if `gradle-wrapper.jar` is missing or corrupted on any device, `gradlew` automatically decodes it from `gradle-wrapper.jar.base64` or downloads it from the official repository before running.
- Restored `android/gradlew.bat` and `gradlew.bat` with Windows decoding fallback.

### ProtoLogNative Error Fix:
In Termux (Android host runtime environment), invoking Google's maven-bundled AAPT2 daemon or running R8 in full mode triggers native JNI binding against Android host's `/system/lib64/libandroid_runtime.so`. On Android 13/14/15, this invokes internal OS classes that abort with:
`Native registration unable to find class 'com/android/internal/protolog/ProtoLogNative'; aborting.`

### The Complete Solution Applied:
1. **`android/gradle.properties`**:
   - `android.aapt2.daemon.disable=true` (Disables the persistent AAPT2 daemon process that causes the ProtoLog native JNI mismatch in Termux).
   - `android.enableR8.fullMode=false` (Prevents R8 from stripping internal runtime hooks).
   - `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8 -XX:MaxMetaspaceSize=512m` (Prevents Termux OOM crashes).
2. **`android/app/build.gradle`**:
   - `minifyEnabled false` and `shrinkResources false` in `buildTypes.release` (Ensures fast, clean release assembly without ProGuard / R8 failure).
   - `signingConfig signingConfigs.debug` (Allows `./gradlew assembleRelease` to compile immediately into release APK without halting for keystore creation).
   - `aaptOptions { cruncherEnabled = false }` (Avoids native cruncher crash).
3. **`android/app/proguard-rules.pro`**:
   - Added `-dontwarn com.android.internal.**` and `-dontwarn com.android.internal.protolog.**` to prevent compiler warnings from halting the build.

### Exact Termux Commands to Build:
```bash
# 1. Inside project root: build web singlefile assets
npm run build

# 2. Sync web build and plugins into Android project
npx cap sync android

# 3. Enter Android directory and compile release APK
cd android
./gradlew clean assembleRelease
```
*Generated Release APK Location:*
`android/app/build/outputs/apk/release/app-release.apk`

---

## 2. Centralized Ad Units (`src/config/admobConfig.ts`)

| Format | Ad Unit ID | Trigger Point | Player Benefit |
| :--- | :--- | :--- | :--- |
| **App Open** | `ca-app-pub-6199828614841979/2812375797` | App launch & resume from background (3-min cooldown) | Credits 10% ad revenue share to Player Wallet |
| **Banner** | `ca-app-pub-6199828614841979/7574902831` | In-game non-blocking bottom tactical console banner | Passive continuous impression revenue share |
| **Interstitial** | `ca-app-pub-6199828614841979/3892301981` | Between levels, match completion, return to menu (60s cooldown) | Credits 10% ad revenue share |
| **Rewarded Video** | `ca-app-pub-6199828614841979/5696338243` | Top HUD free gold button, shop, defeat revival prompt | +250 in-game Gold or +1 Extra Life + 10% revenue share |
| **Rewarded Interstitial** | `ca-app-pub-6199828614841979/7751655947` | Victory milestone prompt (`RewardedInterstitialPrompt`) | +300 Gold milestone bonus + 10% revenue share |
| **Native Advanced** | `ca-app-pub-6199828614841979/3070174908` | Campaign Mission Select & menu slots (`NativeAdCard`) | Continuous native impression share |

---

## 3. Minimum $25.00 Withdrawal System & 10% Share

### A. Strict $25.00 Rule:
- Payout requests below $25.00 are strictly blocked.
- If a player clicks "Withdraw Funds" when balance is below $25.00, the wallet locks submission and displays:
  `"Minimum withdrawal requirement is $25.00. Your available balance is $X.XX ($YY.YY remaining to reach $25.00)."`

### B. Automated 7-Day Confirmation to Player:
- When an eligible player ($25+) submits a payout request with their details and email:
  - The balance is safely locked & deducted from their `availableBalanceUsd`.
  - An automated confirmation is dispatched stating:
    `"Your withdrawal request of $XX.XX has been received and will be processed within 7 business days."`

### C. Automated Admin Notifications to `hababi660@gmail.com`:
- The notification service automatically routes alerts to `hababi660@gmail.com` for:
  1. Every new player withdrawal request ($25+ with payout method and destination account).
  2. Every player support inquiry / contact message submitted.
  3. Player account / security activity events.

---

## 4. Master Admin Control Console & Security

- **Safe Access**: Standard players see the clean player UI by default in release builds.
- **Admin Access Point**:
  - Discreet lock icon in Start Screen, Profile, and Pause Menu.
  - Keyboard shortcut: **`Ctrl+Shift+A`** or **`Shift+A`**.
  - Default Admin PIN: **`6600`** (Customizable anytime in the Admin Panel).
- **Admin Features**:
  1. **Support & Social Channels**:
     - Live editable Support Email Address (`hababi660@gmail.com` default).
     - Live editable Admin Notification Email (`hababi660@gmail.com` default).
     - Live editable Social Links: Facebook, Instagram, YouTube, Official Website, Discord.
     - Updates immediately propagate to the player-facing Contact & Support desk.
  2. **Withdrawals Management**:
     - View all player withdrawal requests ($25+).
     - Click **Approve**, **Mark as Paid** (attach transaction reference), or **Reject** (refunds player balance).
  3. **Support Inbox**:
     - View all player tickets submitted through the in-game contact form.
     - One-click reply via email or mark resolved.
  4. **AdMob & AdSense Keys**:
     - Live editable AdMob App ID, AdSense Client ID, and all 6 Ad Unit IDs.
  5. **Activity & Audit Feed**:
     - Real-time event log with email dispatch receipts.

---

## 5. Player Contact & Support Desk (`ContactSupportModal.tsx`)

- Clean "Contact / Support" button available in the player start screen, pause menu, and tutorial.
- Displays configured support email (`hababi660@gmail.com`) with one-click copy and mailto.
- Displays active social channels (Facebook, Instagram, YouTube, Website).
- Clean submission form: Name/Player ID, Email, Category, Subject, Message.
- Submissions automatically notify `hababi660@gmail.com` and log a ticket reference number for the player.
