import { deleteAccount, fetchMe, logout } from "@/src/services/authService";
import { getRecipe } from "@/src/services/recipeService";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useMealPlannerStore } from "@/src/store/useMealPlannerStore";
import { useSubscriptionStore } from "@/src/store/useSubscriptionStore";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({
  icon,
  iconBg,
  value,
  label,
  onPress,
}: {
  icon: React.ReactNode;
  iconBg: string;
  value: number;
  label: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      activeOpacity={onPress ? 0.7 : 1}
      onPress={onPress}
      className="flex-1 bg-white rounded-2xl py-4 items-center justify-center"
      style={{ elevation: 1 }}
    >
      <View
        className="w-12 h-12 rounded-full items-center justify-center mb-2"
        style={{ backgroundColor: iconBg }}
      >
        {icon}
      </View>
      <Text className="text-2xl font-bold text-black">{value}</Text>
      <Text className="text-sm text-gray-500 mt-0.5">{label}</Text>
    </TouchableOpacity>
  );
}

// ── Quick Access Row ─────────────────────────────────────────────────────────

function QuickAccessRow({
  icon,
  label,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.6}
      onPress={onPress}
      className="flex-row items-center py-4 px-2"
    >
      <View className="mr-4">{icon}</View>
      <Text className="flex-1 text-base text-black font-medium">{label}</Text>
      <Ionicons name="chevron-forward" size={20} color="#C0C0C0" />
    </TouchableOpacity>
  );
}

