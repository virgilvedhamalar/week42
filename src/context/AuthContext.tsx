import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { User, DbStatus } from "../types";
import { apiService } from "../lib/api";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  dbStatus: DbStatus | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshDbStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [dbStatus, setDbStatus] = useState<DbStatus | null>(null);

  // Initialize and check token
  useEffect(() => {
    async function initializeAuth() {
      const token = localStorage.getItem("token");
      try {
        // Fetch DB status regardless of auth state
        const dbState = await apiService.getDbStatus();
        setDbStatus(dbState);

        if (token) {
          const profile = await apiService.getProfile();
          setUser(profile);
        }
      } catch (error) {
        console.warn("Auth initialization failed or token expired:", error);
        apiService.logout();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    initializeAuth();
  }, []);

  const refreshDbStatus = async () => {
    try {
      const dbState = await apiService.getDbStatus();
      setDbStatus(dbState);
    } catch (error) {
      console.error("Failed to refresh DB status:", error);
    }
  };

  const login = async (email: string, password: string) => {
    const data = await apiService.login({ email, password });
    setUser(data.user);
    await refreshDbStatus();
  };

  const register = async (name: string, email: string, password: string) => {
    const data = await apiService.register({ name, email, password });
    setUser(data.user);
    await refreshDbStatus();
  };

  const logout = () => {
    apiService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        dbStatus,
        login,
        register,
        logout,
        refreshDbStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
