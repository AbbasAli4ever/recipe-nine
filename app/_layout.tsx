import "../global.css";

import LoadingScreen from "@/src/components/LoadingScreen";
import { useAuthStore } from "@/src/store/useAuthStore";
import { Stack, usePathname, useRootNavigationState, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";

const SPLASH_MIN_DURATION = 3000; // ms

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const { user, loading, init } = useAuthStore();
  const router = useRouter();
  const segments = useSegments();
  const pathname = usePathname();
  const rootNavState = useRootNavigationState();
  const [splashDone, setSplashDone] = useState(false);
  const timerDone = useRef(false);
  const authDone = useRef(false);

  useEffect(() => {
    init();
    const timer = setTimeout(() => {
      timerDone.current = true;
      if (authDone.current) setSplashDone(true);
    }, SPLASH_MIN_DURATION);
    return () => clearTimeout(timer);
  }, [init]);

  useEffect(() => {
    if (!loading) {
      authDone.current = true;
      if (timerDone.current) setSplashDone(true);
    }
  }, [loading]);

  useEffect(() => {
    if (!splashDone) return;
    if (!rootNavState?.key) return; // navigator not initialized yet — segments are stale
    const inAuthGroup =
      segments[0] === "(auth)" ||
      segments[0] === "auth" ||
      pathname.startsWith("/auth/");
    if (!user && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (user && inAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [user, splashDone, segments, pathname, router, rootNavState]);

  if (!splashDone) {
    return (
      <>
        <LoadingScreen />
        <StatusBar style="dark" />
      </>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="cook-mode" options={{ headerShown: false }} />
        <Stack.Screen name="edit-profile" options={{ headerShown: false }} />
        <Stack.Screen name="recipe-detail" options={{ headerShown: false }} />
        <Stack.Screen name="change-password" options={{ headerShown: false }} />
        <Stack.Screen name="auth/reset-password" options={{ headerShown: false }} />
        <Stack.Screen
          name="modal"
          options={{ presentation: "modal", title: "Modal" }}
        />
      </Stack>
      <StatusBar style="dark" />
    </View>
  );
}
