"use client";

import {createContext,useCallback,useContext,
        useEffect,useMemo,useState,type ReactNode,} from "react";
import { ApiError } from "@/lib/api/api-client";
import { authApi } from "../services/auth-api";
import { tokenStorage } from "../lib/token-storage";
import type {LoginRequest,UserLoginResponse,} from "../types/auth";

interface AuthContextValue {
  user: UserLoginResponse | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (request: LoginRequest) => Promise<UserLoginResponse>;
  logout: () => void;
  hasRole: (role: string) => boolean;
  hasPermission: (permission: string) => boolean;
}
const AuthContext = createContext<AuthContextValue | undefined>(undefined);
interface AuthProviderProps {children: ReactNode;}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<UserLoginResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);

  const login = useCallback(
    async (request: LoginRequest): Promise<UserLoginResponse> => {
      const response = await authApi.login(request);

      if (!response.isSuccess || !response.data) {
        throw new Error(response.message || "Login failed.");
      }

      const loginData = response.data;

      tokenStorage.setToken(loginData.accessToken);
      setUser(loginData.user);

      return loginData.user;
    },
    []
  );

  const logout = useCallback(() => {
    tokenStorage.removeToken();
    setUser(null);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      const token = tokenStorage.getToken();

      if (!token) {
        if (isMounted) {
          setIsLoading(false);
        }
        return;
      }

      try {
        const response = await authApi.getCurrentUser();

        if (isMounted && response.isSuccess) {
          setUser(response.data);
        }
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          tokenStorage.removeToken();
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const hasRole = useCallback(
    (role: string): boolean => {
      return user?.roles.includes(role) ?? false;
    },
    [user]
  );

 
const hasPermission = useCallback(
  (permission: string): boolean => {
    const normalizedPermission = permission.trim().toUpperCase();

    return (
      user?.permissions.some(
        (userPermission) =>
          userPermission.trim().toUpperCase() ===
          normalizedPermission
      ) ?? false
    );
  },
  [user]
);


  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      login,
      logout,
      hasRole,
      hasPermission,
    }),
    [
      user,
      isLoading,
      login,
      logout,
      hasRole,
      hasPermission,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error(
      "`useAuth` must be used within `AuthProvider`."
    );
  }
  return context;
}
