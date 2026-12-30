import { fetchMyOrders } from "@/features/orders/services/order-service";
import { fetchMyCustomerProfile } from "@/features/user/services/user-service";
import type { DashboardSummary } from "../types";

export async function loadDashboardSummary(): Promise<DashboardSummary> {
  const [profileResult, ordersResult] = await Promise.allSettled([
    fetchMyCustomerProfile(),
    fetchMyOrders(),
  ]);

  const profile = profileResult.status === "fulfilled" ? profileResult.value : null;
  const orders = ordersResult.status === "fulfilled" ? ordersResult.value : [];

  const paid = orders.filter((o) => o.status === "PAID" || o.status === "APPROVED");
  const pending = orders.filter((o) => o.status === "PENDING");
  const totalSpentUsd = paid
    .filter((o) => (o.currency || "USD").toUpperCase() === "USD")
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

  return {
    profile,
    orders,
    totalOrders: orders.length,
    paidOrders: paid.length,
    pendingOrders: pending.length,
    totalSpentUsd,
  };
}
