import { signup } from "@/src/services/authService";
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

  if (status === 409) return "An account with this email already exists.";
  if (status === 400)
    return message || "Invalid input. Please check your details.";
  if (status === 429) return "Too many attempts. Please try again later.";
  if (message) return message;
  return "Something went wrong. Please try again.";
};

export default function SignupScreen() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [apiError, setApiError] = useState("");

  const validate = () => {
    let valid = true;
    setNameError("");
    setEmailError("");
    setPasswordError("");
    setApiError("");

    if (!name.trim()) {
      setNameError("Full name is required");
      valid = false;
    } else if (name.trim().length < 2) {
      setNameError("Name must be at least 2 characters");
      valid = false;
    }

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

  const handleSignup = async () => {
    Keyboard.dismiss();
    if (!validate()) return;
    try {
      const user = await signup(email, password, name);
      console.log("User created:", user);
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
              Sign Up
            </Text>
            <Text className="font-inter">Register and eat</Text>
          </View>
          <View className="gap-4">
            <View className="gap-1">
              <Text className="font-medium font-inter text-[16px] leading-[140%]">
                Full Name
              </Text>
              <TextInput
                value={name}
                onChangeText={(t) => {
                  setName(t);
                  setNameError("");
                }}
                placeholder="Enter your name"
                placeholderTextColor="#9CA3AF"
                autoCapitalize="words"
                className={`bg-white h-[50px] px-4 rounded-lg border font-normal font-inter text-[16px] leading-[150%] ${
                  nameError ? "border-red-500" : "border-gray-200"
                }`}
              />
              {nameError ? (
                <Text className="text-red-500 text-[12px] font-inter mt-0.5">
                  {nameError}
                </Text>
              ) : null}
            </View>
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
                  placeholder="Type your password"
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
              onPress={handleSignup}
              className="bg-[#009F0B] items-center py-3.5 rounded-lg"
            >
              <Text className="text-white font-medium font-inter text-[16px]">
                Continue
              </Text>
            </Pressable>
          </View>
          <View className="flex-row justify-center items-center gap-1 mt-4 mb-8">
            <Text className="text-[#575757] font-inter text-[16px]">
              Already have an account?
            </Text>
            <Link href="/(auth)/login" asChild>
              <Pressable>
                <Text className="text-[#009F0B] font-medium text-[16px] font-inter">
                  Login
                </Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
