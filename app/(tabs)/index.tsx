import { ScalePressable } from "@/src/components/ScalePressable";
import { useRecipeStore } from "@/src/store/useRecipeStore";
import { useSubscriptionStore } from "@/src/store/useSubscriptionStore";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH * 0.85;

const SUGGESTIONS = [
  {
    id: "1",
    text: "You have chicken and rice in your pantry. Try making ",
    bold: "Chicken Biryani",
  },
  {
    id: "2",
    text: "You have pasta and tomatoes. Try making ",
    bold: "Pasta Arrabbiata",
  },
  {
    id: "3",
    text: "You have eggs and bread. Try making ",
    bold: "French Toast",
  },
];

const POPULAR_RECIPES = [
  {
    id: "1",
    title: "Chicken Tikka Masala",
    image:
      "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=300&fit=crop",
  },
  {
    id: "2",
    title: "Pad Thai",
    image:
      "https://images.unsplash.com/photo-1559314809-0d155014e29e?w=400&h=300&fit=crop",
  },
  {
    id: "3",
    title: "Butter Chicken",
    image:
      "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=300&fit=crop",
  },
  {
    id: "4",
    title: "Beef Tacos",
    image:
      "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400&h=300&fit=crop",
  },
  {
    id: "5",
    title: "Margherita Pizza",
    image:
      "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=400&h=300&fit=crop",
  },
];

function SparkleIcon() {
  return (
    <View className="bg-[#009F0B] w-[56px] h-[56px] rounded-full items-center justify-center">
      <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
        <Path
          d="M12 2L13.09 8.26L18 6L14.74 10.91L21 12L14.74 13.09L18 18L13.09 15.74L12 22L10.91 15.74L6 18L9.26 13.09L3 12L9.26 10.91L6 6L10.91 8.26L12 2Z"
          fill="white"
        />
      </Svg>
    </View>
  );
}

export default function HomeScreen() {
  const [activeSlide, setActiveSlide] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const { openGenerateModal } = useRecipeStore();
  const insets = useSafeAreaInsets();

  const creditsRemaining = useSubscriptionStore((s) => s.creditsRemaining);
  const creditsLimit = useSubscriptionStore((s) => s.creditsLimit);
  const plan = useSubscriptionStore((s) => s.plan);
  const fetchStatus = useSubscriptionStore((s) => s.fetchStatus);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / CARD_WIDTH);
    setActiveSlide(index);
  };

  return (
    <View className="flex-1 bg-[#F5F5F5]" style={{ paddingTop: insets.top }}>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {/* Header */}
        <View className="px-5 pb-4 pt-3">
          <Text className="text-[20px] font-bold font-inter text-[#1A1A1A]">
            Welcome back! 👋
          </Text>
          <Text className="text-[14px] font-inter text-[#6B6B6B]">
            Let&apos;s cook something amazing today
          </Text>
        </View>

        {/* AI Recipe Generator Card */}
        <View className="mx-5 mt-2 bg-[#E8F5E9] rounded-2xl items-center py-6 px-5">
          <SparkleIcon />
          <Text className="text-[22px] font-bold font-inter text-[#1A1A1A] mt-3">
            AI Recipe Generator
          </Text>
          <Text className="text-[14px] font-inter text-[#6B6B6B] mt-1">
            Tell us what you want to cook
          </Text>
          <ScalePressable
            onPress={openGenerateModal}
            className="bg-[#009F0B] flex-row items-center gap-2 mt-4 px-6 py-3 rounded-full"
          >
            <Ionicons name="add" size={18} color="white" />
            <Text className="text-white font-medium font-inter text-[15px]">
              Generate Recipe
            </Text>
          </ScalePressable>
          <View className="flex-row items-center gap-1.5 mt-3">
            <Ionicons name="flash" size={14} color="#009F0B" />
            <Text className="text-[13px] font-inter text-[#009F0B] font-medium">
              {plan === "FREE"
                ? `${creditsRemaining} / ${creditsLimit} free credits`
                : `${creditsRemaining} / ${creditsLimit} credits left`}
            </Text>
          </View>
        </View>

        {/* Expiring Soon Card */}
        {/* <View className="mx-5 mt-4 bg-white rounded-2xl px-5 py-4 flex-row items-center justify-between">
        <View>
          <Text className="text-[16px] font-semibold font-inter text-[#1A1A1A]">
            Chicken Breast
          </Text>
          <View className="flex-row items-center gap-1.5 mt-1">
            <MaterialCommunityIcons
              name="alert-circle-outline"
              size={16}
              color="#E53935"
            />
            <Text className="text-[#E53935] text-[13px] font-medium font-inter">
              Expiring Soon
            </Text>
          </View>
        </View>
        <Text className="text-[14px] font-inter text-[#6B6B6B]">3 days</Text>
      </View> */}

        {/* Smart Suggestions Carousel */}
        <View className="mt-4">
          <FlatList
            ref={flatListRef}
            data={SUGGESTIONS}
            horizontal
            pagingEnabled={false}
            snapToInterval={CARD_WIDTH + 12}
            decelerationRate="fast"
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20 }}
            onScroll={onScroll}
            scrollEventThrottle={16}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View
                style={{ width: CARD_WIDTH, marginRight: 12 }}
                className="bg-[#2D2D2D] rounded-2xl px-5 py-5"
              >
                <View className="flex-row items-center gap-2 mb-3">
                  <MaterialCommunityIcons
                    name="lightbulb-on-outline"
                    size={22}
                    color="white"
                  />
                  <Text className="text-white text-[18px] font-bold font-inter">
                    Smart Suggestions
                  </Text>
                </View>
                <View className="bg-[#3D3D3D] rounded-xl px-4 py-3">
                  <Text className="text-[#D4D4D4] text-[14px] font-inter leading-[22px]">
                    {item.text}
                    <Text className="text-white font-bold">{item.bold}</Text>!
                  </Text>
                </View>
                <ScalePressable
                  onPress={openGenerateModal}
                  className="bg-[#4D4D4D] self-start mt-3 px-4 py-2.5 rounded-lg"
                >
                  <Text className="text-white text-[14px] font-inter font-medium">
                    Generate Recipe
                  </Text>
                </ScalePressable>
              </View>
            )}
          />
          {/* Dots */}
          <View className="flex-row items-center justify-center gap-1.5 mt-3">
            {SUGGESTIONS.map((_, i) => (
              <View
                key={i}
                className={`h-[6px] rounded-full ${
                  i === activeSlide
                    ? "bg-[#2D2D2D] w-[18px]"
                    : "bg-[#C4C4C4] w-[6px]"
                }`}
              />
            ))}
          </View>
        </View>

        {/* Popular Recipes */}
        {/* <View className="mt-5 px-5 pb-8">
          <Text className="text-[20px] font-bold font-inter text-[#1A1A1A] mb-3">
            Popular Recipes
          </Text>
          <FlatList
            data={POPULAR_RECIPES}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <ScalePressable
                style={{ width: (SCREEN_WIDTH - 52) / 2, marginRight: 12 }}
                className="rounded-2xl overflow-hidden bg-white"
              >
                <Image
                  source={{ uri: item.image }}
                  style={{ width: "100%", height: 140 }}
                  contentFit="cover"
                />
                <View className="px-3 py-2.5">
                  <Text
                    className="text-[14px] font-bold font-inter text-[#1A1A1A]"
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                </View>
              </ScalePressable>
            )}
          />
        </View> */}
      </ScrollView>
    </View>
  );
}
