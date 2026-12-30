import { env } from "@/config/env";

export const APP_NAME = "ISTAD Shop";

export const OAUTH_CONFIG = {
  issuer: env.iamUrl,
  clientId: env.oauthClientId,
  redirectUri: `${env.appUrl}/auth/callback`,
  scopes: "openid profile email phone address",
  storageKey: "istad.ecommerce.auth",
  pkceFlowKey: "istad.ecommerce.pkce",
} as const;

export const CART_STORAGE_KEY = "istad.ecommerce.cart";
export const LAST_ORDER_STORAGE_KEY = "istad.ecommerce.last_order";
export const LAST_PAYMENT_STORAGE_KEY = "istad.ecommerce.last_payment";
