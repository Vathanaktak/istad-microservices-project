import type { OrderDto } from "@/features/orders/types";
import type { CustomerProfile } from "@/features/user/types";

export interface DashboardSummary {
  profile: CustomerProfile | null;
  orders: OrderDto[];
  totalOrders: number;
  paidOrders: number;
  pendingOrders: number;
  totalSpentUsd: number;
}
