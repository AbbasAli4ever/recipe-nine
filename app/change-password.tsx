import { changePassword, logout } from "@/src/services/authService";
import { useAuthStore } from "@/src/store/useAuthStore";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ChangePasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const setUser = useAuthStore((s) => s.setUser);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [currentError, setCurrentError] = useState("");
  const [newError, setNewError] = useState("");
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const validate = () => {
    let valid = true;
    setCurrentError("");
    setNewError("");
    if (!currentPassword) {
      setCurrentError("Current password is required");
      valid = false;
    }
    if (!newPassword) {
      setNewError("New password is required");
      valid = false;
    } else if (newPassword.length < 8) {
      setNewError("Password must be at least 8 characters");
      valid = false;
    }
    return valid;
  };

  const handleChange = async () => {
    Keyboard.dismiss();
    if (!validate()) return;
    setLoading(true);
    setApiError("");
    try {
      await changePassword(currentPassword, newPassword);
      await logout();
      setUser(null);
      router.replace("/(auth)/login");
    } catch (e: any) {
      const status = e?.response?.status ?? e?.status;
      const message = e?.response?.data?.message ?? e?.message;
      if (status === 403) {
        setApiError(message || "Current password is incorrect.");
      } else if (status === 400) {
        setApiError(message || "Invalid input. Please check your details.");
      } else {
        setApiError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-[#F5F5F5]"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ paddingTop: insets.top }}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="w-[85%] flex-1 justify-center gap-4 mx-auto py-16">
          <Pressable onPress={() => router.back()} className="mb-2">
            <Ionicons name="arrow-back" size={24} color="#0A0A0A" />
          </Pressable>
          <View className="gap-2">
            <Text className="text-[24px] text-[#0A0A0A] leading-[28px] font-normal font-inter">
              Change Password
            </Text>
          </View>
          <View className="gap-4">
            <View className="gap-1">
              <Text className="font-medium font-inter text-[16px] leading-[140%]">
                Current Password
              </Text>
              <View className="relative">
                <TextInput
                  value={currentPassword}
                  onChangeText={(t) => {
                    setCurrentPassword(t);
                    setCurrentError("");
                  }}
                  placeholder="Enter current password"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry={!showCurrent}
                  className={`bg-white h-[50px] px-4 pr-12 rounded-lg border font-normal font-inter text-[16px] leading-[150%] ${
                    currentError ? "border-red-500" : "border-gray-200"
                  }`}
                />
                <Pressable
                  onPress={() => setShowCurrent(!showCurrent)}
                  className="absolute right-4 top-0 h-[50px] justify-center"
                >
                  <Ionicons
                    name={showCurrent ? "eye-off-outline" : "eye-outline"}
                    size={22}
                    color="#9CA3AF"
                  />
                </Pressable>
              </View>
              {currentError ? (
                <Text className="text-red-500 text-[12px] font-inter mt-0.5">
                  {currentError}
                </Text>
              ) : null}
            </View>
            <View className="gap-1">
              <Text className="font-medium font-inter text-[16px] leading-[140%]">
                New Password
              </Text>
              <View className="relative">
                <TextInput
                  value={newPassword}
                  onChangeText={(t) => {
                    setNewPassword(t);
                    setNewError("");
                  }}
                  placeholder="Enter new password"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry={!showNew}
                  className={`bg-white h-[50px] px-4 pr-12 rounded-lg border font-normal font-inter text-[16px] leading-[150%] ${
                    newError ? "border-red-500" : "border-gray-200"
                  }`}
                />
                <Pressable
                  onPress={() => setShowNew(!showNew)}
                  className="absolute right-4 top-0 h-[50px] justify-center"
                >
                  <Ionicons
                    name={showNew ? "eye-off-outline" : "eye-outline"}
                    size={22}
                    color="#9CA3AF"
                  />
                </Pressable>
              </View>
              {newError ? (
                <Text className="text-red-500 text-[12px] font-inter mt-0.5">
                  {newError}
                </Text>
              ) : null}
            </View>
          </View>
          {apiError ? (
            <View className="bg-red-50 border border-red-300 rounded-lg px-4 py-3">
              <Text className="text-red-600 text-[13px] font-inter">
                {apiError}
              </Text>
            </View>
          ) : null}
          <Pressable
            onPress={handleChange}
            disabled={loading}
            className="bg-[#009F0B] items-center py-3.5 rounded-lg"
          >
            <Text className="text-white font-medium font-inter text-[16px]">
              {loading ? "Updating..." : "Update Password"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
