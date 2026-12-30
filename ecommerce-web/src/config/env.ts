const gatewayUrl = process.env.NEXT_PUBLIC_GATEWAY_URL || "http://localhost:9095";

export const env = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001",
  gatewayUrl,
  iamUrl: process.env.NEXT_PUBLIC_IAM_URL || "http://localhost:9000",
  oauthClientId: process.env.NEXT_PUBLIC_OAUTH_CLIENT_ID || "front-bff-client",
  productServiceUrl: process.env.NEXT_PUBLIC_PRODUCT_SERVICE_URL || gatewayUrl,
  customerServiceUrl: process.env.NEXT_PUBLIC_CUSTOMER_SERVICE_URL || gatewayUrl,
  orderServiceUrl: process.env.NEXT_PUBLIC_ORDER_SERVICE_URL || gatewayUrl,
  paymentServiceUrl: process.env.NEXT_PUBLIC_PAYMENT_SERVICE_URL || gatewayUrl,
} as const;
