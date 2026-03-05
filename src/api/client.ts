import axios from "axios";
import Constants from "expo-constants";
import {
  getRefreshToken,
  removeRefreshToken,
  saveAccessToken,
  saveRefreshToken,
} from "../utils/tokenStorage";

/**
 * Resolve the API base URL dynamically.
 *
 * - On a physical device the Expo Metro bundler URI (e.g. "192.168.1.5:8081")
 *   is available via Constants.expoConfig.hostUri. We strip the port and
 *   replace it with the backend port so the device can reach the dev machine.
 * - On the web browser / simulator, localhost works fine as a fallback.
 * - In production, replace the fallback with your real API URL or read it
 *   from process.env.EXPO_PUBLIC_API_URL.
 */
function getBaseUrl(): string {
  // 1. Allow explicit override via EXPO_PUBLIC_API_URL (app.json extra or env)
  const explicit =
    process.env.EXPO_PUBLIC_API_URL ||
    Constants.expoConfig?.extra?.EXPO_PUBLIC_API_URL;
  if (explicit) return explicit;

  // 2. Try debuggerHost from the manifest (older/newer SDKs expose it)
  // debuggerHost looks like "192.168.1.5:8081" in many setups
  // Use it when available because it's more reliable on physical devices.
  // @ts-ignore
  const debuggerHost =
    (Constants.manifest && (Constants.manifest as any).debuggerHost) ||
    (Constants.manifest2 && (Constants.manifest2 as any).debuggerHost);
  if (debuggerHost) {
    const host = String(debuggerHost).split(":")[0];
    const url = `http://${host}:3000`;
    console.warn("Resolved API base URL (from debuggerHost):", url);
    return url;
  }

  // 3. Fall back to expoConfig.hostUri when present
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = String(hostUri).split(":")[0];
    const url = `http://${host}:3000`;
    console.warn("Resolved API base URL (from hostUri):", url);
    return url;
  }

  // 4. Final fallback: localhost (works on simulators and web)
  const fallback = "http://localhost:3000";
  console.warn("Resolved API base URL (fallback):", fallback);
  return fallback;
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
