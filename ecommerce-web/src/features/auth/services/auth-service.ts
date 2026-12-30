import { iamApi } from "@/lib/axios";
import { OAUTH_CONFIG } from "@/lib/constants";
import type { PkceFlowState, RegisterPayload, TokenResponse } from "../types";

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function randomUrlSafeString(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  window.crypto.getRandomValues(bytes);
  return base64UrlEncode(bytes);
}

async function sha256Base64Url(plain: string): Promise<string> {
  const data = new TextEncoder().encode(plain);
  const digest = await window.crypto.subtle.digest("SHA-256", data);
  return base64UrlEncode(new Uint8Array(digest));
}

export async function startOAuthLogin(returnTo = "/"): Promise<void> {
  if (typeof window === "undefined") return;
  const verifier = randomUrlSafeString(48);
  const challenge = await sha256Base64Url(verifier);
  const state = randomUrlSafeString(24);

  const flow: PkceFlowState = { state, verifier, returnTo };
  window.sessionStorage.setItem(OAUTH_CONFIG.pkceFlowKey, JSON.stringify(flow));

  const params = new URLSearchParams({
    response_type: "code",
    client_id: OAUTH_CONFIG.clientId,
    redirect_uri: OAUTH_CONFIG.redirectUri,
    scope: OAUTH_CONFIG.scopes,
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
  });

  window.location.assign(`${OAUTH_CONFIG.issuer}/oauth2/authorize?${params.toString()}`);
}

export async function exchangeAuthorizationCode(
  code: string,
  returnedState: string | null
): Promise<{ tokens: TokenResponse; returnTo: string }> {
  const rawFlow = window.sessionStorage.getItem(OAUTH_CONFIG.pkceFlowKey);
  if (!rawFlow) {
    throw new Error("OAuth login session expired. Please try signing in again.");
  }
  const flow = JSON.parse(rawFlow) as PkceFlowState;
  window.sessionStorage.removeItem(OAUTH_CONFIG.pkceFlowKey);

  if (!returnedState || returnedState !== flow.state) {
    throw new Error("OAuth state mismatch. Please retry login.");
  }

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: OAUTH_CONFIG.clientId,
    redirect_uri: OAUTH_CONFIG.redirectUri,
    code,
    code_verifier: flow.verifier,
  });

  const response = await fetch(`${OAUTH_CONFIG.issuer}/oauth2/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Token exchange failed (HTTP ${response.status}): ${errText}`);
  }

  const tokens = (await response.json()) as TokenResponse;
  return { tokens, returnTo: flow.returnTo || "/" };
}

export async function registerIamUser(payload: RegisterPayload) {
  const { data } = await iamApi.post("/api/auth/register", {
    ...payload,
    locale: payload.locale || "en",
  });
  return data;
}

export function performLogout() {
  if (typeof window === "undefined") return;
  window.location.assign("/");
}
