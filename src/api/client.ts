import axios from "axios";
import Constants from "expo-constants";
import {
  getRefreshToken,
  removeRefreshToken,
  saveAccessToken,
  saveRefreshToken,
} from "../utils/tokenStorage";

function getBaseUrl(): string {
  const devMode = process.env.EXPO_PUBLIC_DEV_MODE === "true";
  if (devMode) {
    const devPort = process.env.EXPO_PUBLIC_DEV_MODE_PORT || "3000";
    const hostUri = Constants.expoConfig?.hostUri;
    if (hostUri) {
      const host = hostUri.split(":")[0];
      return `http://${host}:${devPort}`;
    }
    return `http://localhost:${devPort}`;
  }
  const prodUrl = process.env.EXPO_PUBLIC_API_URL;
  if (!prodUrl) throw new Error("EXPO_PUBLIC_API_URL is not set");
  return prodUrl;
}

const BASE_URL = getBaseUrl();

declare global {
  var accessToken: string | null;
}

global.accessToken = null;

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

// Attach access token to every request (skip if Authorization already set, e.g. refresh)
api.interceptors.request.use((config) => {
  if (!config.headers.Authorization) {
    const token = global.accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Auth endpoints that should never trigger a token refresh
const AUTH_ROUTES = [
  "/auth/signin",
  "/auth/signup",
  "/auth/refresh",
  "/auth/oauth/google",
  "/auth/oauth/apple",
];

// Intercept 403 credit-exhausted responses and trigger upgrade modal
let _openUpgradeModal:
  | ((trigger: "credits_exhausted" | "manual") => void)
  | null = null;

export function registerUpgradeModalOpener(
  fn: (trigger: "credits_exhausted" | "manual") => void,
) {
  _openUpgradeModal = fn;
}

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const method = err.config?.method?.toUpperCase() ?? "?";
    const url = err.config?.url ?? "?";
    const status = err.response?.status;
    const data = err.response?.data;

    if (status) {
      console.error(`[API] ${method} ${url} → ${status}`, data ?? "");
    } else {
      // Network error, timeout, etc.
      console.error(
        `[API] ${method} ${url} → ${err.code ?? "NETWORK_ERROR"}`,
        err.message,
      );
    }

    if (status === 403) {
      const msg: string = data?.message ?? "";
      if (msg.toLowerCase().includes("credit") && _openUpgradeModal) {
        _openUpgradeModal("credits_exhausted");
      }
    }
    return Promise.reject(err);
  },
);

// Auto-refresh on 401 (skip for auth routes)
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const originalRequest = err.config;
    const url = originalRequest?.url || "";

    // Don't retry auth endpoints — a 401 there means bad credentials, not expired token
    if (AUTH_ROUTES.some((route) => url.includes(route))) {
      return Promise.reject(err);
    }

    if (err.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const refreshToken = await getRefreshToken();
      if (!refreshToken) {
        // No refresh token — force logout
        global.accessToken = null;
        await removeRefreshToken();
        return Promise.reject(err);
      }

      try {
        const { data } = await axios.post(
          `${BASE_URL}/auth/refresh`,
          {},
          { headers: { Authorization: `Bearer ${refreshToken}` } },
        );

        global.accessToken = data.access_token;
        await saveAccessToken(data.access_token);

        if (data.refresh_token) {
          await saveRefreshToken(data.refresh_token);
        }

        originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
        return api(originalRequest);
      } catch {
        // Refresh failed — force logout
        global.accessToken = null;
        await removeRefreshToken();
        return Promise.reject(err);
      }
    }

    return Promise.reject(err);
  },
);

export default api;
