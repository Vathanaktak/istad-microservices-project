import axios, { type AxiosInstance } from "axios";
import { env } from "@/config/env";
import { OAUTH_CONFIG } from "@/lib/constants";

function readAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(OAUTH_CONFIG.storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { accessToken?: string };
    return parsed.accessToken || null;
  } catch {
    return null;
  }
}

function createApiClient(baseURL: string): AxiosInstance {
  const instance = axios.create({
    baseURL,
    timeout: 15000,
    headers: {
      "Content-Type": "application/json",
    },
  });

  instance.interceptors.request.use((config) => {
    // Do not overwrite an explicit Authorization header (e.g. invalid token demo)
    if (!config.headers.Authorization) {
      const token = readAccessToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  });

  return instance;
}

export const iamApi = createApiClient(env.iamUrl);
export const productApi = createApiClient(env.productServiceUrl);
export const customerApi = createApiClient(env.customerServiceUrl);
export const orderApi = createApiClient(env.orderServiceUrl);
export const paymentApi = createApiClient(env.paymentServiceUrl);
