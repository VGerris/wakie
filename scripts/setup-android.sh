#!/usr/bin/env bash
# Auto-generate android/local.properties if missing.
#
# Note: the RingerModule / react-native-sound restore steps were removed.
# Alarm sound playback and silent-mode override (ringer mode) are now handled
# natively by @vgerris/expo-alarm (AlarmService.overrideRingerMode), so the
# app-side native module and gradle linking are no longer needed.

set -e

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
LOCAL_PROPS="$PROJECT_DIR/android/local.properties"

# --- Generate local.properties if missing ---
if [ -f "$LOCAL_PROPS" ]; then
  exit 0
fi

# Determine ANDROID_HOME
if [ -n "$ANDROID_HOME" ]; then
  SDK_DIR="$ANDROID_HOME"
elif [ -n "$ANDROID_SDK_ROOT" ]; then
  SDK_DIR="$ANDROID_SDK_ROOT"
else
  # Default macOS location
  SDK_DIR="$HOME/Library/Android/sdk"
fi

# Verify SDK exists
if [ ! -d "$SDK_DIR" ]; then
  echo "Warning: Android SDK not found at $SDK_DIR"
  echo "Please set ANDROID_HOME or create $LOCAL_PROPS manually."
  exit 0
fi

# Only generate if the android/ directory exists (prebuild not run yet)
if [ ! -d "$PROJECT_DIR/android" ]; then
  exit 0
fi

# Create local.properties
echo "sdk.dir=$SDK_DIR" > "$LOCAL_PROPS"
echo "Created $LOCAL_PROPS"