// ── Main Screen ──────────────────────────────────────────────────────────────

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const updateUser = useAuthStore((s) => s.updateUser);
  const meals = useMealPlannerStore((s) => s.meals);

  const subscription = useSubscriptionStore();

  const [recipesCount, setRecipesCount] = useState(0);
  const [favoritesCount, setFavoritesCount] = useState(0);

  const fetchStats = useCallback(async () => {
    try {
      const res = await getRecipe();
      if (res?.data && Array.isArray(res.data)) {
        setRecipesCount(res.data.length);
        setFavoritesCount(res.data.filter((r: any) => r.favorite).length);
      }
    } catch {
      // keep defaults
    }
  }, []);

  // Fetch fresh user profile (including presigned profilePic URL) on mount
  const refreshProfile = useCallback(async () => {
    try {
      const freshUser = await fetchMe();
      updateUser({
        name: freshUser.name,
        profilePic: freshUser.profilePic,
      });
    } catch {
      // non-critical — keep existing data
    }
  }, [updateUser]);

  useEffect(() => {
    fetchStats();
    refreshProfile();
    subscription.fetchStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchStats, refreshProfile]);

  const handleLogout = async () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await logout();
            setUser(null);
            router.replace("/(auth)/login");
          } catch {
            Alert.alert("Error", "Failed to log out. Please try again.");
          }
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "Are you sure you want to delete your account? All your recipes, meal plans, and data will be permanently removed. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAccount();
              await logout();
              setUser(null);
              router.replace("/(auth)/login");
            } catch {
              Alert.alert("Error", "Failed to delete account. Please try again.");
            }
          },
        },
      ],
    );
  };

  const displayName = user?.name ?? "User";
  const username = user?.email ? `@${user.email.split("@")[0]}` : "@user";

  return (
    <View className="flex-1 bg-[#009F0B]" style={{ paddingTop: insets.top }}>
      <ScrollView
        className="flex-1 bg-[#F5F5F5]"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 100 }}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled={true}
      >
        {/* ── Green Header ───────────────────────────────────────────── */}
        <View className="bg-[#009F0B] rounded-b-3xl pb-8 px-5 pt-4">
          <View className="flex-row items-center">
            {/* Avatar */}
            <View className="w-20 h-20 rounded-full bg-gray-300 border-[3px] border-white/40 items-center justify-center overflow-hidden">
              {user?.profilePic ? (
                <Image
                  source={{ uri: user.profilePic }}
                  style={{ width: "100%", height: "100%" }}
                  contentFit="cover"
                />
              ) : (
                <Ionicons name="person" size={40} color="#fff" />
              )}
            </View>
            <View className="ml-4">
              <View className="flex-row items-center gap-2">
                <Text className="text-white text-xl font-bold">
                  {displayName}
                </Text>
                <View className="bg-white/20 rounded-full px-2.5 py-0.5">
                  <Text className="text-white text-xs font-semibold">
                    {subscription.planLabel}
                  </Text>
                </View>
              </View>
              <Text className="text-white/80 text-sm">{username}</Text>
            </View>
          </View>
        </View>

        {/* ── Stats Grid ─────────────────────────────────────────────── */}
        <View className="px-4 -mt-1">
          {/* Row 1 */}
          <View className="flex-row gap-3 mt-4">
            <StatCard
              icon={
                <MaterialCommunityIcons
                  name="chef-hat"
                  size={24}
                  color="#009F0B"
                />
              }
              iconBg="#D5F5D8"
              value={recipesCount}
              label="Recipes"
              onPress={() => router.push("/(tabs)/recipe")}
            />
            <StatCard
              icon={<Ionicons name="heart" size={24} color="#E53E3E" />}
              iconBg="#FEE2E2"
              value={favoritesCount}
              label="Favorites"
              onPress={() => router.push("/(tabs)/recipe")}
            />
          </View>
          {/* Row 2 */}
          <View className="flex-row gap-3 mt-3">
            <StatCard
              icon={
                <Ionicons name="calendar-outline" size={24} color="#7C3AED" />
              }
              iconBg="#EDE9FE"
              value={meals.length}
              label="Planned Meals"
              onPress={() => router.push("/(tabs)/planner")}
            />
            {/* <StatCard
              icon={<Ionicons name="cart-outline" size={24} color="#3B82F6" />}
              iconBg="#DBEAFE"
              value={0}
              label="Grocery Items"
              onPress={() => router.push("/(tabs)/grocery")}
            /> */}
          </View>
        </View>

        {/* ── Upgrade to Pro Banner ──────────────────────────────────── */}
        {subscription.plan !== "PRO" && (
          <View className="mx-4 mt-5 bg-[#FFF5E6] rounded-2xl px-5 py-5 flex-row items-center">
            <View className="w-14 h-14 rounded-full bg-[#FF9800]/20 items-center justify-center mr-4">
              <MaterialCommunityIcons name="crown" size={28} color="#FF9800" />
            </View>
            <View className="flex-1">
              <Text className="text-lg font-bold text-black">
                Upgrade to Pro
              </Text>
              <Text className="text-sm text-gray-600 mt-1 leading-5">
                Unlock unlimited recipes, advanced AI features, and nutrition
                tracking
              </Text>
              <TouchableOpacity
                activeOpacity={0.8}
                className="bg-[#FF9800] self-start mt-3 px-6 py-2.5 rounded-xl"
                onPress={() => subscription.openUpgradeModal("manual")}
              >
                <Text className="text-white font-bold text-sm">
                  Upgrade Now
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ── Preferences Section ────────────────────────────────────── */}
        {/* <View className="mx-4 mt-5 bg-white rounded-2xl px-5 py-2">
          <TouchableOpacity
            activeOpacity={0.6}
            className="flex-row items-center py-4"
          >
            <Ionicons name="settings-outline" size={22} color="#009F0B" />
            <Text className="ml-4 text-base font-bold text-black">
              Preferences
            </Text>
          </TouchableOpacity>
          <View className="h-[1px] bg-gray-100" />
          <View className="flex-row items-center py-4">
            <Ionicons name="notifications-outline" size={22} color="#009F0B" />
            <View className="ml-4 flex-1">
              <Text className="text-base font-bold text-black">
                Notifications
              </Text>
              <Text className="text-xs text-gray-400 mt-0.5">
                Get cooking reminders
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: "#D1D5DB", true: "#009F0B" }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View> */}

        {/* ── Quick Access Section ───────────────────────────────────── */}
        <View className="mx-4 mt-5 bg-white rounded-2xl px-5 py-1">
          <Text className="text-base font-bold text-black pt-4 pb-1 px-2">
            Quick Access
          </Text>
          {/* <QuickAccessRow
            icon={
              <MaterialCommunityIcons
                name="food-apple-outline"
                size={22}
                color="#009F0B"
              />
            }
            label="My Pantry"
            onPress={() =>
              Alert.alert("My Pantry", "Pantry feature coming soon!")
            }
          /> */}
          <View className="h-[1px] bg-gray-100 mx-2" />
          <QuickAccessRow
            icon={
              <MaterialCommunityIcons
                name="pot-steam-outline"
                size={22}
                color="#009F0B"
              />
            }
            label="Cook Mode"
            onPress={() => router.push("/cook-mode")}
          />
          <View className="h-[1px] bg-gray-100 mx-2" />
          <QuickAccessRow
            icon={<Ionicons name="person-outline" size={22} color="#009F0B" />}
            label="Edit Profile"
            onPress={() => router.push("/edit-profile")}
          />
          <View className="h-[1px] bg-gray-100 mx-2" />
          <QuickAccessRow
            icon={
              <Ionicons name="lock-closed-outline" size={22} color="#009F0B" />
            }
            label="Change Password"
            onPress={() => router.push("/change-password")}
          />
          <View className="h-[1px] bg-gray-100 mx-2" />
          {/* <QuickAccessRow
            icon={<Ionicons name="globe-outline" size={22} color="#009F0B" />}
            label="Language & Region"
            onPress={() =>
              Alert.alert(
                "Language & Region",
                "Language & Region feature coming soon!",
              )
            }
          />
          <View className="h-[1px] bg-gray-100 mx-2" />
          <QuickAccessRow
            icon={
              <Ionicons name="settings-outline" size={22} color="#009F0B" />
            }
            label="App Settings"
            onPress={() =>
              Alert.alert("App Settings", "App Settings feature coming soon!")
            }
          /> */}
        </View>

        {/* ── Logout / Delete Account ────────────────────────────────── */}
        <View className="mx-4 mt-5 bg-white rounded-2xl overflow-hidden">
          <TouchableOpacity
            activeOpacity={0.6}
            onPress={handleLogout}
            className="flex-row items-center justify-center py-4 px-5"
          >
            <Ionicons name="log-out-outline" size={22} color="#EF4444" />
            <Text className="ml-3 text-base font-bold text-red-500">
              Logout
            </Text>
          </TouchableOpacity>
        </View>
        <View className="mx-4 mt-3 mb-2 bg-white rounded-2xl overflow-hidden">
          <TouchableOpacity
            activeOpacity={0.6}
            onPress={handleDeleteAccount}
            className="flex-row items-center justify-center py-4 px-5"
          >
            <Ionicons name="trash-outline" size={22} color="#EF4444" />
            <Text className="ml-3 text-base font-bold text-red-500">
              Delete Account
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
