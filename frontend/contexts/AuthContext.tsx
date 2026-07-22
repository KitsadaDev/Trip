"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import type { User } from "@/lib/api";
import { getUser, getToken, saveAuth, clearAuth } from "@/lib/auth";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  isLoading: true,
  login: () => {},
  logout: () => {},
  isAdmin: false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setUser(getUser());
    setToken(getToken());
    setIsLoading(false);
  }, []);

  const login = (newToken: string, newUser: User) => {
    saveAuth(newToken, newUser);
    // Also set cookie for middleware
    document.cookie = `tripstay_token=${newToken}; path=/; max-age=${7 * 24 * 3600}`;
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    clearAuth();
    document.cookie = "tripstay_token=; path=/; max-age=0";
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout, isAdmin: user?.role === "admin" }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
