# DLPP Legal Case System - Mobile App Summary

## 📱 Overview

The DLPP Legal Case Management System now includes a native **Android mobile application** specifically designed for litigation officers working on court circuits in remote areas of Papua New Guinea.

---

## 🎯 Purpose

### Problem Statement
Litigation officers traveling to remote court circuits need access to:
- Case information and details
- Court schedules and hearing dates
- Document references
- Land parcel information
- Task assignments

**Challenges:**
- Limited or no internet connectivity in remote areas
- Some officers have phones but not computers
- Need for secure, read-only access
- Data must be available offline

### Solution
A mobile Android app that:
- ✅ Works offline with locally cached data
- ✅ Provides read-only access to case information
- ✅ Syncs data when internet is available
- ✅ Optimized for phones with limited resources
- ✅ Secure with encrypted storage

---

## 🏗️ Technical Architecture

### Technology Stack
- **Frontend**: Next.js 15 (Static Export)
- **Mobile Framework**: Capacitor 8
- **Platform**: Android (native)
- **Storage**: Capacitor Preferences API (encrypted)
- **Offline**: Service Worker + Local Caching
- **Backend**: Supabase (PostgreSQL + Auth + RLS)

### Architecture Diagram
```
┌─────────────────────────────────────────┐
│         Android Mobile Device           │
│  ┌───────────────────────────────────┐  │
│  │    DLPP Legal Case Mobile App     │  │
│  │  (Capacitor + Next.js Static)     │  │
│  │                                   │  │
│  │  ┌─────────────┐  ┌─────────────┐│  │
│  │  │   UI Layer  │  │  Offline    ││  │
│  │  │  (React)    │  │  Indicator  ││  │
│  │  └─────────────┘  └─────────────┘│  │
│  │                                   │  │
│  │  ┌─────────────┐  ┌─────────────┐│  │
│  │  │   Sync      │  │  Network    ││  │
│  │  │  Service    │  │  Monitor    ││  │
│  │  └─────────────┘  └─────────────┘│  │
│  │                                   │  │
│  │  ┌─────────────────────────────┐ │  │
│  │  │   Encrypted Local Storage   │ │  │
│  │  │  (Capacitor Preferences)    │ │  │
│  │  └─────────────────────────────┘ │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
                    ↕
          (When Online - HTTPS)
                    ↕
┌─────────────────────────────────────────┐
│         Supabase Backend                │
│  ┌───────────────────────────────────┐  │
│  │  PostgreSQL Database              │  │
│  │  + Row Level Security (RLS)       │  │
│  └───────────────────────────────────┘  │
│  ┌───────────────────────────────────┐  │
│  │  Authentication & Authorization   │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

---

## 🔑 Key Features

### 1. Offline Mode
- **Data Caching**: Stores last 100 cases, 50 tasks, 50 events locally
- **Offline Indicator**: Shows connection status and last sync time
- **Local Storage**: Uses Capacitor Preferences API (encrypted)
- **Works Without Internet**: Full read access to cached data

### 2. Read-Only Access
- **Role-Based**: Field officers have `field_officer` role
- **RLS Policies**: Database enforces SELECT-only permissions
- **UI Banner**: Shows "Read-Only Access" banner to users
- **No Write Operations**: Cannot create, update, or delete data

### 3. Data Synchronization
- **Auto Sync**: On app startup if data > 24 hours old
- **Manual Sync**: User can trigger sync via button
- **Smart Sync**: Warns on cellular, prefers WiFi
- **Sync Progress**: Shows real-time sync progress
- **Background Sync**: Optional background sync when online

### 4. Network Awareness
- **Status Monitor**: Detects online/offline state
- **Connection Type**: Shows WiFi vs Cellular
- **Bandwidth Optimization**: Limits data on cellular
- **Reconnection Handling**: Auto-syncs when back online

### 5. Security
- **Encrypted Storage**: All local data encrypted
- **Session Management**: Auto-logout after inactivity
- **RLS Enforcement**: Database-level security
- **Secure Transport**: HTTPS only
- **No Screenshots**: Can be configured to prevent screenshots

---

## 📦 What Gets Cached

When syncing, the app downloads and stores:

| Data Type | Amount | Details |
|-----------|--------|---------|
| Cases | Last 100 | With parties and basic info |
| Case Details | Per case | Full details for cached cases |
| Documents | Per case | Metadata (not large files) |
| Tasks | Last 50 | User's assigned tasks |
| Events | Next 50 | Upcoming hearings and deadlines |
| Land Parcels | Last 100 | With basic information |
| User Permissions | Current user | Role and permissions for offline checks |

**Storage Usage**: Approximately 5-20 MB depending on data

---

## 👥 User Roles & Permissions

### Field Officer (Read-Only)
- ✅ View cases and details
- ✅ View documents (metadata)
- ✅ View calendar events
- ✅ View tasks
- ✅ View land parcels
- ❌ Cannot create cases
- ❌ Cannot update data
- ❌ Cannot delete anything

### Other Read-Only Roles
- **Auditor**: Read + audit logs
- **Director**: Read + reports

### Write-Enabled Roles
- **Legal Officer**: Full access
- **Admin**: Full access + user management
- **Registrar**: Case registration + read

---

## 🔄 Sync Behavior

### When Sync Happens
1. **App Startup**: If last sync > 24 hours ago
2. **Manual Trigger**: User clicks "Sync Data" button
3. **Network Reconnect**: Optional auto-sync when back online

### Sync Process
```
1. Check network status
2. Warn if on cellular (ask for confirmation)
3. Start sync with progress indicator
4. Download cases (last 100)
5. Download case details
6. Download documents metadata
7. Download tasks (last 50)
8. Download events (next 50)
9. Download land parcels (last 100)
10. Update user permissions
11. Save sync timestamp
12. Show completion message
```

### Sync Settings (Configurable)
- Number of cases to cache
- Number of tasks to cache
- Number of events to cache
- Auto-sync interval
- Cellular data usage policy

---

## 🛠️ Development Setup

### Files Created

#### Core Libraries
- `src/lib/mobile-storage.ts` - Offline storage utility
- `src/lib/network-status.ts` - Network monitoring
- `src/lib/sync-service.ts` - Data synchronization

#### UI Components
- `src/components/mobile/OfflineIndicator.tsx` - Shows online/offline status
- `src/components/mobile/SyncButton.tsx` - Manual sync trigger
- `src/components/mobile/ReadOnlyBanner.tsx` - Read-only mode indicator
- `src/components/mobile/MobileWrapper.tsx` - Mobile app wrapper

#### Configuration
- `capacitor.config.ts` - Capacitor configuration
- `android/` - Android native project
- `build-mobile.sh` - Build script

#### Documentation
- `ANDROID_BUILD_GUIDE.md` - Developer guide for building APK
- `FIELD_OFFICER_GUIDE.md` - User guide for field officers
- `database-field-officer-role.sql` - SQL for field officer setup
- `MOBILE_APP_SUMMARY.md` - This file

---

## 🚀 Building the App

### Quick Build (Debug)
```bash
./build-mobile.sh
# Select option 1 for Debug APK
```

### Manual Build Steps
```bash
# 1. Build Next.js static export
BUILD_MOBILE=true bun run build

