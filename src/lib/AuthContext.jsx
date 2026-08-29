import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authClient } from "@/lib/authClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [authError, setAuthError] = useState(null);

  const refreshSession = useCallback(async () => {
    setIsLoadingAuth(true);
    setAuthError(null);
    try {
      const data = await authClient.session();
      setUser(data?.user || null);
      return data?.user || null;
    } catch (error) {
      if (error?.status !== 401) setAuthError(error);
      setUser(null);
      return null;
    } finally {
      setIsLoadingAuth(false);
    }
  }, []);

  useEffect(() => { refreshSession(); }, [refreshSession]);

  const signInEmail = useCallback(async (email, password) => {
    await authClient.signInEmail(email, password);
    return refreshSession();
  }, [refreshSession]);

  const signUpEmail = useCallback(async (payload) => {
    await authClient.signUpEmail(payload);
    return refreshSession();
  }, [refreshSession]);

  const signInGoogle = useCallback(async (returnTo) => {
    const result = await authClient.signInGoogle(returnTo);
    if (result?.native) return refreshSession();
    return result;
  }, [refreshSession]);

  const logout = useCallback(async () => {
    await authClient.signOut();
    setUser(null);
  }, []);

  const value = useMemo(() => ({
    user,
    isAuthenticated: Boolean(user),
    isLoadingAuth,
    authError,
    refreshSession,
    signInEmail,
    signUpEmail,
    signInGoogle,
    logout,
  }), [user, isLoadingAuth, authError, refreshSession, signInEmail, signUpEmail, signInGoogle, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
