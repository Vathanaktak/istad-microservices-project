"use client";

import { useAuthStore } from "@/stores/auth-store";
import { startOAuthLogin, performLogout } from "../services/auth-service";

export function useAuth() {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const hydrated = useAuthStore((s) => s.hydrated);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  return {
    user,
    accessToken,
    hydrated,
    isAuthenticated: Boolean(user && accessToken),
    login: (returnTo?: string) => startOAuthLogin(returnTo),
    logout: () => {
      clearAuth();
      performLogout();
    },
  };
}
