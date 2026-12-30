"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { extractErrorMessage } from "@/lib/utils";
import type { CustomerProfile } from "../types";
import { fetchMyCustomerProfile } from "../services/user-service";

export function useCustomerProfile() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const authUser = useAuthStore((s) => s.user);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMyCustomerProfile();
      setProfile(data);
    } catch (err) {
      setError(extractErrorMessage(err, "Could not load customer profile"));
      if (authUser) {
        setProfile({
          customerId: authUser.sub,
          username: authUser.username,
          givenName: authUser.givenName || authUser.username,
          familyName: authUser.familyName || "Customer",
          email: authUser.email || `${authUser.username}@istad.edu.kh`,
          phoneNumber: "012000000",
          customerSegment: "Silver",
        });
      }
    } finally {
      setLoading(false);
    }
  }, [accessToken, authUser]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { profile, loading, error, reload };
}
