import { useAuthStore } from "@/src/store/useAuthStore";
import { useRouter } from "expo-router";
import { Alert, Text, TouchableOpacity, View } from "react-native";
import { logout } from "../../src/services/authService";

export default function ProfileScreen() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);

  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
      router.replace("/(auth)/login");
    } catch (error) {
      Alert.alert("Error", "Failed to log out. Please try again.");
    }
  };

  return (
    <View className="flex-1 items-center justify-center bg-[#F5F5F5]">
      <Text className="text-xl font-bold font-inter">Profile</Text>

      <TouchableOpacity
        onPress={handleLogout}
        className="mt-8 bg-red-500 px-8 py-3 rounded-full"
      >
        <Text className="text-white font-bold text-base">Logout</Text>
      </TouchableOpacity>
    </View>
  );
}