# 2. Sync with Android
bunx cap sync android

# 3. Build APK
cd android
./gradlew assembleDebug

# APK at: android/app/build/outputs/apk/debug/app-debug.apk
```

### Production Build (Signed)
```bash
# 1. Generate keystore (first time only)
keytool -genkey -v -keystore android/app/dlpp-legal.keystore \
        -alias dlpp-legal -keyalg RSA -keysize 2048 -validity 10000

# 2. Configure gradle with keystore details
# Edit android/app/build.gradle

# 3. Build signed APK
./build-mobile.sh
# Select option 2 for Release APK
```

---

## 📱 Installation & Distribution

### Testing (Debug APK)
```bash
# Via USB
adb install android/app/build/outputs/apk/debug/app-debug.apk

# Via File Transfer
# Copy APK to phone and open it
```

### Production Distribution Options

#### Option 1: Direct APK Distribution
- **Pros**: Simple, no setup needed
- **Cons**: Manual updates, less secure
- **Method**: Email or file share APK to officers

#### Option 2: Internal Google Play
- **Pros**: Easy updates, secure, professional
- **Cons**: Requires Google Play Developer account ($25)
- **Method**: Upload to Play Console internal testing

#### Option 3: MDM (Mobile Device Management)
- **Pros**: Centralized management, auto-updates
- **Cons**: Requires MDM infrastructure
- **Method**: Deploy via MDM platform

---

## 🔒 Security Considerations

### Database Security (RLS)
```sql
-- Field officers can only SELECT
CREATE POLICY "field_officer_read_cases" ON cases
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
      AND role = 'field_officer'
    )
  );
