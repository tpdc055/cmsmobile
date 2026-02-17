#!/bin/bash

# ================================================
# DLPP Legal Case System - Android Build Script
# ================================================
# This script builds the Android mobile app APK
# ================================================

set -e  # Exit on error

echo "================================================"
echo "DLPP Legal Case System - Android App Builder"
echo "================================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo -e "${RED}❌ Error: .env.local file not found${NC}"
    echo "Please create .env.local with your Supabase credentials"
    echo "See .env.example for template"
    exit 1
fi

echo -e "${BLUE}📋 Build Options:${NC}"
echo "1) Debug APK (for testing)"
echo "2) Release APK (signed, for production)"
echo "3) Open in Android Studio"
echo "4) Sync Android platform only"
echo ""
read -p "Select option (1-4): " option

case $option in
    1)
        echo -e "${BLUE}🔨 Building Debug APK...${NC}"
        echo ""

        # Build Next.js static export
        echo -e "${YELLOW}Step 1/3: Building Next.js app...${NC}"
        BUILD_MOBILE=true bun run build

        # Sync with Capacitor
        echo -e "${YELLOW}Step 2/3: Syncing with Android...${NC}"
        bunx cap sync android

        # Build APK
        echo -e "${YELLOW}Step 3/3: Building APK...${NC}"
        cd android
        ./gradlew assembleDebug
        cd ..

        echo ""
        echo -e "${GREEN}✅ Debug APK built successfully!${NC}"
        echo ""
        echo -e "${BLUE}📦 APK Location:${NC}"
        echo "android/app/build/outputs/apk/debug/app-debug.apk"
        echo ""
        echo -e "${BLUE}📱 Install on device:${NC}"
        echo "adb install android/app/build/outputs/apk/debug/app-debug.apk"
        ;;

    2)
        echo -e "${BLUE}🔨 Building Release APK...${NC}"
        echo ""

        # Check for keystore
        if [ ! -f android/app/dlpp-legal.keystore ]; then
            echo -e "${YELLOW}⚠️  No keystore found. You need to sign the APK.${NC}"
            echo ""
            read -p "Generate keystore now? (y/n): " gen_keystore
            if [ "$gen_keystore" = "y" ]; then
                echo "Generating keystore..."
                keytool -genkey -v -keystore android/app/dlpp-legal.keystore \
                        -alias dlpp-legal -keyalg RSA -keysize 2048 -validity 10000
            else
                echo "Please create keystore manually. See ANDROID_BUILD_GUIDE.md"
                exit 1
            fi
        fi

        # Build
        echo -e "${YELLOW}Step 1/3: Building Next.js app...${NC}"
        BUILD_MOBILE=true bun run build

        echo -e "${YELLOW}Step 2/3: Syncing with Android...${NC}"
        bunx cap sync android

        echo -e "${YELLOW}Step 3/3: Building signed APK...${NC}"
        cd android
        ./gradlew assembleRelease
        cd ..

        echo ""
        echo -e "${GREEN}✅ Release APK built successfully!${NC}"
        echo ""
        echo -e "${BLUE}📦 APK Location:${NC}"
        echo "android/app/build/outputs/apk/release/app-release.apk"
        ;;

    3)
        echo -e "${BLUE}🚀 Opening in Android Studio...${NC}"
        bunx cap open android
        ;;

    4)
        echo -e "${BLUE}🔄 Syncing Android platform...${NC}"

        echo -e "${YELLOW}Step 1/2: Building Next.js app...${NC}"
        BUILD_MOBILE=true bun run build

        echo -e "${YELLOW}Step 2/2: Syncing...${NC}"
        bunx cap sync android

        echo ""
        echo -e "${GREEN}✅ Sync completed!${NC}"
        ;;

    *)
        echo -e "${RED}Invalid option${NC}"
        exit 1
        ;;
esac

echo ""
echo -e "${GREEN}================================================${NC}"
echo -e "${GREEN}Build process completed!${NC}"
echo -e "${GREEN}================================================${NC}"
echo ""
echo -e "${BLUE}📖 Next steps:${NC}"
echo "- See ANDROID_BUILD_GUIDE.md for detailed instructions"
echo "- See FIELD_OFFICER_GUIDE.md for user guide"
echo "- Run database-field-officer-role.sql to create field officer users"
echo ""
