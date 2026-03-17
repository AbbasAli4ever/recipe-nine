import { login } from "@/src/services/authService";
import { useAuthStore } from "@/src/store/useAuthStore";
import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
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

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getApiErrorMessage = (error: any): string => {
  const status = error?.response?.status ?? error?.status;
  const message = error?.response?.data?.message ?? error?.message;

  if (status === 401) return "Invalid email or password. Please try again.";
  if (status === 403)
    return message || "Access denied. Your account may be restricted.";
  if (status === 429)
    return "Too many failed attempts. Please try again later.";
  if (message) return message;
  return "Something went wrong. Please try again.";
};

export default function LoginScreen() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [apiError, setApiError] = useState("");

  const validate = () => {
    let valid = true;
    setEmailError("");
    setPasswordError("");
    setApiError("");

    if (!email.trim()) {
      setEmailError("Email is required");
      valid = false;
    } else if (!EMAIL_REGEX.test(email.trim())) {
      setEmailError("Enter a valid email address");
      valid = false;
    }

    if (!password) {
      setPasswordError("Password is required");
      valid = false;
    } else if (password.length < 8) {
      setPasswordError("Password must be at least 8 characters");
      valid = false;
    }

    return valid;
  };

  const handleLogin = async () => {
    Keyboard.dismiss();
    if (!validate()) return;
    try {
      const user = await login(email, password);
      setUser(user);
      router.replace("/");
    } catch (e: any) {
      console.log(e);
      setApiError(getApiErrorMessage(e));
    }
  };

  const insets = useSafeAreaInsets();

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
          <View className="gap-2">
            <Text className="text-[24px] text-[#0A0A0A] leading-[28px] font-normal font-inter">
              Welcome Back 👋
            </Text>
            <Text className=" font-inter">Sign in to your account</Text>
          </View>
          <View className="gap-4">
            <View className="gap-1">
              <Text className="font-medium font-inter text-[16px] leading-[140%]">
                Email
              </Text>
              <TextInput
                value={email}
                onChangeText={(t) => {
                  setEmail(t);
                  setEmailError("");
                }}
                placeholder="Enter your email"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                className={`bg-white h-[50px] px-4 rounded-lg border font-normal font-inter text-[16px] leading-[150%] ${
                  emailError ? "border-red-500" : "border-gray-200"
                }`}
              />
              {emailError ? (
                <Text className="text-red-500 text-[12px] font-inter mt-0.5">
                  {emailError}
                </Text>
              ) : null}
            </View>
            <View className="gap-1">
              <Text className="font-medium font-inter text-[16px] leading-[140%]">
                Password
              </Text>
              <View className="relative">
                <TextInput
                  value={password}
                  onChangeText={(t) => {
                    setPassword(t);
                    setPasswordError("");
                  }}
                  placeholder="Enter your password"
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
              <Pressable onPress={() => router.push("/(auth)/forgot-password")}>
                <Text className="text-right font-medium font-inter text-[16px] leading-[140%]">
                  Forgot Password?
                </Text>
              </Pressable>
            </View>
          </View>
          {apiError ? (
            <View className="bg-red-50 border border-red-300 rounded-lg px-4 py-3">
              <Text className="text-red-600 text-[13px] font-inter">
                {apiError}
              </Text>
            </View>
          ) : null}
          <View>
            <Pressable
              onPress={handleLogin}
              className="bg-[#009F0B] items-center py-3.5 rounded-lg"
            >
              <Text className="text-white font-medium font-inter text-[16px]">
                Continue
              </Text>
            </Pressable>
          </View>
          <View className="flex-row justify-center items-center gap-1 mt-4 mb-8">
            <Text className="text-[#575757] font-inter text-[16px]">
              Create An Account
            </Text>
            <Link href="/(auth)/signup" asChild>
              <Pressable>
                <Text className="text-[#009F0B] font-medium text-[16px] font-inter">
                  Sign Up
                </Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
