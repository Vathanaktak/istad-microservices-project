"use client";

import { useEffect, useState } from "react";

export function useCountdown(expiresAtIso?: string | null) {
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);

  useEffect(() => {
    if (!expiresAtIso) {
      setRemainingSeconds(0);
      return;
    }

    const compute = () => {
      const target = new Date(expiresAtIso).getTime();
      if (Number.isNaN(target)) return 0;
      return Math.max(0, Math.floor((target - Date.now()) / 1000));
    };

    setRemainingSeconds(compute());
    const id = window.setInterval(() => {
      setRemainingSeconds(compute());
    }, 1000);

    return () => window.clearInterval(id);
  }, [expiresAtIso]);

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const formatted = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  return {
    remainingSeconds,
    isExpired: Boolean(expiresAtIso) && remainingSeconds <= 0,
    formatted,
  };
}
