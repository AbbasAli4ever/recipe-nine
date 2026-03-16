import { create } from "zustand";
import {
  getSubscriptionStatus,
  type PlanType,
  type SubscriptionStatus,
} from "../services/subscriptionService";

interface SubscriptionState extends SubscriptionStatus {
  upgradeModalVisible: boolean;
  upgradeModalTrigger: "credits_exhausted" | "manual";
  fetchStatus: () => Promise<void>;
  openUpgradeModal: (trigger: "credits_exhausted" | "manual") => void;
  closeUpgradeModal: () => void;
}

export const useSubscriptionStore = create<SubscriptionState>((set) => ({
  plan: "FREE" as PlanType,
  planLabel: "Free",
  creditsLimit: 3,
  creditsUsed: 0,
  creditsRemaining: 3,
  planCreditsResetAt: null,
  upgradeModalVisible: false,
  upgradeModalTrigger: "manual",

  fetchStatus: async () => {
    try {
      const status = await getSubscriptionStatus();
      set({
        plan: status.plan,
        planLabel: status.planLabel,
        creditsLimit: status.creditsLimit,
        creditsUsed: status.creditsUsed,
        creditsRemaining: status.creditsRemaining,
        planCreditsResetAt: status.planCreditsResetAt ?? null,
      });
    } catch {
      // non-critical — keep defaults
    }
  },

  openUpgradeModal: (trigger) =>
    set({ upgradeModalVisible: true, upgradeModalTrigger: trigger }),

  closeUpgradeModal: () => set({ upgradeModalVisible: false }),
}));
