"use client";

import { useSyncExternalStore, useCallback } from "react";

const STORAGE_KEY = "rocketlaunch_selected_timezone";
const DEFAULT_TIMEZONE = "UTC";

let listeners = [];
function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function normalizeTimezone(value) {
  return value === "IST" ? "IST" : "UTC";
}

function getSnapshot() {
  if (typeof window === "undefined") return DEFAULT_TIMEZONE;
  try {
    return normalizeTimezone(localStorage.getItem(STORAGE_KEY));
  } catch {
    return DEFAULT_TIMEZONE;
  }
}

function getServerSnapshot() {
  return DEFAULT_TIMEZONE;
}

function subscribe(listener) {
  listeners.push(listener);
  const handleStorage = (e) => {
    if (e.key === STORAGE_KEY) emitChange();
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners = listeners.filter((l) => l !== listener);
    window.removeEventListener("storage", handleStorage);
  };
}

/**
 * Synchronized global timezone preference ("UTC" | "IST") persisted across components and tabs.
 */
export function useTimezone() {
  const timezone = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setTimezone = useCallback((nextTz) => {
    if (typeof window === "undefined") return;
    const normalized = normalizeTimezone(nextTz);
    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      // Ignore storage quota errors
    }
    emitChange();
  }, []);

  return {
    timezone,
    setTimezone,
    isIst: timezone === "IST",
    isUtc: timezone === "UTC",
  };
}
