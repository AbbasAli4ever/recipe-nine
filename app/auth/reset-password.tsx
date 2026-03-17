import { resetPassword } from "@/src/services/authService";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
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

export default function ResetPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { token } = useLocalSearchParams<{ token: string }>();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = () => {
    let valid = true;
    setPasswordError("");
    setConfirmError("");
    if (!newPassword) {
      setPasswordError("Password is required");
      valid = false;
    } else if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters");
      valid = false;
    }
    if (!confirmPassword) {
      setConfirmError("Please confirm your password");
      valid = false;
    } else if (newPassword !== confirmPassword) {
      setConfirmError("Passwords do not match");
      valid = false;
    }
    return valid;
  };

  const handleReset = async () => {
    Keyboard.dismiss();
    if (!validate()) return;
    if (!token) {
      setApiError(
        "Invalid or missing reset token. Please use the link from your email.",
      );
      return;
    }
    setLoading(true);
    setApiError("");
    try {
      await resetPassword(token, newPassword);
      setSuccess(true);
    } catch (e: any) {
      const status = e?.response?.status ?? e?.status;
      const message = e?.response?.data?.message ?? e?.message;
      if (status === 400) {
        setApiError(message || "Invalid or expired reset token.");
      } else if (status === 429) {
        setApiError("Too many attempts. Please wait a moment and try again.");
      } else {
        setApiError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <View className="flex-1 bg-[#F5F5F5]" style={{ paddingTop: insets.top }}>
        <View className="w-[85%] flex-1 justify-center gap-4 mx-auto">
          <View className="gap-2">
            <Text className="text-[24px] text-[#0A0A0A] leading-[28px] font-normal font-inter">
              Password Reset!
            </Text>
            <Text className="font-inter text-gray-600">
              Your password has been reset successfully. Please sign in with
              your new password.
            </Text>
          </View>
          <Pressable
            onPress={() => router.replace("/(auth)/login")}
            className="bg-[#009F0B] items-center py-3.5 rounded-lg"
          >
            <Text className="text-white font-medium font-inter text-[16px]">
              Sign In
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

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
              Reset Password
            </Text>
            <Text className="font-inter text-gray-600">
              Enter your new password below.
            </Text>
          </View>
          <View className="gap-4">
            <View className="gap-1">
              <Text className="font-medium font-inter text-[16px] leading-[140%]">
                New Password
              </Text>
              <View className="relative">
                <TextInput
                  value={newPassword}
                  onChangeText={(t) => {
                    setNewPassword(t);
                    setPasswordError("");
                  }}
                  placeholder="Enter new password"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry={!showPassword}
                  className={`bg-white h-[50px] px-4 pr-12 rounded-lg border font-normal font-inter text-[16px] leading-[150%] ${
                    passwordError ? "border-red-500" : "border-gray-200"
                  }`}
                />
                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-0 h-[50px] justify-center"
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={22}
                    color="#9CA3AF"
                  />
                </Pressable>
              </View>
              {passwordError ? (
                <Text className="text-red-500 text-[12px] font-inter mt-0.5">
                  {passwordError}
                </Text>
              ) : null}
            </View>
            <View className="gap-1">
              <Text className="font-medium font-inter text-[16px] leading-[140%]">
                Confirm Password
              </Text>
              <TextInput
                value={confirmPassword}
                onChangeText={(t) => {
                  setConfirmPassword(t);
                  setConfirmError("");
                }}
                placeholder="Confirm new password"
                placeholderTextColor="#9CA3AF"
                secureTextEntry={!showPassword}
                className={`bg-white h-[50px] px-4 rounded-lg border font-normal font-inter text-[16px] leading-[150%] ${
                  confirmError ? "border-red-500" : "border-gray-200"
                }`}
              />
              {confirmError ? (
                <Text className="text-red-500 text-[12px] font-inter mt-0.5">
                  {confirmError}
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
            onPress={handleReset}
            disabled={loading}
            className="bg-[#009F0B] items-center py-3.5 rounded-lg"
          >
            <Text className="text-white font-medium font-inter text-[16px]">
              {loading ? "Resetting..." : "Reset Password"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
