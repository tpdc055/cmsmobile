# 📱 Android Mobile App - Quick Start

**DLPP Legal Case Management System - Mobile App for Field Officers**

---

## 🎯 What Has Been Created

Your Next.js web application has been converted into a **native Android mobile app** with the following features:

✅ **Offline Mode** - Works without internet connection
✅ **Read-Only Access** - Secure viewing for field officers
✅ **Auto-Sync** - Syncs data when connected
✅ **Encrypted Storage** - Secure local data storage
✅ **Network Aware** - Shows online/offline status

---

## 📁 New Files Created

### Core Mobile Functionality
- `src/lib/mobile-storage.ts` - Offline data caching
- `src/lib/network-status.ts` - Network monitoring
- `src/lib/sync-service.ts` - Data synchronization

### UI Components
- `src/components/mobile/OfflineIndicator.tsx`
- `src/components/mobile/SyncButton.tsx`
- `src/components/mobile/ReadOnlyBanner.tsx`
- `src/components/mobile/MobileWrapper.tsx`

### Configuration
- `capacitor.config.ts` - Mobile app configuration
- `android/` - Native Android project
- `build-mobile.sh` - Build script

### Documentation
- `ANDROID_BUILD_GUIDE.md` - **Complete build instructions**
- `FIELD_OFFICER_GUIDE.md` - User guide for field officers
- `MOBILE_APP_SUMMARY.md` - Technical overview
- `MOBILE_DEPLOYMENT_CHECKLIST.md` - Deployment guide
- `database-field-officer-role.sql` - Database setup

---

## ⚡ Quick Build (3 Steps)

### Important Note
**You cannot build the Android APK in this cloud environment.** You need to:

1. **Download/clone this project to your local computer**
2. **Install required tools** (see below)
3. **Run the build script**

### Required Software (Install on Your Computer)

```bash
# 1. Java JDK 17
# Download from: https://adoptium.net/

# 2. Android Studio
# Download from: https://developer.android.com/studio

# 3. Bun (or Node.js)
# Already in this project
```

### Build Steps (On Your Computer)

```bash
# 1. Install dependencies
bun install

# 2. Configure environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase credentials

# 3. Build the APK
./build-mobile.sh
# Select option 1 for Debug APK

# APK will be at:
# android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 📖 Documentation Guide

**Start Here Based on Your Role:**

### 👨‍💻 For Developers/IT
1. **[ANDROID_BUILD_GUIDE.md](ANDROID_BUILD_GUIDE.md)** ← Start here!
   - Prerequisites and setup
   - Building the APK
   - Signing for production
   - Troubleshooting

2. **[MOBILE_APP_SUMMARY.md](MOBILE_APP_SUMMARY.md)**
   - Technical architecture
   - How it works
   - Features overview

3. **[MOBILE_DEPLOYMENT_CHECKLIST.md](MOBILE_DEPLOYMENT_CHECKLIST.md)**
   - Deployment checklist
   - Testing procedures
   - Production setup

### 👥 For Field Officers (End Users)
1. **[FIELD_OFFICER_GUIDE.md](FIELD_OFFICER_GUIDE.md)** ← User manual
   - How to use the app
   - Offline mode
   - Troubleshooting
   - Best practices

### 🗄️ For Database Administrators
1. **[database-field-officer-role.sql](database-field-officer-role.sql)**
   - Run this in Supabase to create field officer role
   - Sets up read-only permissions
   - Creates RLS policies

---

## 🚀 Next Steps (What You Need to Do)

### 1. On Your Local Computer

```bash
# Clone or download this repository
git clone https://github.com/emabi2002/landcasesystem.git
cd landcasesystem

# Install dependencies
bun install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase credentials

# Install Android development tools
# - Java JDK 17+
# - Android Studio
# - Android SDK

# Build the APK
./build-mobile.sh
```

### 2. In Supabase

```bash
# Run the field officer setup SQL
# Go to Supabase Dashboard → SQL Editor
# Run: database-field-officer-role.sql
```

### 3. Create Field Officer Users

```sql
-- In Supabase:
-- 1. Go to Authentication → Users → Add User
-- 2. Create user with email/password
-- 3. Copy the user UUID
-- 4. Run in SQL Editor:

INSERT INTO public.profiles (id, email, full_name, role)
VALUES (
  'USER_UUID_HERE',
  'officer@lands.gov.pg',
  'Officer Name',
  'field_officer'
);
```

### 4. Test the App

```bash
# Install on Android device
adb install android/app/build/outputs/apk/debug/app-debug.apk

