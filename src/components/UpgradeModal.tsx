import {
  syncSubscription,
  type PaidPlan,
} from "@/src/services/subscriptionService";
import { useSubscriptionStore } from "@/src/store/useSubscriptionStore";
import Constants from "expo-constants";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Purchases, { type PurchasesPackage } from "react-native-purchases";

interface PlanMeta {
  id: PaidPlan;
  label: string;
  detail: string;
  popular?: boolean;
  pkg?: PurchasesPackage;
}

const PLAN_META: Omit<PlanMeta, "pkg">[] = [
  { id: "STARTER", label: "Starter", detail: "20 recipes / month" },
  { id: "BASIC", label: "Basic", detail: "40 recipes / month" },
  {
    id: "STANDARD",
    label: "Standard",
    detail: "80 recipes / month",
    popular: true,
  },
  { id: "PRO", label: "Pro", detail: "150 recipes / month" },
];

const GREEN = "#009F0B";
const GREEN_LIGHT = "rgba(0,159,11,0.08)";
const GREEN_BADGE = "rgba(0,159,11,0.12)";

export function UpgradeModal() {
  const { upgradeModalVisible, upgradeModalTrigger, closeUpgradeModal } =
    useSubscriptionStore();
  const fetchStatus = useSubscriptionStore((s) => s.fetchStatus);

  const [selected, setSelected] = useState<PaidPlan>("STANDARD");
  const [plans, setPlans] = useState<PlanMeta[]>(
    PLAN_META.map((p) => ({ ...p })),
  );
  const [loading, setLoading] = useState(false);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);

  // Load real packages from RevenueCat when modal becomes visible
  useEffect(() => {
    if (!upgradeModalVisible) return;
    if (Platform.OS !== "ios" && Platform.OS !== "android") return;
    if (Constants.appOwnership === "expo") return; // native store unavailable in Expo Go
    (async () => {
      try {
        const offerings = await Purchases.getOfferings();
        // Collect packages from the current offering first, then fall back to
        // all offerings so plans work whether they're set up as one offering
        // with multiple packages or as separate offerings.
        const currentPkgs = offerings.current?.availablePackages ?? [];
        const allPkgs =
          currentPkgs.length > 0
            ? currentPkgs
            : Object.values(offerings.all).flatMap(
                (o) => o.availablePackages,
              );
        setPlans(
          PLAN_META.map((p) => ({
            ...p,
            pkg: allPkgs.find((pkg) => {
              const product = pkg.product as {
                productIdentifier?: string;
                identifier?: string;
              };
              const productId = (
                product.productIdentifier ??
                product.identifier ??
                ""
              ).toLowerCase();
              // Also check the RC package identifier (e.g. "starter_monthly")
              const pkgId = pkg.identifier.toLowerCase();
              const planId = p.id.toLowerCase();
              return productId.includes(planId) || pkgId.includes(planId);
            }),
          })),
        );
      } catch (e) {
        console.error("Failed to load RC offerings:", e);
      }
    })();
  }, [upgradeModalVisible]);

  const handleContinue = async () => {
    const selectedPlan = plans.find((p) => p.id === selected);
    if (!selectedPlan?.pkg) return;
    if (Constants.appOwnership === "expo") return; // native store unavailable in Expo Go

    setPurchaseError(null);
    setLoading(true);
    try {
      // 1. Trigger native purchase sheet (StoreKit / Google Play)
      await Purchases.purchasePackage(selectedPlan.pkg);

      // 2. Sync to backend; backend resolves purchased entitlements from RC
      await syncSubscription();

      // 3. Refresh local subscription state
      await fetchStatus();

      closeUpgradeModal();
    } catch (e: any) {
      // User cancelled the purchase — not an error
      if (!e.userCancelled) {
        console.error("Purchase error:", e);
        setPurchaseError(
          e?.message ??
            "Unable to complete your purchase right now. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelected("STANDARD");
    setLoading(false);
    setPurchaseError(null);
    closeUpgradeModal();
  };

  const selectedMeta = plans.find((p) => p.id === selected)!;

  return (
    <Modal
      visible={upgradeModalVisible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      {/* Backdrop */}
      <Pressable style={styles.overlay} onPress={handleClose}>
        {/* Sheet — stop touch propagation so tapping inside doesn't close */}
        <Pressable style={styles.sheet} onPress={() => {}}>
          {/* Close */}
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={handleClose}
            activeOpacity={0.6}
          >
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>

          {/* Icon + Headline */}
          <View style={styles.headerRow}>
            <View style={styles.iconWrap}>
              <Text style={styles.icon}>{"🍴"}</Text>
            </View>
            <View style={styles.headerText}>
              <Text style={styles.headline}>Unlock More Recipes</Text>
              {upgradeModalTrigger === "credits_exhausted" && (
                <Text style={styles.subtitle}>
                  You&apos;ve used all your free credits. Choose a plan to keep
                  cooking.
                </Text>
              )}
            </View>
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Plan cards */}
          <ScrollView
            style={styles.plansScroll}
            contentContainerStyle={styles.plansContainer}
            showsVerticalScrollIndicator={false}
          >
            {plans.map((plan) => {
              const isSelected = selected === plan.id;
              return (
                <TouchableOpacity
                  key={plan.id}
                  style={[styles.card, isSelected && styles.cardActive]}
                  onPress={() => setSelected(plan.id)}
                  activeOpacity={0.7}
                >
                  {plan.popular && (
                    <View style={styles.popularBadge}>
                      <Text style={styles.popularText}>
                        {"⭐"} MOST POPULAR
                      </Text>
                    </View>
                  )}
                  <View style={styles.cardRow}>
                    <View style={styles.cardLeft}>
                      {/* Selection indicator */}
                      <View
                        style={[styles.radio, isSelected && styles.radioActive]}
                      >
                        {isSelected && <View style={styles.radioDot} />}
                      </View>
                      <View>
                        <Text
                          style={[
                            styles.planName,
                            isSelected && styles.planNameActive,
                          ]}
                        >
                          {plan.label}
                        </Text>
                        <Text style={styles.planDetail}>{plan.detail}</Text>
                      </View>
                    </View>
                    <Text
                      style={[styles.price, isSelected && styles.priceActive]}
                    >
                      {plan.pkg?.product.priceString ?? "\u2014"}
                      {"\n"}
                      <Text style={styles.priceSuffix}>/ mo</Text>
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* CTA */}
          <TouchableOpacity
            style={[
              styles.ctaButton,
              (!selectedMeta?.pkg || loading) && styles.ctaDisabled,
            ]}
            onPress={handleContinue}
            disabled={loading || !selectedMeta?.pkg}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.ctaText}>
                Continue with {selectedMeta?.label ?? "Plan"} {"\u2192"}
              </Text>
            )}
          </TouchableOpacity>

          {purchaseError ? (
            <Text style={styles.errorText}>{purchaseError}</Text>
          ) : null}

          {/* Dismiss */}
          <TouchableOpacity
            onPress={handleClose}
            style={styles.dismissBtn}
            activeOpacity={0.6}
          >
            <Text style={styles.dismissText}>Maybe later</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 36,
    maxHeight: "88%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 12,
  },
  closeBtn: {
    alignSelf: "flex-end",
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F5F5F5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  closeText: {
    color: "#9E9E9E",
    fontSize: 14,
    fontWeight: "600",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 20,
    gap: 14,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: GREEN_BADGE,
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    fontSize: 26,
  },
  headerText: {
    flex: 1,
  },
  headline: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1A1A1A",
    marginBottom: 4,
    fontFamily: "Inter",
  },
  subtitle: {
    fontSize: 13,
    color: "#9E9E9E",
    lineHeight: 18,
    fontFamily: "Inter",
  },
  divider: {
    height: 1,
    backgroundColor: "#F0F0F0",
    marginBottom: 16,
  },
  plansScroll: {
    flexGrow: 0,
  },
  plansContainer: {
    gap: 10,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#F5F4F5",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1.5,
    borderColor: "#EBEBEB",
  },
  cardActive: {
    backgroundColor: GREEN_LIGHT,
    borderColor: GREEN,
  },
  popularBadge: {
    backgroundColor: GREEN_BADGE,
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 10,
  },
  popularText: {
    color: GREEN,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
    fontFamily: "Inter",
  },
  cardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#D4D4D4",
    alignItems: "center",
    justifyContent: "center",
  },
  radioActive: {
    borderColor: GREEN,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: GREEN,
  },
  planName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1A1A1A",
    fontFamily: "Inter",
  },
  planNameActive: {
    color: GREEN,
  },
  planDetail: {
    fontSize: 12,
    color: "#9E9E9E",
    marginTop: 1,
    fontFamily: "Inter",
  },
  price: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1A1A1A",
    textAlign: "right",
    fontFamily: "Inter",
  },
  priceActive: {
    color: GREEN,
  },
  priceSuffix: {
    fontSize: 11,
    fontWeight: "400",
    color: "#9E9E9E",
  },
  ctaButton: {
    backgroundColor: GREEN,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 12,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  ctaDisabled: {
    opacity: 0.45,
    shadowOpacity: 0,
    elevation: 0,
  },
  ctaText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    fontFamily: "Inter",
  },
  errorText: {
    color: "#B42318",
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
    textAlign: "center",
    fontFamily: "Inter",
  },
  dismissBtn: {
    alignItems: "center",
    paddingVertical: 4,
  },
  dismissText: {
    color: "#9E9E9E",
    fontSize: 14,
    fontFamily: "Inter",
  },
});
