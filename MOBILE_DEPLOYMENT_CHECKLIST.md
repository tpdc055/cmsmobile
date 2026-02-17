# Mobile App Deployment Checklist

**DLPP Legal Case System - Android App Deployment**

This checklist guides you through deploying the mobile app to field officers.

---

## 📋 Pre-Deployment (Testing Environment)

### ✅ 1. Development Environment Setup
- [ ] Java JDK 17+ installed
- [ ] Android Studio installed
- [ ] Android SDK configured
- [ ] Environment variables set (ANDROID_HOME, JAVA_HOME)
- [ ] Bun or Node.js installed
- [ ] Project dependencies installed (`bun install`)

### ✅ 2. Database Configuration
- [ ] Supabase project created (or using existing)
- [ ] Database schema deployed (`database-schema.sql`)
- [ ] RLS policies enabled on all tables
- [ ] Field officer role policies created (`database-field-officer-role.sql`)
- [ ] Test data loaded (optional)

### ✅ 3. Environment Variables
- [ ] `.env.local` file created
- [ ] `NEXT_PUBLIC_SUPABASE_URL` set
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` set
- [ ] Credentials tested in web app

### ✅ 4. Build Mobile App
- [ ] Run `./build-mobile.sh` (select option 1 for debug)
- [ ] Build completes without errors
- [ ] APK file generated in `android/app/build/outputs/apk/debug/`
- [ ] APK size is reasonable (< 50MB)

### ✅ 5. Test on Emulator
- [ ] Android emulator created in Android Studio
- [ ] App installs successfully
- [ ] App launches without crashing
- [ ] Login screen appears
- [ ] Can create test user and login

### ✅ 6. Test on Physical Device
- [ ] USB debugging enabled on test device
- [ ] App installed via `adb install`
- [ ] App runs on device
- [ ] Login works
- [ ] Data syncs successfully
- [ ] Offline mode works (airplane mode test)
- [ ] App performance is acceptable

### ✅ 7. Create Field Officer Users
- [ ] At least 3 test users created in Supabase Auth
- [ ] Users added to profiles table with `field_officer` role
- [ ] Test login with each user
- [ ] Verify read-only access (cannot create/edit cases)
- [ ] Test data sync for each user

### ✅ 8. Security Testing
- [ ] Field officers cannot create cases
- [ ] Field officers cannot update cases
- [ ] Field officers cannot delete data
- [ ] Read-only banner appears for field officers
- [ ] Other roles still have appropriate access
- [ ] Session timeout works
- [ ] Local data is encrypted

### ✅ 9. Offline Testing
- [ ] Login with internet, then enable airplane mode
- [ ] View cases offline
- [ ] View case details offline
- [ ] View documents metadata offline
- [ ] View calendar events offline
- [ ] View tasks offline
- [ ] Sync fails gracefully when offline
- [ ] Offline indicator shows correctly
- [ ] Data persists after app restart

### ✅ 10. Documentation Review
- [ ] `ANDROID_BUILD_GUIDE.md` reviewed
- [ ] `FIELD_OFFICER_GUIDE.md` reviewed
- [ ] `MOBILE_APP_SUMMARY.md` reviewed
- [ ] Build script tested (`./build-mobile.sh`)
- [ ] All documentation accurate

---

## 🚀 Production Deployment

### ✅ 1. Production Supabase Setup
- [ ] **New** production Supabase project created (don't use test)
- [ ] Production database schema deployed
- [ ] RLS policies enabled
- [ ] Field officer policies deployed
- [ ] Production data migrated (if applicable)
- [ ] Backup strategy in place

### ✅ 2. Production Environment Variables
- [ ] Production `.env.local` created
- [ ] Production Supabase URL configured
- [ ] Production Supabase key configured
- [ ] Variables tested in web app
- [ ] **Never commit .env.local to git**

### ✅ 3. Create Production Keystore
- [ ] Keystore generated with `keytool`
- [ ] Keystore password **documented securely**
- [ ] Key alias password **documented securely**
- [ ] Keystore file backed up securely
- [ ] **Never commit keystore to git**

### ✅ 4. Configure App Signing
- [ ] `android/app/build.gradle` updated with signing config
- [ ] Keystore path configured
- [ ] Passwords configured (or use environment variables)
- [ ] Signing configuration tested

### ✅ 5. Build Production APK
- [ ] Run `./build-mobile.sh` (select option 2 for release)
- [ ] Build completes without errors
- [ ] Signed APK generated
- [ ] APK verified with `jarsigner -verify`
- [ ] APK size reasonable

### ✅ 6. App Information
- [ ] App version updated in `android/app/build.gradle`
  - `versionCode` incremented
  - `versionName` updated (e.g., "1.0.0")
- [ ] App name verified: "DLPP Legal Case System"
- [ ] Package name: `pg.gov.lands.legal`

### ✅ 7. Create Field Officer Accounts
- [ ] Production users created in Supabase Auth
- [ ] Strong passwords assigned
- [ ] Users added to profiles table
- [ ] Email addresses correct
- [ ] Phone numbers recorded
- [ ] User credentials securely distributed

### ✅ 8. Final Testing
- [ ] Fresh install on clean device
- [ ] Login with production credentials
- [ ] Full sync test
- [ ] Offline mode test
- [ ] All features tested
- [ ] Performance acceptable
- [ ] Battery usage acceptable

---

## 📱 Distribution to Field Officers

### ✅ 1. Prepare Distribution
- [ ] APK file copied to secure location
- [ ] SHA-256 checksum generated
- [ ] Distribution method decided:
  - [ ] Email with download link
  - [ ] USB transfer
  - [ ] Internal file server
  - [ ] Google Play Internal Testing (optional)

### ✅ 2. Prepare User Materials
- [ ] Print `FIELD_OFFICER_GUIDE.md` or make PDF
- [ ] Create installation instructions (one-page)
- [ ] Create login credentials document
- [ ] Prepare training materials
- [ ] Create FAQ document

### ✅ 3. User Training
- [ ] Training session scheduled
- [ ] All field officers notified
- [ ] Training materials prepared
- [ ] Test devices available for training
- [ ] Training completed
- [ ] Feedback collected

### ✅ 4. Installation Support
- [ ] Installation instructions sent to all officers
- [ ] APK distributed via chosen method
- [ ] Help desk available during installation
- [ ] Officers confirm successful installation
- [ ] Officers can login successfully
- [ ] Officers complete initial sync

### ✅ 5. Post-Deployment
- [ ] Monitor for issues first week
- [ ] Collect user feedback
- [ ] Create support ticket system
- [ ] Document common issues and solutions
- [ ] Plan for updates and maintenance

---

## 🔒 Security Checklist

### ✅ Production Security
- [ ] Production Supabase project is separate from development
- [ ] RLS policies thoroughly tested
- [ ] Field officer role cannot write data
- [ ] API keys are production keys (not development)
- [ ] Keystore is securely stored
- [ ] Keystore password documented securely
- [ ] `.env.local` never committed to git
- [ ] Supabase anon key is public-safe (RLS enforced)

### ✅ User Security
- [ ] Strong passwords enforced
- [ ] Password policy documented
- [ ] Users trained on security
- [ ] Phone security requirements (PIN/fingerprint)
- [ ] Lost phone procedure documented
- [ ] Data retention policy defined

### ✅ App Security
- [ ] HTTPS enforced
- [ ] Certificate pinning (optional)
- [ ] Root detection (optional)
- [ ] Screenshot prevention configured (optional)
- [ ] Session timeout configured
- [ ] Local storage encrypted

---

## 📞 Support Setup

### ✅ 1. Support Resources
- [ ] IT support contact information provided
- [ ] Support hours documented
- [ ] Escalation procedure defined
- [ ] Common issues documented
- [ ] Troubleshooting guide created

### ✅ 2. Support Channels
- [ ] Email support: itsupport@lands.gov.pg
- [ ] Phone support: +675 XXX XXXX
- [ ] In-person support available
- [ ] Support ticket system (optional)

### ✅ 3. Monitoring
- [ ] Supabase dashboard monitored
- [ ] Error tracking configured (optional)
- [ ] Usage analytics (optional)
- [ ] User feedback mechanism

---

## 🔄 Update Strategy

### ✅ Planning for Updates
- [ ] Update frequency decided (monthly/quarterly)
- [ ] Update testing procedure defined
- [ ] Distribution method for updates
- [ ] User notification process
- [ ] Rollback procedure defined

### ✅ Update Process
1. [ ] Increment version number in `android/app/build.gradle`
2. [ ] Make code changes
3. [ ] Test thoroughly
4. [ ] Build new signed APK
5. [ ] Distribute to users
6. [ ] Monitor for issues

---

## ✅ Final Pre-Launch Checklist

**Day Before Launch:**
- [ ] All testing complete
- [ ] Documentation printed/distributed
- [ ] Training completed
- [ ] Support team briefed
- [ ] APK ready for distribution
- [ ] User credentials prepared
- [ ] Backup plan ready

**Launch Day:**
- [ ] Distribute APK
- [ ] Support team available
- [ ] Monitor installations
- [ ] Assist users with issues
- [ ] Collect feedback

**Week After Launch:**
- [ ] All users installed successfully
- [ ] No critical issues
- [ ] User feedback reviewed
- [ ] Support documentation updated
- [ ] Success metrics reviewed

---

## 📊 Success Metrics

Track these to measure success:

- [ ] **Installation Success Rate**: Target 95%+
- [ ] **Active Users**: Track daily active users
- [ ] **Sync Success Rate**: Target 99%+
- [ ] **User Satisfaction**: Survey field officers
- [ ] **Support Tickets**: Track volume and resolution time
- [ ] **Performance**: App load time, sync time
- [ ] **Security Incidents**: Should be zero

---

## 🎯 Rollout Phases (Recommended)

### Phase 1: Pilot (Week 1-2)
- [ ] Deploy to 3-5 field officers
- [ ] Intensive monitoring
- [ ] Daily check-ins
- [ ] Quick issue resolution
- [ ] Gather feedback

### Phase 2: Limited Rollout (Week 3-4)
- [ ] Deploy to 10-15 officers
- [ ] Weekly check-ins
- [ ] Monitor metrics
- [ ] Refine documentation

### Phase 3: Full Rollout (Week 5+)
- [ ] Deploy to all field officers
- [ ] Ongoing support
- [ ] Monthly reviews
- [ ] Plan improvements

---

## 📝 Documentation Checklist

Ensure these documents are ready:

- [ ] `ANDROID_BUILD_GUIDE.md` - For IT/Developers
- [ ] `FIELD_OFFICER_GUIDE.md` - For end users
- [ ] `MOBILE_APP_SUMMARY.md` - Technical overview
- [ ] `database-field-officer-role.sql` - Database setup
- [ ] Installation one-pager (create)
- [ ] FAQ document (create)
- [ ] Support contact sheet (create)
- [ ] Update procedure (create)

---

## ✅ Completion Sign-Off

| Item | Completed By | Date | Notes |
|------|--------------|------|-------|
| Development Environment | | | |
| Database Setup | | | |
| App Built & Tested | | | |
| Security Testing | | | |
| User Accounts Created | | | |
| Training Completed | | | |
| App Distributed | | | |
| Post-Launch Review | | | |

---

## 🎉 Deployment Complete!

Once all items are checked:

1. ✅ App is installed on all field officers' devices
2. ✅ All users can login and sync data
3. ✅ Training completed and documented
4. ✅ Support system in place
5. ✅ No critical issues

**Congratulations! The DLPP Legal Case System mobile app is now in production.**

---

**Document Version**: 1.0
**Last Updated**: February 17, 2026
**Next Review**: After 1 month of production use
