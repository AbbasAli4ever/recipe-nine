import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";

type SkillLevel = "Easy" | "Medium" | "Expert";

type RecipeCardProps = {
  title: string;
  imageUrl?: string;
  cookingTime?: string;
  calories?: number;
  servings?: number;
  cuisine?: string;
  skillLevel?: SkillLevel;
  saved?: boolean;
  onPress?: () => void;
  onSavePress?: () => void;
};

const skillColors: Record<
  SkillLevel,
  { border: string; text: string; bg: string }
> = {
  Easy: { border: "#009F0B", text: "#009F0B", bg: "rgba(0,159,11,0.05)" },
  Medium: { border: "#F59E0B", text: "#F59E0B", bg: "rgba(245,158,11,0.05)" },
  Expert: { border: "#EF4444", text: "#EF4444", bg: "rgba(239,68,68,0.05)" },
};

export default function RecipeCard({
  title,
  imageUrl,
  cookingTime,
  calories,
  servings,
  cuisine,
  skillLevel,
  saved = false,
  onPress,
  onSavePress,
}: RecipeCardProps) {
  const skill = skillLevel ? skillColors[skillLevel] : null;

  return (
    <Pressable
      onPress={onPress}
      className="h-[246px] "
      style={{
        backgroundColor: "#fff",
        borderRadius: 16,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
      }}
    >
      {/* ── Image ───────────────────────────────────────────────────────── */}
      <View style={{ width: "100%", height: 128 }}>
        <Image
          style={{ width: "100%", height: 128 }}
          source={imageUrl ? { uri: imageUrl } : undefined}
          contentFit="cover"
        />

        {/* Heart button — top-right */}
        <Pressable
          onPress={onSavePress}
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            backgroundColor: "#fff",
            borderRadius: 20,
            width: 36,
            height: 36,
            alignItems: "center",
            justifyContent: "center",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
          }}
        >
          <Ionicons
            name={saved ? "heart" : "heart-outline"}
            size={18}
            color={saved ? "#EF4444" : "#1A1A1A"}
          />
        </Pressable>

        {/* Kcal badge — bottom-right */}
        {calories !== undefined && (
          <View
            style={{
              position: "absolute",
              bottom: 0,
              right: 0,
              backgroundColor: "#009F0B",
              borderTopLeftRadius: 10,
              paddingHorizontal: 12,
              paddingVertical: 5,
            }}
          >
            <Text
              style={{
                color: "#fff",
                fontSize: 12,
                fontWeight: "600",
              }}
            >
              {calories} Kcal
            </Text>
          </View>
        )}
      </View>

      {/* ── Card body ───────────────────────────────────────────────────── */}
      <View style={{ padding: 12, gap: 8 }}>
        {/* Title */}
        <Text
          style={{
            fontSize: 18,
            fontWeight: "400",
            fontFamily: "Inter",
            color: "#171717",
            textTransform: "capitalize",
          }}
          numberOfLines={1}
        >
          {title}
        </Text>

        {/* Tags row */}
        {(cuisine || skillLevel) && (
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            {cuisine && (
              <View
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  backgroundColor: "rgba(0,0,0,0.05)",
                  borderRadius: 4,
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    color: "#000",
                    fontFamily: "Inter",
                    lineHeight: 16,
                    textTransform: "capitalize",
                  }}
                >
                  {cuisine}
                </Text>
              </View>
            )}
            {skillLevel && skill && (
              <View
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  backgroundColor: skill.bg,
                  borderRadius: 4,
                  borderWidth: 1,
                  borderColor: skill.border,
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    color: skill.text,
                    fontFamily: "Inter",
                    lineHeight: 16,
                  }}
                >
                  {skillLevel}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Info row: outlined boxes for time + servings */}
        {(cookingTime || servings) && (
          <View style={{ flexDirection: "row", gap: 10 }}>
            {cookingTime && (
              <View
                style={{
                  flex: 1,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  borderWidth: 1,
                  borderColor: "rgba(0,0,0,0.12)",
                  borderRadius: 8,
                  paddingVertical: 8,
                }}
              >
                <Ionicons name="time-outline" size={15} color="#404040" />
                <Text
                  style={{
                    fontSize: 12,
                    color: "#171717",
                    fontFamily: "Inter",
                  }}
                >
                  {cookingTime}
                </Text>
              </View>
            )}
            {servings && (
              <View
                style={{
                  flex: 1,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  borderWidth: 1,
                  borderColor: "rgba(0,0,0,0.12)",
                  borderRadius: 8,
                  paddingVertical: 8,
                }}
              >
                <Ionicons name="people-outline" size={15} color="#404040" />
                <Text
                  style={{
                    fontSize: 12,
                    color: "#171717",
                    fontFamily: "Inter",
                  }}
                >
                  {servings} {servings === 1 ? "Serving" : "Servings"}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    </Pressable>
  );
}
