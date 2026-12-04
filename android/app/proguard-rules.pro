# =======================================================================
# ProGuard / R8 Rules for Nee Tower Fight (Capacitor + AdMob + Firebase)
# =======================================================================

# 1. Termux fix: Prevent failure on internal Android ProtoLog / ART classes
-dontwarn com.android.internal.**
-dontwarn com.android.internal.protolog.**
-keep class com.android.internal.protolog.** { *; }
-dontwarn android.hardware.**
-dontwarn androidx.**

# 2. Capacitor & WebKit interfaces
-keepattributes *Annotation*
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class com.getcapacitor.** { *; }

# 3. Google Play Services & AdMob
-keep public class com.google.android.gms.ads.** {
   public *;
}
-dontwarn com.google.android.gms.ads.**
-keep class com.google.ads.mediation.** {
   public *;
}

# 4. Firebase Services
-dontwarn com.google.firebase.**
-keep class com.google.firebase.** { *; }
