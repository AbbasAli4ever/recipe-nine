import { forgotPassword } from "@/src/services/authService";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [apiError, setApiError] = useState("");

  const validate = () => {
    setEmailError("");
    if (!email.trim()) {
      setEmailError("Email is required");
      return false;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setEmailError("Enter a valid email address");
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    Keyboard.dismiss();
    if (!validate()) return;
    setLoading(true);
    setApiError("");
    try {
      await forgotPassword(email.trim());
      setSubmitted(true);
    } catch (e: any) {
      const status = e?.response?.status ?? e?.status;
      if (status === 429) {
        setApiError("Too many attempts. Please wait a moment and try again.");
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
      <View className="w-[85%] flex-1 justify-center gap-4 mx-auto py-16">
        <Pressable onPress={() => router.back()} className="mb-2">
          <Ionicons name="arrow-back" size={24} color="#0A0A0A" />
        </Pressable>

        {submitted ? (
          <View className="gap-4">
            <View className="gap-2">
              <Text className="text-[24px] text-[#0A0A0A] leading-[28px] font-normal font-inter">
                Check Your Inbox
              </Text>
              <Text className="font-inter text-gray-600 leading-relaxed">
                If an account exists for {email}, you'll receive a password
                reset link shortly.
              </Text>
            </View>
            <Pressable
              onPress={() => router.back()}
              className="bg-[#009F0B] items-center py-3.5 rounded-lg mt-2"
            >
              <Text className="text-white font-medium font-inter text-[16px]">
                Back to Sign In
              </Text>
            </Pressable>
          </View>
        ) : (
          <View className="gap-4">
            <View className="gap-2">
              <Text className="text-[24px] text-[#0A0A0A] leading-[28px] font-normal font-inter">
                Forgot Password?
              </Text>
              <Text className="font-inter text-gray-600">
                Enter your email address and we'll send you a reset link.
              </Text>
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
            {apiError ? (
              <View className="bg-red-50 border border-red-300 rounded-lg px-4 py-3">
                <Text className="text-red-600 text-[13px] font-inter">
                  {apiError}
                </Text>
              </View>
            ) : null}
            <Pressable
              onPress={handleSubmit}
              disabled={loading}
              className="bg-[#009F0B] items-center py-3.5 rounded-lg"
            >
              <Text className="text-white font-medium font-inter text-[16px]">
                {loading ? "Sending..." : "Send Reset Link"}
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
