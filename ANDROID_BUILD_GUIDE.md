# DLPP Legal Case System - Android App Build Guide

This guide explains how to build the Android mobile app for field officers who need read-only access to case information while on court circuit in remote areas.

## 📱 Mobile App Features

### ✅ Implemented Features
- **Offline Mode**: View cases, documents, and schedules without internet
- **Read-Only Access**: Field officers can view but not modify data
- **Auto-Sync**: Automatically syncs data when connected to internet
- **Network Status**: Shows online/offline status and connection type
- **Data Caching**: Stores last 100 cases, 50 tasks, and 50 upcoming events
- **Secure Storage**: Encrypted local storage for sensitive data
- **Low Bandwidth**: Optimized for cellular connections

### 👥 Supported User Roles
- **Field Officer**: Read-only access (recommended for mobile)
- **Auditor**: Read-only with audit log access
- **Director**: Read-only with reports access
- **All other roles**: Full access (but mobile is optimized for read-only)

## 🔧 Prerequisites

Before building the Android app, you need:

### Required Software
1. **Node.js 18+** or **Bun** (already installed in this project)
2. **Java Development Kit (JDK) 17** or higher
3. **Android Studio** (latest version)
4. **Android SDK** (installed via Android Studio)
5. **Gradle** (comes with Android Studio)

### Environment Setup

#### 1. Install Java JDK 17
```bash
# Ubuntu/Debian
sudo apt install openjdk-17-jdk

# macOS (using Homebrew)
brew install openjdk@17

# Windows
# Download from: https://adoptium.net/
```

Verify installation:
```bash
java -version
# Should show version 17 or higher
```

#### 2. Install Android Studio
Download from: https://developer.android.com/studio

During installation, make sure to install:
- Android SDK
- Android SDK Platform
- Android Virtual Device (for testing)

#### 3. Set Environment Variables

Add these to your `~/.bashrc` or `~/.zshrc`:

```bash
# Android SDK
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
export PATH=$PATH:$ANDROID_HOME/platform-tools

# Java
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64  # Adjust path as needed
```

Reload your shell:
```bash
source ~/.bashrc
```

## 🚀 Building the Android App

### Step 1: Install Dependencies
```bash
cd landcasesystem
bun install
```

### Step 2: Configure Environment Variables

Create `.env.local` file if it doesn't exist:
```bash
cp .env.example .env.local
```

Add your Supabase credentials:
```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### Step 3: Build the Web App for Mobile
```bash
bun run mobile:build
```

This command:
- Builds Next.js as a static export
- Copies files to `out` directory
- Syncs with Android platform

### Step 4: Open in Android Studio
```bash
bun run mobile:open
```

This opens the Android project in Android Studio.

### Step 5: Build APK

**Option A: Using Command Line (Debug APK)**
```bash
cd android
./gradlew assembleDebug
```

The APK will be at:
```
android/app/build/outputs/apk/debug/app-debug.apk
```

**Option B: Using Android Studio**
1. Open the project (from Step 4)
2. Click **Build** > **Build Bundle(s) / APK(s)** > **Build APK(s)**
3. Wait for build to complete
4. Click **locate** in the notification to find the APK

**Option C: Release APK (Signed)**
```bash
cd android
./gradlew assembleRelease
```

For production, you need to sign the APK. See "Signing the APK" section below.

### Step 6: Install on Android Device

**Via USB:**
```bash
# Enable USB debugging on your Android device first
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

**Via File Transfer:**
1. Copy `app-debug.apk` to your Android device
2. Open the file on your device
3. Allow installation from unknown sources if prompted
4. Install the app

## 📦 Building for Production

### Signing the APK

For production release, you need to sign the APK:

#### 1. Generate Keystore
```bash
keytool -genkey -v -keystore dlpp-legal.keystore -alias dlpp-legal -keyalg RSA -keysize 2048 -validity 10000
```

Answer the prompts and **remember the passwords!**

#### 2. Configure Gradle

Edit `android/app/build.gradle`:

```gradle
android {
    ...
    signingConfigs {
        release {
            storeFile file('dlpp-legal.keystore')
            storePassword 'your-keystore-password'
            keyAlias 'dlpp-legal'
            keyPassword 'your-key-password'
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        }
    }
}
```

#### 3. Build Signed APK
```bash
cd android
./gradlew assembleRelease
```

The signed APK will be at:
```
android/app/build/outputs/apk/release/app-release.apk
```

## 🔒 Security Configuration

### Database Access

The mobile app uses **Row-Level Security (RLS)** from Supabase. Make sure:

1. RLS policies are enabled on all tables
2. Field officers have appropriate permissions
3. Read-only users cannot INSERT, UPDATE, or DELETE

### User Setup in Supabase

To create field officer users:

