"use client";

import { useState, useEffect, useCallback } from "react";
import { calculateCountdown } from "@/utils/dateUtils.js";
import { useTimezone } from "@/hooks/useTimezone.js";

/**
 * Custom React hook for live mission countdown with zero-drift tab wake synchronization.
 * Adjusts T-minus countdown display according to the selected timezone ("UTC" | "IST").
 *
 * @param {string|Date|null} targetTime - Scheduled launch timestamp (ISO or Date)
 * @returns {object} Live countdown status
 */
export function useCountdown(targetTime) {
  const { timezone } = useTimezone();
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [countdown, setCountdown] = useState(() => calculateCountdown(targetTime, Date.now(), "UTC"));

  const update = useCallback(() => {
    const currentNow = Date.now();
    setNow(currentNow);
    setCountdown(calculateCountdown(targetTime, currentNow, timezone));
  }, [targetTime, timezone]);

  useEffect(() => {
    setMounted(true);
    update();

    if (!targetTime) return;

    // Recalculate every second
    const interval = setInterval(update, 1000);

    // Synchronize immediately when tab regains visibility
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        update();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [targetTime, timezone, update]);

  const activeCountdown = mounted ? calculateCountdown(targetTime, now, timezone) : countdown;

  return { ...activeCountdown, mounted, now };
}

