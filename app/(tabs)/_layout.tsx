import { registerUpgradeModalOpener } from "@/src/api/client";
import { GenerateRecipeModal } from "@/src/components/GenerateRecipeModal";
import { UpgradeModal } from "@/src/components/UpgradeModal";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useSubscriptionStore } from "@/src/store/useSubscriptionStore";
import { configureRevenueCat } from "@/src/utils/revenueCat";
import { Ionicons } from "@expo/vector-icons";
import { Tabs, useRouter } from "expo-router";
import React, { useEffect, useRef } from "react";
import { ActivityIndicator, View } from "react-native";

export default function TabLayout() {
  const { user, loading, init } = useAuthStore();
  const fetchSubscriptionStatus = useSubscriptionStore((s) => s.fetchStatus);
  const openUpgradeModal = useSubscriptionStore((s) => s.openUpgradeModal);
  const router = useRouter();
  const rcConfigured = useRef(false);

  useEffect(() => {
    init();
  }, [init]);

  // Register the 403 interceptor callback so the API client can trigger the upgrade modal
  useEffect(() => {
    registerUpgradeModalOpener(openUpgradeModal);
  }, [openUpgradeModal]);

  // Configure RevenueCat once the user is authenticated
  useEffect(() => {
    if (!loading && user && !rcConfigured.current) {
      configureRevenueCat(String(user.id));
      rcConfigured.current = true;
      fetchSubscriptionStatus();
    }
  }, [user, loading, fetchSubscriptionStatus]);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace("/(auth)/login");
      }
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: "#009F0B",
          tabBarInactiveTintColor: "#9E9E9E",
          tabBarStyle: {
            height: 80,
            paddingTop: 8,
            paddingBottom: 20,
            backgroundColor: "#FFFFFF",
            borderTopWidth: 1,
            borderTopColor: "#F0F0F0",
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: "500",
            marginTop: 2,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="recipe"
          options={{
            title: "Recipes",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="search" size={size} color={color} />
            ),
          }}
        />
        {/* <Tabs.Screen
          name="grocery"
          options={{
            title: "Grocery",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="cart-outline" size={size} color={color} />
            ),
          }}
        /> */}
        <Tabs.Screen
          name="planner"
          options={{
            title: "Planner",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="calendar-outline" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person-outline" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
      <GenerateRecipeModal />
      <UpgradeModal />
    </>
  );
}
