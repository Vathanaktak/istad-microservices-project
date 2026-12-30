import { customerApi } from "@/lib/axios";
import type { CustomerProfile } from "../types";

export async function fetchMyCustomerProfile(): Promise<CustomerProfile> {
  const { data } = await customerApi.get<CustomerProfile>("/api/customers/me");
  return data;
}