```sql
-- 1. Create user in Supabase Auth dashboard
-- 2. Add to profiles table with field_officer role

INSERT INTO profiles (id, email, full_name, role)
VALUES (
  'user-uuid-from-auth',
  'officer@lands.gov.pg',
  'Field Officer Name',
  'field_officer'
);
```

## 📱 Testing the App

### On Emulator (Android Studio)
1. Open Android Studio
2. Click **AVD Manager** (Android Virtual Device)
3. Create a new virtual device
4. Run the app: `bun run mobile:run`

### On Physical Device
1. Enable **Developer Options** on your Android phone
2. Enable **USB Debugging**
3. Connect via USB
4. Run: `adb devices` to confirm connection
5. Run: `bun run mobile:run`

## 🌐 Offline Testing

To test offline functionality:

1. Install the app on a device
2. Open the app and login (requires internet)
3. Wait for initial data sync
4. Enable **Airplane Mode**
5. Test viewing cases, documents, tasks, etc.
6. Disable Airplane Mode
7. Click **Sync Data** button to update

## 📊 Data Sync Behavior

### What Gets Synced
- Last 100 cases with parties
- Last 50 tasks
- Next 50 upcoming events
- Last 100 land parcels
- Documents for cached cases
- User role and permissions

### When Sync Happens
- On app startup (if data is > 24 hours old)
- When user clicks "Sync Data" button
- When device reconnects to internet (optional)

### Sync Settings
Edit `src/lib/sync-service.ts` to customize:
- Number of cases to cache
- Sync frequency
- Cellular data usage

## 🎨 Customization

### App Icon
Replace these files in `android/app/src/main/res/`:
- `mipmap-mdpi/ic_launcher.png` (48x48)
- `mipmap-hdpi/ic_launcher.png` (72x72)
- `mipmap-xhdpi/ic_launcher.png` (96x96)
- `mipmap-xxhdpi/ic_launcher.png` (144x144)
- `mipmap-xxxhdpi/ic_launcher.png` (192x192)

### App Name
Edit `android/app/src/main/res/values/strings.xml`:
```xml
<string name="app_name">DLPP Legal System</string>
```

### Colors
Edit `android/app/src/main/res/values/colors.xml`:
```xml
<color name="colorPrimary">#1e3a8a</color>
<color name="colorPrimaryDark">#1e40af</color>
```

### Splash Screen
Edit `capacitor.config.ts` for splash screen settings.

## 🐛 Troubleshooting

### Build Errors

**"SDK location not found"**
```bash
# Create local.properties in android directory
echo "sdk.dir=/path/to/Android/Sdk" > android/local.properties
```

**"Could not find or load main class org.gradle.wrapper.GradleWrapperMain"**
```bash
cd android
gradle wrapper
```

**"Execution failed for task ':app:processDebugResources'"**
```bash
# Clean and rebuild
cd android
./gradlew clean
./gradlew assembleDebug
```

### Sync Issues

**"Cannot sync while offline"**
- Ensure device has internet connection
- Check Supabase credentials in `.env.local`

**"Sync failed"**
- Check Supabase database is accessible
- Verify RLS policies are correct
- Check user has valid session

### Permission Issues

**"User does not have permission"**
- Check user role in profiles table
- Verify RLS policies allow SELECT for user's role
- Re-sync user permissions

## 📞 Support

For issues:
- Technical: Same support at support@same.new
- Department IT: Contact DLPP IT team
- Supabase: Check Supabase dashboard logs

## 📋 Checklist for Production

Before deploying to field officers:

- [ ] Test app on multiple Android devices
- [ ] Test offline mode thoroughly
- [ ] Test data sync on cellular connection
- [ ] Verify read-only access works correctly
- [ ] Test with real user accounts
- [ ] Sign APK with production keystore
- [ ] Document installation process for officers
- [ ] Train officers on app usage
- [ ] Set up Supabase production project
- [ ] Configure RLS policies
- [ ] Create field officer user accounts
- [ ] Test security thoroughly
- [ ] Plan for app updates and distribution

## 🔄 Updating the App

To release updates:

1. Make code changes
2. Update version in `android/app/build.gradle`:
   ```gradle
   versionCode 2  // Increment
   versionName "1.1.0"  // Update
   ```
3. Build new APK: `./gradlew assembleRelease`
4. Distribute to field officers
5. Officers install over existing app (data preserved)

## 📱 Distribution Options

### Option 1: Direct APK Distribution
- Email APK to officers
- Upload to shared drive
- Transfer via USB

### Option 2: Internal Google Play Store
- Requires Google Play Developer account ($25 one-time fee)
- Create internal testing track
- Invite officers via email
- Easier updates

### Option 3: MDM Solution
- Use Mobile Device Management
- Push updates automatically
- Better for large deployments

---

**Version**: 1.0.0
**Last Updated**: February 17, 2026
**Built for**: DLPP PNG Field Officers
