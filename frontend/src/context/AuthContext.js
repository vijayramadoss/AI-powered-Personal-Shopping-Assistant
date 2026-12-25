"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authApi } from "@/lib/api";

const AuthContext = createContext(null);

// status is "loading", "ready" or "error". user is null when logged out.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");

  // The browser cannot read the httpOnly cookie, so ask the backend who we are.
  const loadUser = useCallback(async () => {
    try {
      const data = await authApi.getCurrentUser();
      setUser(data.user);
      setStatus("ready");
    } catch (error) {
      setUser(null);
      // 401 only means "not logged in". Anything else is a real problem.
      setStatus(error.status === 401 ? "ready" : "error");
    }
  }, []);

  useEffect(() => {
    // State is only set after the request finishes, not during the effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadUser();
  }, [loadUser]);

  function retry() {
    setStatus("loading");
    loadUser();
  }

  async function login(details) {
    const data = await authApi.login(details);
    setUser(data.user);
    setStatus("ready");
  }

  async function register(details) {
    const data = await authApi.register(details);
    setUser(data.user);
    setStatus("ready");
  }

  async function logout() {
    await authApi.logout();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, status, login, register, logout, retry }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
