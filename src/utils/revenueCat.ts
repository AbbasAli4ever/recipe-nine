import Constants from "expo-constants";
import { Platform } from "react-native";
import Purchases, { LOG_LEVEL } from "react-native-purchases";

const RC_API_KEYS = {
  ios: process.env.EXPO_PUBLIC_RC_IOS_API_KEY,
  android: process.env.EXPO_PUBLIC_RC_ANDROID_API_KEY,
};

/**
 * Call once after the user has logged in / session restored.
 * Pass the backend user ID so RevenueCat can link purchases → your user.
 * No-ops on web, Expo Go, and unsupported platforms.
 */
export function configureRevenueCat(userId: string) {
  // Only iOS and Android native builds support RevenueCat
  if (Platform.OS !== "ios" && Platform.OS !== "android") return;

  // Expo Go does not have access to the native store — skip to avoid the
  // "Invalid API key / native store not available" crash.
  // Use a development build (expo-dev-client) to test purchases.
  if (Constants.appOwnership === "expo") return;

  const apiKey = Platform.OS === "ios" ? RC_API_KEYS.ios : RC_API_KEYS.android;
  if (!apiKey) {
    console.warn(
      `RevenueCat key missing for ${Platform.OS}. Set EXPO_PUBLIC_RC_${
        Platform.OS === "ios" ? "IOS" : "ANDROID"
      }_API_KEY for this build profile.`,
    );
    return;
  }

  if (__DEV__) {
    Purchases.setLogLevel(LOG_LEVEL.VERBOSE);
  }

  Purchases.configure({ apiKey, appUserID: userId });
}
