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
  profilePic?: string | null;
  emailVerified?: boolean;
}

interface AuthResponse {
  access_token: string;
  refresh_token?: string;
}

function userFromToken(token: string): User | null {
  const payload = decodeToken(token);
  if (!payload) return null;
  return {
    id: payload.sub,
    email: payload.email,
    name: payload.name,
    profilePic: payload.profileImage ?? null,
  };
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

/**
 * Fetch the current user profile (GET /user/me).
 * Returns fresh data including a presigned profilePic URL.
 */
export const fetchMe = async (): Promise<User> => {
  const { data } = await api.get<{
    id: number;
    name: string;
    email: string;
    profilePic: string | null;
    emailVerified: boolean;
  }>("/user/me");
  return {
    id: data.id,
    name: data.name,
    email: data.email,
    profilePic: data.profilePic ?? null,
    emailVerified: data.emailVerified,
  };
};

export const verifyEmail = async (token: string): Promise<void> => {
  await api.post("/auth/verify-email", { token });
};

export const forgotPassword = async (email: string): Promise<void> => {
  await api.post("/auth/forgot-password", { email });
};

export const resetPassword = async (
  token: string,
  newPassword: string,
): Promise<void> => {
  await api.post("/auth/reset-password", { token, newPassword });
};

export const changePassword = async (
  currentPassword: string,
  newPassword: string,
): Promise<void> => {
  await api.patch("/user/change-password", { currentPassword, newPassword });
};

export const deleteAccount = async (): Promise<void> => {
  await api.delete("/user/account");
};

/**
 * Update the user's profile (PATCH /user/updateProfile).
 * Sends multipart/form-data with an optional newName and/or image file.
 * Returns the updated user with a fresh presigned profilePic URL.
 */
export const updateProfile = async ({
  newName,
  imageUri,
}: {
  newName?: string;
  imageUri?: string;
}): Promise<User> => {
  const formData = new FormData();

  if (newName) {
    formData.append("newName", newName);
  }

  if (imageUri) {
    const filename = imageUri.split("/").pop() ?? "profile.jpg";
    const ext = filename.split(".").pop()?.toLowerCase();
    const mimeType =
      ext === "png"
        ? "image/png"
        : ext === "webp"
          ? "image/webp"
          : "image/jpeg";
    formData.append("image", {
      uri: imageUri,
      name: filename,
      type: mimeType,
    } as unknown as Blob);
  }

  const { data } = await api.patch<{
    id: number;
    name: string;
    email: string;
    profilePic: string | null;
  }>("/user/updateProfile", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return {
    id: data.id,
    name: data.name,
    email: data.email,
    profilePic: data.profilePic ?? null,
  };
};
