import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { Cookie, CookieJar } from "tough-cookie";

const ACCESS_TOKEN_KEY = "access_token";
const IS_DEV = process.env.EXPO_PUBLIC_DEV_MODE === "true";
// SecureStore is not available on web — fall back to AsyncStorage
const USE_ASYNC_STORAGE = IS_DEV || Platform.OS === "web";

// Internal virtual origin used as the cookie's URL context.
// This is not an actual network request — tough-cookie just needs a URL
// to associate cookies with a domain/path.
const COOKIE_ORIGIN = "http://yum.app";
const COOKIE_JAR_STORAGE_KEY = "yum_cookie_jar";
const REFRESH_COOKIE_NAME = "refresh_token";

// ── Access Token helpers (AsyncStorage in dev, SecureStore in prod) ──────────

async function setItem(key: string, value: string): Promise<void> {
  if (USE_ASYNC_STORAGE) {
    await AsyncStorage.setItem(key, value);
  } else {
    await SecureStore.setItemAsync(key, value);
  }
}

async function getItem(key: string): Promise<string | null> {
  if (USE_ASYNC_STORAGE) {
    return AsyncStorage.getItem(key);
  }
  return SecureStore.getItemAsync(key);
}

async function removeItem(key: string): Promise<void> {
  if (USE_ASYNC_STORAGE) {
    await AsyncStorage.removeItem(key);
  } else {
    await SecureStore.deleteItemAsync(key);
  }
}

// ── Access Token (persisted as fallback for session restore) ─────────────────

export const saveAccessToken = (token: string) =>
  setItem(ACCESS_TOKEN_KEY, token);
export const getAccessToken = () => getItem(ACCESS_TOKEN_KEY);
export const removeAccessToken = () => removeItem(ACCESS_TOKEN_KEY);

// ── Cookie Jar (persisted in AsyncStorage) ───────────────────────────────────
// The refresh token is stored as an HttpOnly-like cookie inside a tough-cookie
// CookieJar. The jar is serialised as JSON and persisted in AsyncStorage so it
// survives app restarts. On the wire the token is still sent via the
// Authorization header (backend expectation), but the storage layer is a proper
// cookie jar instead of a plain key-value store.

let _jar: CookieJar | null = null;

async function getCookieJar(): Promise<CookieJar> {
  if (_jar) return _jar;
  try {
    const stored = await AsyncStorage.getItem(COOKIE_JAR_STORAGE_KEY);
    if (stored) {
      _jar = await CookieJar.deserialize(JSON.parse(stored));
      return _jar;
    }
  } catch {
    // Corrupted data — start fresh
  }
  _jar = new CookieJar();
  return _jar;
}

async function persistJar(jar: CookieJar): Promise<void> {
  const serialized = await jar.serialize();
  await AsyncStorage.setItem(
    COOKIE_JAR_STORAGE_KEY,
    JSON.stringify(serialized),
  );
}

// ── Refresh Token (HttpOnly cookie via tough-cookie jar) ─────────────────────

export async function saveRefreshToken(token: string): Promise<void> {
  const jar = await getCookieJar();
  const cookie = new Cookie({
    key: REFRESH_COOKIE_NAME,
    value: token,
    domain: "yum.app",
    path: "/",
    httpOnly: true, // not accessible via JS — mirrors browser HttpOnly semantics
    secure: false, // set to true when using HTTPS in production
    sameSite: "strict",
  });
  await jar.setCookie(cookie, COOKIE_ORIGIN);
  await persistJar(jar);
}

export async function getRefreshToken(): Promise<string | null> {
  const jar = await getCookieJar();
  const cookies = await jar.getCookies(COOKIE_ORIGIN);
  return cookies.find((c) => c.key === REFRESH_COOKIE_NAME)?.value ?? null;
}

export async function removeRefreshToken(): Promise<void> {
  const jar = await getCookieJar();
  // Overwrite with an already-expired cookie — tough-cookie will evict it
  const expired = new Cookie({
    key: REFRESH_COOKIE_NAME,
    value: "",
    domain: "yum.app",
    path: "/",
    expires: new Date(0),
  });
  await jar.setCookie(expired, COOKIE_ORIGIN);
  await persistJar(jar);
}

// ── JWT helpers ─────────────────────────────────────────────────

interface JwtPayload {
  sub: number;
  email: string;
  name: string;
  profileImage?: string;
  iat: number;
  exp: number;
}

export function decodeToken(token: string): JwtPayload | null {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    return JSON.parse(jsonPayload) as JwtPayload;
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string): boolean {
  const payload = decodeToken(token);
  if (!payload) return true;
  return Date.now() >= payload.exp * 1000;
}
