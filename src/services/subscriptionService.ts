import api from "../api/client";

export type PlanType = "FREE" | "STARTER" | "BASIC" | "STANDARD" | "PRO";

export interface SubscriptionStatus {
  plan: PlanType;
  planLabel: string;
  creditsLimit: number;
  creditsUsed: number;
  creditsRemaining: number;
  planCreditsResetAt?: string | null;
}

export async function getSubscriptionStatus(): Promise<SubscriptionStatus> {
  const res = await api.get("/subscription/status");
  return res.data.data;
}

export type PaidPlan = "STARTER" | "BASIC" | "STANDARD" | "PRO";

/** Sync subscription to backend immediately after a successful RC purchase.
 * Backend resolves purchased entitlements from RevenueCat.
 * Plan is optional and only used as a hint for backward compatibility.
 */
export async function syncSubscription(plan?: PaidPlan): Promise<void> {
  if (plan) {
    await api.post("/subscription/sync", { plan });
    return;
  }

  await api.post("/subscription/sync");
}
