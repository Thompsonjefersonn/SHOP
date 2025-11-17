"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export interface User {
  id: string;
  email?: string;
  name?: string;
  role: "customer" | "admin";
  raw?: any;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  loginLocal: (tokens: {
    idToken?: string;
    id_token?: string;
    accessToken?: string;
    access_token?: string;
    refreshToken?: string;
    refresh_token?: string;
  }) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function decodeJwt(token: string): any | null {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
  } catch {
    return null;
  }
}

function parseIdToken(idToken: string | null): User | null {
  if (!idToken) return null;
  const payload = decodeJwt(idToken);
  if (!payload) return null;
  const groups: string[] = payload["cognito:groups"] ?? [];
  return {
    id: payload.sub,
    email: payload.email ?? payload.username,
    name: payload.name ?? payload["cognito:username"] ?? undefined,
    role: groups.includes("admin") ? "admin" : "customer",
    raw: payload,
  };
}

function loadStoredTokens() {
  const idToken = localStorage.getItem("idToken") ?? localStorage.getItem("id_token");
  const accessToken = localStorage.getItem("accessToken") ?? localStorage.getItem("access_token");
  const refreshToken = localStorage.getItem("refreshToken") ?? localStorage.getItem("refresh_token");
  return { idToken, accessToken, refreshToken };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const { idToken } = loadStoredTokens();
      if (idToken) {
        const parsed = parseIdToken(idToken);
        if (parsed) setUser(parsed);
      }
    } catch (e) {
      console.error("auth bootstrap failed", e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loginLocal = (tokens: {
    idToken?: string;
    id_token?: string;
    accessToken?: string;
    access_token?: string;
    refreshToken?: string;
    refresh_token?: string;
  }) => {
    const idT = tokens.idToken ?? tokens.id_token;
    const accessT = tokens.accessToken ?? tokens.access_token;
    const refreshT = tokens.refreshToken ?? tokens.refresh_token;

    if (idT) {
      // persist both forms so older code and new code both work
      localStorage.setItem("idToken", idT);
      localStorage.setItem("id_token", idT);
    }
    if (accessT) {
      localStorage.setItem("accessToken", accessT);
      localStorage.setItem("access_token", accessT);
    }
    if (refreshT) {
      localStorage.setItem("refreshToken", refreshT);
      localStorage.setItem("refresh_token", refreshT);
    }

    const parsed = parseIdToken(idT ?? null);
    if (parsed) setUser(parsed);
  };

  const logout = () => {
    localStorage.removeItem("idToken");
    localStorage.removeItem("id_token");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("access_token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("refresh_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, loginLocal, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
