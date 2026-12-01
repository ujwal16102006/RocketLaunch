"use client";

import { useMemo } from "react";
import { createSeededRandom } from "./earthUtils.js";

/**
 * Pure CSS planetary horizon & deterministic star backdrop used both during
 * initial WebGL hydration and as the accessible fallback if WebGL is unavailable.
 */
export function EarthFallback({ isMobile = false, showHorizon = true }) {
  const stars = useMemo(() => {
    const rand = createSeededRandom(19690720);
    return Array.from({ length: 58 }, (_, idx) => {
      const size = idx % 7 === 0 ? 2 : 1.25;
      const tint =
        idx % 5 === 0
          ? "rgba(155, 215, 255, 0.72)"
          : idx % 9 === 0
          ? "rgba(255, 228, 196, 0.6)"
          : "rgba(238, 244, 255, 0.65)";

      return {
        id: idx,
        left: `${(rand() * 98 + 1).toFixed(2)}%`,
        top: `${(rand() * 92 + 2).toFixed(2)}%`,
        size,
        tint,
        opacity: (0.25 + rand() * 0.6).toFixed(2),
      };
    });
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#05070d]"
    >
      {/* Subtle deterministic background stars */}
      <div className="absolute inset-0">
        {stars.map((star) => (
          <span
            key={star.id}
            className="absolute rounded-full"
            style={{
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              backgroundColor: star.tint,
              opacity: star.opacity,
            }}
          />
        ))}
      </div>

      {/* CSS Earth-like planetary curvature & atmospheric limb fallback */}
      {showHorizon && (
        <div
          className="absolute transition-opacity duration-700"
          style={
            isMobile
              ? {
                  width: "160vw",
                  height: "160vw",
                  left: "50%",
                  bottom: "-118vw",
                  transform: "translateX(-50%)",
                  borderRadius: "9999px",
                  background:
                    "radial-gradient(circle at 52% 24%, rgba(125, 211, 252, 0.34) 0%, rgba(30, 88, 160, 0.42) 22%, rgba(10, 26, 56, 0.88) 48%, rgba(5, 7, 13, 0.98) 76%)",
                  boxShadow:
                    "0 -18px 80px rgba(92, 200, 255, 0.22), inset 0 10px 44px rgba(147, 218, 255, 0.28)",
                }
              : {
                  width: "82vw",
                  height: "82vw",
                  maxWidth: "1260px",
                  maxHeight: "1260px",
                  right: "-26vw",
                  bottom: "-38vw",
                  borderRadius: "9999px",
                  background:
                    "radial-gradient(circle at 28% 28%, rgba(140, 216, 255, 0.28) 0%, rgba(28, 84, 152, 0.44) 26%, rgba(10, 25, 52, 0.86) 54%, rgba(5, 7, 13, 0.98) 78%)",
                  boxShadow:
                    "-24px -18px 95px rgba(92, 200, 255, 0.18), inset 16px 14px 55px rgba(154, 224, 255, 0.24)",
                }
          }
        />
      )}
    </div>
  );
}
