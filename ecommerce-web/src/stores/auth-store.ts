"use client";

import { create } from "zustand";
import { OAUTH_CONFIG } from "@/lib/constants";
import { decodeJwtPayload } from "@/lib/utils";

export interface AuthUserClaims {
  sub: string;
  username: string;
  email?: string;
  givenName?: string;
  familyName?: string;
  roles: string[];
  exp?: number;
}

interface AuthState {
  accessToken: string | null;
  idToken: string | null;
  user: AuthUserClaims | null;
  hydrated: boolean;
  hydrate: () => void;
  setTokens: (accessToken: string, idToken?: string | null) => void;
  clearAuth: () => void;
}

function parseClaims(accessToken: string, idToken?: string | null): AuthUserClaims | null {
  const accessClaims = decodeJwtPayload(accessToken);
  if (!accessClaims || typeof accessClaims.sub !== "string") return null;
  const idClaims = idToken ? decodeJwtPayload(idToken) : null;

  const username =
    (typeof accessClaims.username === "string" && accessClaims.username) ||
    (idClaims && typeof idClaims.preferred_username === "string" && idClaims.preferred_username) ||
    accessClaims.sub;

  return {
    sub: accessClaims.sub,
    username,
    email:
      (typeof accessClaims.email === "string" ? accessClaims.email : undefined) ??
      (idClaims && typeof idClaims.email === "string" ? idClaims.email : undefined),
    givenName:
      (typeof accessClaims.given_name === "string" ? accessClaims.given_name : undefined) ??
      (idClaims && typeof idClaims.given_name === "string" ? idClaims.given_name : undefined),
    familyName:
      (typeof accessClaims.family_name === "string" ? accessClaims.family_name : undefined) ??
      (idClaims && typeof idClaims.family_name === "string" ? idClaims.family_name : undefined),
    roles: Array.isArray(accessClaims.roles)
      ? accessClaims.roles.filter((r): r is string => typeof r === "string")
      : [],
    exp: typeof accessClaims.exp === "number" ? accessClaims.exp : undefined,
  };
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  idToken: null,
  user: null,
  hydrated: false,

  hydrate: () => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.sessionStorage.getItem(OAUTH_CONFIG.storageKey);
      if (!raw) {
        set({ accessToken: null, idToken: null, user: null, hydrated: true });
        return;
      }
      const parsed = JSON.parse(raw) as { accessToken?: string; idToken?: string | null };
      if (!parsed.accessToken) {
        set({ accessToken: null, idToken: null, user: null, hydrated: true });
        return;
      }
      const claims = parseClaims(parsed.accessToken, parsed.idToken);
      if (!claims || (claims.exp && claims.exp * 1000 <= Date.now())) {
        window.sessionStorage.removeItem(OAUTH_CONFIG.storageKey);
        set({ accessToken: null, idToken: null, user: null, hydrated: true });
        return;
      }
      set({
        accessToken: parsed.accessToken,
        idToken: parsed.idToken ?? null,
        user: claims,
        hydrated: true,
      });
    } catch {
      set({ accessToken: null, idToken: null, user: null, hydrated: true });
    }
  },

  setTokens: (accessToken, idToken = null) => {
    const claims = parseClaims(accessToken, idToken);
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(
        OAUTH_CONFIG.storageKey,
        JSON.stringify({ accessToken, idToken })
      );
    }
    set({ accessToken, idToken, user: claims, hydrated: true });
  },

  clearAuth: () => {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(OAUTH_CONFIG.storageKey);
      window.sessionStorage.removeItem(OAUTH_CONFIG.pkceFlowKey);
    }
    set({ accessToken: null, idToken: null, user: null, hydrated: true });
  },
}));