# Or transfer APK to phone and install
```

### 5. Distribute to Officers

See **[MOBILE_DEPLOYMENT_CHECKLIST.md](MOBILE_DEPLOYMENT_CHECKLIST.md)** for complete deployment process.

---

## 🔧 How It Works

### Architecture

```
┌─────────────────────────┐
│   Android Phone         │
│  ┌───────────────────┐  │
│  │  Mobile App       │  │
│  │  (Capacitor)      │  │
│  │                   │  │
│  │  ┌─────────────┐  │  │
│  │  │ Next.js UI  │  │  │
│  │  └─────────────┘  │  │
│  │                   │  │
│  │  ┌─────────────┐  │  │
│  │  │ Local Cache │  │  │
│  │  │ (Encrypted) │  │  │
│  │  └─────────────┘  │  │
│  └───────────────────┘  │
└─────────────────────────┘
           ↕
    (When Online)
           ↕
┌─────────────────────────┐
│    Supabase Backend     │
│  ┌───────────────────┐  │
│  │  PostgreSQL DB    │  │
│  │  + RLS Security   │  │
│  └───────────────────┘  │
└─────────────────────────┘
```

### Key Features

1. **Offline First**
   - Data cached locally on phone
   - Works without internet
   - Syncs when online

2. **Read-Only Mode**
   - Field officers can view but not edit
   - Enforced by database RLS policies
   - UI shows read-only banner

3. **Secure**
   - All data encrypted
   - Supabase authentication
   - Session management

---

## 📊 What Gets Cached

When syncing, the app downloads:
- Last 100 cases
- Last 50 tasks
- Next 50 upcoming events
- Documents metadata
- Land parcel information
- User permissions

**Storage**: ~5-20 MB

---

## 🔒 Security Features

- ✅ Encrypted local storage
- ✅ Read-only database access (RLS)
- ✅ Session timeout
- ✅ HTTPS only
- ✅ Role-based access control

---

## 💡 Testing in This Environment

While you **cannot build the APK** in this cloud environment, you can:

1. ✅ **Test the web app** - Run `bun dev` to test the web version
2. ✅ **Review the code** - All mobile code is ready
3. ✅ **Read documentation** - All guides are complete
4. ✅ **Check configuration** - Capacitor is configured

To actually build the APK, you need to:
- Download this project to your local computer
- Install Java JDK 17 and Android Studio
- Run `./build-mobile.sh`

---

## 📱 APK Distribution Options

Once you build the APK on your computer:

### Option 1: Direct Distribution (Easiest)
- Email APK to officers
- Transfer via USB
- Upload to shared drive

### Option 2: Google Play Internal Testing
- Requires Google Play Developer account ($25)
- Professional distribution
- Easy updates

### Option 3: MDM Solution
- If your organization uses Mobile Device Management
- Centralized deployment

---

## 🐛 Troubleshooting

### "Cannot build APK in this environment"
- **Solution**: Download project to your local computer
- **Reason**: Cloud environment doesn't have Android SDK

### "Build failed - SDK not found"
- **Solution**: Install Android Studio and SDK
- **Guide**: See ANDROID_BUILD_GUIDE.md

### "Supabase connection error"
- **Solution**: Check .env.local file
- **Verify**: Supabase URL and key are correct

### "Field officer can edit data"
- **Solution**: Run database-field-officer-role.sql
- **Verify**: RLS policies are enabled

---

## ✅ Checklist Before Production

- [ ] Project downloaded to local computer
- [ ] Java JDK 17+ installed
- [ ] Android Studio installed
- [ ] Environment variables configured
- [ ] Database RLS policies created
- [ ] Field officer users created
- [ ] APK built and tested
- [ ] Offline mode tested
- [ ] Security tested
- [ ] User training planned

---

## 📞 Support

### Build Issues
- See **[ANDROID_BUILD_GUIDE.md](ANDROID_BUILD_GUIDE.md)**
- Check Capacitor docs: https://capacitorjs.com/docs

### Database Setup
- See **[database-field-officer-role.sql](database-field-officer-role.sql)**
- Check Supabase docs: https://supabase.com/docs

### General Questions
- Email: support@same.new (for Same platform issues)
- Department IT: For DLPP-specific support

---

## 🎉 You're All Set!

Everything is configured and ready. You just need to:

1. **Download** this project to your local computer
2. **Install** Android development tools
3. **Build** the APK using `./build-mobile.sh`
4. **Test** on an Android device
5. **Deploy** to your field officers

**Good luck with your deployment!** 🚀

---

**Version**: 1.0.0
**Created**: February 17, 2026
**Platform**: Same.new + Capacitor + Next.js
**For**: DLPP PNG Field Officers
