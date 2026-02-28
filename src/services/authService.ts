import api from "../api/client";
import {
  decodeToken,
  getAccessToken,
  getRefreshToken,
  isTokenExpired,
  removeAccessToken,
  removeRefreshToken,
  saveAccessToken,
  saveRefreshToken,
} from "../utils/tokenStorage";

export interface User {
  id: number;
  email: string;
  name: string;
}

interface AuthResponse {
  access_token: string;
  refresh_token?: string;
}

function userFromToken(token: string): User | null {
  const payload = decodeToken(token);
  if (!payload) return null;
  return { id: payload.sub, email: payload.email, name: payload.name };
}

async function handleAuthResponse(data: AuthResponse): Promise<User> {
  global.accessToken = data.access_token;
  await saveAccessToken(data.access_token);
  if (data.refresh_token) {
    await saveRefreshToken(data.refresh_token);
  }
  const user = userFromToken(data.access_token);
  if (!user) throw { status: 0, message: "Invalid token received" };
  return user;
}

export const signup = async (
  email: string,
  password: string,
  name: string,
): Promise<User> => {
  const { data } = await api.post<AuthResponse>("/auth/signup", {
    email,
    password,
    name,
  });
  return handleAuthResponse(data);
};

export const login = async (email: string, password: string): Promise<User> => {
  const { data } = await api.post<AuthResponse>("/auth/signin", {
    email,
    password,
  });
  return handleAuthResponse(data);
};

export const logout = async (): Promise<void> => {
  try {
    await api.post("/auth/logout");
  } catch {
    // Ignore — clear tokens regardless
  }
  global.accessToken = null;
  await removeAccessToken();
  await removeRefreshToken();
};

/** Restores user session on app init.
 *  1. Try refresh token (if backend supports it)
 *  2. Fall back to stored access token (if still valid)
 */
export const restoreUser = async (): Promise<User | null> => {
  // Strategy 1: Use refresh token if available and not expired
  const refreshToken = await getRefreshToken();
  if (refreshToken && !isTokenExpired(refreshToken)) {
    try {
      const { data } = await api.post<AuthResponse>(
        "/auth/refresh",
        {},
        { headers: { Authorization: `Bearer ${refreshToken}` } },
      );

      global.accessToken = data.access_token;
      await saveAccessToken(data.access_token);

      if (data.refresh_token) {
        await saveRefreshToken(data.refresh_token);
      }

      return userFromToken(data.access_token);
    } catch {
      // Refresh failed — fall through to access token check
      await removeRefreshToken();
    }
  }

  // Strategy 2: Use stored access token if still valid
  const accessToken = await getAccessToken();
  if (accessToken && !isTokenExpired(accessToken)) {
    global.accessToken = accessToken;
    return userFromToken(accessToken);
  }

  // No valid session
  global.accessToken = null;
  await removeAccessToken();
  return null;
};
