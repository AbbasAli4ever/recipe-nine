## ✅ 2. Frontend Setup (React Native)

### Install Dependencies

```bash
npm install @react-native-google-signin/google-signin react-native-apple-authentication axios
```

### Google Sign-In

```ts
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import api from "./api";

GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });

async function signInWithGoogle() {
  await GoogleSignin.hasPlayServices();
  const userInfo = await GoogleSignin.signIn();
  const { idToken } = userInfo;

  // Send idToken to backend
  const tokens = await api.post("/auth/oauth/google", { idToken });

  // Store tokens (access in memory, refresh in cookie)
  global.accessToken = tokens.data.access_token;
  await CookieManager.set("https://your-api.com", {
    name: "refresh_token",
    value: tokens.data.refresh_token,
    path: "/",
    secure: true,
    httpOnly: true,
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  });
}
```

### Apple Sign-In

```ts
import * as AppleAuthentication from "expo-apple-authentication";
import api from "./api";

async function signInWithApple() {
  const credential = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
  });

  const identityToken = credential.identityToken;

  // Send identityToken to backend
  const tokens = await api.post("/auth/oauth/apple", { identityToken });

  global.accessToken = tokens.data.access_token;
  await CookieManager.set("https://your-api.com", {
    name: "refresh_token",
    value: tokens.data.refresh_token,
    path: "/",
    secure: true,
    httpOnly: true,
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  });
}
```

---

## ✅ 3. Key Best Practices

- Access token → **memory only**
- Refresh token → **HTTP-only cookie**
- Handle token rotation on backend
- OAuth token verification → always done server-side
- Logout → remove refresh token cookie + backend invalidation

---

## 🔄 4. Flow Summary

```
Frontend (Google/Apple) → get OAuth token/idToken
Send to backend /auth/oauth/google or /auth/oauth/apple
Backend verifies token → find/create user → generate access + refresh tokens
Store access token in memory, refresh token in cookie
Use Axios interceptor to refresh access token when needed
Logout → call /auth/logout → clear cookie + memory
```
