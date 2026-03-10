import { updateProfile } from "@/src/services/authService";
import { useAuthStore } from "@/src/store/useAuthStore";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function EditProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);

  const [name, setName] = useState(user?.name ?? "");
  const [localImage, setLocalImage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showPhotoSheet, setShowPhotoSheet] = useState(false);

  const currentAvatar = localImage ?? user?.profilePic ?? null;

  const pickImage = async () => {
    setShowPhotoSheet(false);
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission required",
        "Please allow access to your photo library to change your profile picture.",
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setLocalImage(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    setShowPhotoSheet(false);
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission required",
        "Please allow camera access to take a profile photo.",
      );
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setLocalImage(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      Alert.alert("Validation Error", "Name cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      const updatedUser = await updateProfile({
        newName: trimmedName,
        imageUri: localImage ?? undefined,
      });

      updateUser({
        name: updatedUser.name,
        profilePic: updatedUser.profilePic,
      });

      setLocalImage(null);
      Alert.alert("Success", "Profile updated successfully.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (err: any) {
      const status = err?.response?.status;
      let message =
        err?.response?.data?.message ??
        err?.message ??
        "Failed to update profile.";
      if (status === 422)
        message =
          "Image too large or invalid type. Max 5 MB, JPEG/PNG/WebP only.";
      Alert.alert("Error", message);
    } finally {
      setSaving(false);
    }
  };

  const hasChanges = name.trim() !== (user?.name ?? "") || localImage !== null;

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-[#F5F5F5]"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* ── Header ─────────────────────────────────────────────── */}
      <View
        className="bg-[#009F0B] px-5 pb-8 rounded-b-3xl"
        style={{ paddingTop: insets.top + 12 }}
      >
        <View className="flex-row items-center justify-between">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.back()}
            className="w-9 h-9 rounded-full bg-white/20 items-center justify-center"
          >
            <Ionicons name="chevron-back" size={22} color="#fff" />
          </TouchableOpacity>
          <Text className="text-white text-lg font-bold">Edit Profile</Text>
          <TouchableOpacity
            activeOpacity={hasChanges ? 0.7 : 1}
            onPress={hasChanges && !saving ? handleSave : undefined}
            className="px-4 py-1.5 rounded-xl"
            style={{
              backgroundColor: hasChanges
                ? "rgba(255,255,255,0.25)"
                : "rgba(255,255,255,0.1)",
            }}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text
                className="text-white font-bold text-sm"
                style={{ opacity: hasChanges ? 1 : 0.45 }}
              >
                Save
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* ── Avatar ─────────────────────────────────────────── */}
        <View className="items-center mt-6">
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setShowPhotoSheet(true)}
            className="relative"
          >
            <View className="w-24 h-24 rounded-full border-[3px] border-white/50 overflow-hidden bg-white/20 items-center justify-center">
              {currentAvatar ? (
                <Image
                  source={{ uri: currentAvatar }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              ) : (
                <Ionicons name="person" size={46} color="#fff" />
              )}
            </View>
            {/* Camera badge */}
            <View
              className="absolute bottom-0.5 right-0.5 w-8 h-8 rounded-full bg-white items-center justify-center"
              style={{
                elevation: 3,
                shadowColor: "#000",
                shadowOpacity: 0.15,
                shadowRadius: 4,
                shadowOffset: { width: 0, height: 2 },
              }}
            >
              <Ionicons name="camera" size={15} color="#009F0B" />
            </View>
          </TouchableOpacity>
          <Text className="text-white/75 text-xs mt-2.5 font-medium">
            Tap photo to change
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* ── Name Field ─────────────────────────────────────────── */}
        <View className="mx-4 mt-6 bg-white rounded-2xl px-5 pt-3 pb-4">
          <Text className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1.5">
            Display Name
          </Text>
          <View className="flex-row items-center border-b border-gray-100 pb-2">
            <Ionicons
              name="person-outline"
              size={18}
              color="#009F0B"
              style={{ marginRight: 10 }}
            />
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Enter your name"
              placeholderTextColor="#C1C7D0"
              autoCapitalize="words"
              returnKeyType="done"
              className="flex-1 text-base text-black font-medium"
              style={{ paddingVertical: 4 }}
            />
          </View>
        </View>

        {/* ── Read-only Email ─────────────────────────────────────── */}
        <View className="mx-4 mt-3 bg-white rounded-2xl px-5 pt-3 pb-4">
          <Text className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1.5">
            Email
          </Text>
          <View className="flex-row items-center pb-1">
            <Ionicons
              name="mail-outline"
              size={18}
              color="#C1C7D0"
              style={{ marginRight: 10 }}
            />
            <Text className="flex-1 text-base text-gray-400 font-medium">
              {user?.email ?? "—"}
            </Text>
            <Ionicons name="lock-closed-outline" size={14} color="#D1D5DB" />
          </View>
          <Text className="text-xs text-gray-300 mt-1.5 ml-7">
            Email address cannot be changed
          </Text>
        </View>

        {/* ── Save Button ────────────────────────────────────────── */}
        <TouchableOpacity
          activeOpacity={hasChanges ? 0.8 : 1}
          onPress={hasChanges && !saving ? handleSave : undefined}
          className="mx-4 mt-6 rounded-2xl py-4 items-center justify-center"
          style={{ backgroundColor: hasChanges ? "#009F0B" : "#E5E7EB" }}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text
              className="font-bold text-base"
              style={{ color: hasChanges ? "#fff" : "#9CA3AF" }}
            >
              Save Changes
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* ── Photo Picker Bottom Sheet ──────────────────────────── */}
      <Modal
        visible={showPhotoSheet}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setShowPhotoSheet(false)}
      >
        <Pressable
          className="flex-1 bg-black/40"
          onPress={() => setShowPhotoSheet(false)}
        >
          <View className="flex-1" />
          <Pressable onPress={() => {}}>
            <View
              className="bg-white rounded-t-3xl px-5 pt-3"
              style={{ paddingBottom: insets.bottom + 16 }}
            >
              {/* Drag handle */}
              <View className="w-10 h-1 rounded-full bg-gray-200 self-center mb-5" />

              <Text className="text-base font-bold text-black text-center mb-5">
                Change Profile Photo
              </Text>

              {/* Take Photo */}
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={takePhoto}
                className="flex-row items-center bg-[#F0FBF0] rounded-2xl px-5 py-4 mb-3"
              >
                <View className="w-11 h-11 rounded-full bg-[#009F0B]/15 items-center justify-center mr-4">
                  <Ionicons name="camera" size={22} color="#009F0B" />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-bold text-black">
                    Take Photo
                  </Text>
                  <Text className="text-xs text-gray-400 mt-0.5">
                    Use your camera
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#C0C0C0" />
              </TouchableOpacity>

              {/* Choose from Library */}
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={pickImage}
                className="flex-row items-center bg-[#F0FBF0] rounded-2xl px-5 py-4 mb-5"
              >
                <View className="w-11 h-11 rounded-full bg-[#009F0B]/15 items-center justify-center mr-4">
                  <Ionicons name="image-outline" size={22} color="#009F0B" />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-bold text-black">
                    Choose from Library
                  </Text>
                  <Text className="text-xs text-gray-400 mt-0.5">
                    Browse your photos
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#C0C0C0" />
              </TouchableOpacity>

              {/* Cancel */}
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setShowPhotoSheet(false)}
                className="items-center py-3.5 rounded-2xl bg-gray-100"
              >
                <Text className="text-base font-bold text-gray-500">
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
}