```

### Local Storage Security
- Capacitor Preferences API uses Android Keystore
- Data encrypted at rest
- Automatic session timeout
- Secure HTTPS connections only

### App Security Features
- Certificate pinning (optional)
- Root detection (optional)
- Screenshot prevention (configurable)
- Biometric authentication (future)

---

## 📊 Performance Optimization

### Data Size Optimization
- Limit cached records (100 cases, 50 tasks, etc.)
- Download metadata only for documents
- Compress data before storing
- Progressive loading of images

### Network Optimization
- Batch API requests
- Compress responses
- Cache static assets
- Warn on cellular connections

### App Size Optimization
- Static export (no server code)
- Tree-shaking unused code
- Optimize images and assets
- Minify JavaScript

---

## 🧪 Testing Checklist

### Functional Testing
- [ ] Login with field officer credentials
- [ ] View cases offline
- [ ] View case details
- [ ] View documents
- [ ] View calendar events
- [ ] View tasks
- [ ] Manual sync works
- [ ] Auto-sync on startup
- [ ] Network status indicator accurate
- [ ] Read-only banner shows
- [ ] Cannot create/update/delete data

### Offline Testing
- [ ] App works in airplane mode
- [ ] Data persists after app close
- [ ] Offline indicator shows
- [ ] Sync fails gracefully offline
- [ ] Data available without internet

### Security Testing
- [ ] Field officer cannot write data
- [ ] Other users cannot access field officer data
- [ ] Local storage encrypted
- [ ] Session expires appropriately
- [ ] HTTPS enforced

### Performance Testing
- [ ] App loads quickly
- [ ] Sync completes in reasonable time
- [ ] Works on low-end devices
- [ ] Battery usage acceptable
- [ ] Storage usage reasonable

---

## 📈 Future Enhancements

### Planned Features
- [ ] Biometric authentication (fingerprint)
- [ ] Push notifications for urgent cases
- [ ] Offline document viewing (PDF viewer)
- [ ] Photo capture for evidence
- [ ] GPS location tagging
- [ ] Voice notes
- [ ] Case search improvements
- [ ] Export to PDF
- [ ] Share case summaries
- [ ] Multiple language support

### Technical Improvements
- [ ] Background sync
- [ ] Delta sync (only changed data)
- [ ] Better compression
- [ ] Progressive Web App (PWA) version
- [ ] iOS version
- [ ] Tablet optimization

---

## 📞 Support

### For Developers
- **Build Issues**: See `ANDROID_BUILD_GUIDE.md`
- **Capacitor Docs**: https://capacitorjs.com/docs
- **Next.js Docs**: https://nextjs.org/docs

### For Field Officers
- **User Guide**: See `FIELD_OFFICER_GUIDE.md`
- **IT Support**: Contact DLPP IT department
- **Training**: Available from HR

### For Administrators
- **Database Setup**: See `database-field-officer-role.sql`
- **User Management**: Supabase Auth dashboard
- **RLS Policies**: Supabase SQL editor

---

## 📝 Changelog

### Version 1.0.0 (February 17, 2026)
- ✨ Initial release
- ✅ Offline mode with local caching
- ✅ Read-only access for field officers
- ✅ Data synchronization
- ✅ Network status monitoring
- ✅ Android native app with Capacitor
- ✅ Comprehensive documentation
- ✅ Build scripts and tools

---

## 🙏 Credits

**Built for**: Department of Lands & Physical Planning, Papua New Guinea
**Platform**: Same.new AI Development Platform
**Framework**: Next.js, Capacitor, Supabase
**Purpose**: Empowering field officers with mobile access to case information

---

**Version**: 1.0.0
**Last Updated**: February 17, 2026
**Maintainer**: DLPP IT Department
**License**: Proprietary - DLPP PNG
