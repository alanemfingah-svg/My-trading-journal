import type { ExpoConfig } from "expo/config";

/**
 * The owner has not approved the final Android application id.
 * This file is the only place that value is defined.
 * Do not produce a release build while the status stays provisional.
 */
export const ANDROID_PACKAGE_STATUS = "provisional" as const;

export const PROVISIONAL_ANDROID_PACKAGE =
  "com.aidigitalproducts.tradersjournal.provisional";

export const APPLICATION_DISPLAY_NAME = "My Trader's Master Journal";

export const APPLICATION_VERSION = "0.1.0";

const config: ExpoConfig = {
  name: APPLICATION_DISPLAY_NAME,
  slug: "my-traders-master-journal",
  version: APPLICATION_VERSION,
  orientation: "portrait",
  icon: "./assets/icon.png",
  scheme: "tradersjournal",
  userInterfaceStyle: "automatic",
  plugins: [
    "expo-router",
    "expo-secure-store",
    [
      "expo-sqlite",
      {
        useSQLCipher: true,
      },
    ],
  ],
  android: {
    package: PROVISIONAL_ANDROID_PACKAGE,
    versionCode: 1,
    predictiveBackGestureEnabled: false,
    adaptiveIcon: {
      backgroundColor: "#E6F4FE",
      foregroundImage: "./assets/android-icon-foreground.png",
      backgroundImage: "./assets/android-icon-background.png",
      monochromeImage: "./assets/android-icon-monochrome.png",
    },
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: PROVISIONAL_ANDROID_PACKAGE,
  },
  experiments: {
    typedRoutes: true,
  },
  extra: {
    androidPackageStatus: ANDROID_PACKAGE_STATUS,
    releaseBuildAllowed: false,
  },
};

export default config;
