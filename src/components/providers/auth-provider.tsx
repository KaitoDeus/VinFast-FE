"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  api,
  clearAuthSession,
  getAccessToken,
  saveAuthSession,
  USER_STORAGE_KEY,
} from "@/lib/api/client";
import { disconnectStomp } from "@/lib/api/stomp";
import { LoginResponse, RegisterResponse, UserSummary } from "@/lib/api/types";

interface AuthContextValue {
  user: UserSummary | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (identifier: string, password: string, rememberMe?: boolean) => Promise<UserSummary>;
  register: (fullName: string, email: string, password: string) => Promise<RegisterResponse>;
  logout: () => Promise<void>;
  refreshUser: (updated?: UserSummary) => Promise<void>;
  hasRole: (...roles: string[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredUser(): UserSummary | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UserSummary) : null;
  } catch {
    return null;
  }
}

function isJwtExpired(token: string): boolean {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return true;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))) as { exp?: number };
    if (!payload.exp) return false;
    return Date.now() >= payload.exp * 1000 - 5000;
  } catch {
    return true;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function hydrateSession() {
      const token = getAccessToken();
      const cached = readStoredUser();

      if (!token || isJwtExpired(token)) {
        if (token) clearAuthSession();
        if (active) {
          setUser(null);
          setIsLoading(false);
        }
        return;
      }

      if (cached && active) {
        setUser(cached);
      }

      try {
        const profile = await api.get<UserSummary>("/auth/me");
        if (!active) return;
        setUser(profile);
        window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(profile));
      } catch {
        if (!active) return;
        clearAuthSession();
        setUser(null);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void hydrateSession();

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (identifier: string, password: string, rememberMe = true) => {
    const res = await api.post<LoginResponse>(
      "/auth/login",
      {
        username: identifier,
        email: identifier.includes("@") ? identifier : undefined,
        password,
        rememberMe,
      },
      { skipAuth: true }
    );
    saveAuthSession(res);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (fullName: string, email: string, password: string) => {
    return api.post<RegisterResponse>(
      "/auth/register",
      { fullName, email, password },
      { skipAuth: true }
    );
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Clear local session regardless of server logout result
    } finally {
      disconnectStomp();
      clearAuthSession();
      setUser(null);
    }
  }, []);

  const refreshUser = useCallback(async (updated?: UserSummary) => {
    const profile = updated ?? (await api.get<UserSummary>("/auth/me"));
    setUser(profile);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(profile));
    }
  }, []);

  const hasRole = useCallback(
    (...allowed: string[]) => {
      if (!user) return false;
      const normalized = new Set(
        [user.role, ...(user.roles || [])]
          .filter(Boolean)
          .map((r) => r.replace(/^ROLE_/, "").toUpperCase())
      );
      if (normalized.has("ADMIN") || normalized.has("SUPER_ADMIN")) return true;
      return allowed.some((r) => normalized.has(r.replace(/^ROLE_/, "").toUpperCase()));
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
        logout,
        refreshUser,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
