"use client";

import { Globe } from "lucide-react";
import { useTimezone } from "@/hooks/useTimezone.js";

/**
 * Compact segmented selector for switching active telemetry timezone between UTC and IST.
 */
export function TimezoneToggle({ compact = false, className = "" }) {
  const { timezone, setTimezone } = useTimezone();

  const btnPadding = compact ? "px-2 py-0.5 text-[10px]" : "px-3 py-1 text-[11px]";

  return (
    <div
      role="group"
      aria-label="Select countdown timezone"
      className={`inline-flex items-center rounded-full bg-[#090F1B] border border-[rgba(101,246,255,0.22)] p-0.5 font-mono ${className}`}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setTimezone("UTC");
        }}
        aria-pressed={timezone === "UTC"}
        className={`inline-flex items-center gap-1 rounded-full font-semibold transition-all duration-200 cursor-pointer ${btnPadding} ${
          timezone === "UTC"
            ? "bg-[#65F6FF]/20 text-[#65F6FF] border border-[#65F6FF]/45 shadow-[0_0_10px_rgba(101,246,255,0.2)]"
            : "text-[#9AA9BD] hover:text-[#F3F7FC] border border-transparent"
        }`}
      >
        <Globe className={compact ? "w-2.5 h-2.5" : "w-3 h-3"} aria-hidden="true" />
        <span>UTC</span>
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setTimezone("IST");
        }}
        aria-pressed={timezone === "IST"}
        className={`inline-flex items-center gap-1 rounded-full font-semibold transition-all duration-200 cursor-pointer ${btnPadding} ${
          timezone === "IST"
            ? "bg-[#FFB45C]/20 text-[#FFB45C] border border-[#FFB45C]/45 shadow-[0_0_10px_rgba(255,180,92,0.2)]"
            : "text-[#9AA9BD] hover:text-[#F3F7FC] border border-transparent"
        }`}
      >
        <span aria-hidden="true" className={compact ? "text-[10px] leading-none" : "text-xs leading-none"}>
          🇮🇳
        </span>
        <span>IST</span>
      </button>
    </div>
  );
}
