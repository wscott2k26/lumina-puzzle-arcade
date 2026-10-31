// @ts-nocheck
import { apiUrl, isNativeApp, WEB_APP_ORIGIN } from "@/lib/api";
import { nativeGoogleIdToken } from "@/lib/nativeRuntime";

function absolute(path = "/") {
  const safe = String(path || "/");
  const sameOriginPath = safe.startsWith("/") && !safe.startsWith("//") ? safe : "/";
  return `${isNativeApp() ? WEB_APP_ORIGIN : window.location.origin}${sameOriginPath}`;
}

async function request(path, options = {}) {
  const response = await fetch(apiUrl(`/api/auth${path}`), {
    credentials: "include",
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });
  const text = await response.text();
  let data = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = { message: text }; }
  }
  if (!response.ok) {
    const error = new Error(data?.message || data?.error || `Authentication failed (${response.status})`);
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

export const authClient = {
  async session() {
    const data = await request("/get-session");
    const user = data?.user || data?.session?.user || null;
    return user ? { user, session: data?.session || data } : null;
  },

  async signInEmail(email, password) {
    return request("/sign-in/email", {
      method: "POST",
      body: JSON.stringify({ email, password, rememberMe: true }),
    });
  },

  async signUpEmail({ name, email, password }) {
    return request("/sign-up/email", {
      method: "POST",
      body: JSON.stringify({ name, email, password, callbackURL: absolute("/") }),
    });
  },

  async signInGoogle(returnTo = "/") {
    if (isNativeApp()) {
      const token = await nativeGoogleIdToken();
      await request("/sign-in/social", {
        method: "POST",
        body: JSON.stringify({
          provider: "google",
          idToken: { token },
        }),
      });
      return { native: true };
    }

    const callbackURL = absolute(returnTo);
    const data = await request("/sign-in/social", {
      method: "POST",
      body: JSON.stringify({
        provider: "google",
        callbackURL,
        errorCallbackURL: absolute(`/login?authError=google`),
        newUserCallbackURL: callbackURL,
        disableRedirect: true,
      }),
    });
    const target = data?.url || data?.redirectURL || data?.redirectUrl;
    if (!target) throw new Error("Google sign-in did not return a redirect URL");
    window.location.assign(target);
    return { native: false };
  },

  async signOut() {
    try { await request("/sign-out", { method: "POST", body: JSON.stringify({}) }); }
    catch { /* local UI still clears even if network sign-out fails */ }
  },

  async requestPasswordReset(email) {
    return request("/request-password-reset", {
      method: "POST",
      body: JSON.stringify({ email, redirectTo: absolute("/reset-password") }),
    });
  },

  async resetPassword(token, newPassword) {
    return request("/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, newPassword }),
    });
  },
};
