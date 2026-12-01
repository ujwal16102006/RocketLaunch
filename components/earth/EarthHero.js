"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import "./earthHero.css";
import { EarthErrorBoundary } from "./EarthErrorBoundary.js";
import { EarthFallback } from "./EarthFallback.js";
import { HeroContent } from "./HeroContent.js";
import { getEarthPerformanceProfile, isWebGLAvailable } from "./earthUtils.js";

const EarthCanvas = dynamic(
  () => import("./EarthCanvas.js").then((mod) => mod.EarthCanvas),
  { ssr: false }
);

export function EarthHero() {
  const sectionRef = useRef(null);

  const [mounted, setMounted] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [contextFailed, setContextFailed] = useState(false);
  const [inView, setInView] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [perfProfile, setPerfProfile] = useState(() =>
    getEarthPerformanceProfile(1280, 4)
  );

  useEffect(() => {
    setMounted(true);
    setWebglReady(isWebGLAvailable());

    const updateProfile = () => {
      const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency : 4;
      setPerfProfile(getEarthPerformanceProfile(window.innerWidth, cores));
    };

    updateProfile();
    window.addEventListener("resize", updateProfile, { passive: true });
    return () => window.removeEventListener("resize", updateProfile);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);

    const handleChange = (event) => setReducedMotion(event.matches);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.01, rootMargin: "100px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleContextLost = useCallback(() => {
    setContextFailed(true);
  }, []);

  const showWebGL = mounted && webglReady && !contextFailed;
  const enableParallax = !perfProfile.isMobile && !perfProfile.isLowPerf && !reducedMotion;

  return (
    <section
      id="earth-hero"
      ref={sectionRef}
      data-earth-ready={sceneReady ? "true" : "false"}
      aria-label="Global Orbital Telemetry Overview"
      className="relative w-full min-h-[100svh] overflow-hidden bg-[#05070d]"
    >
      {/* CSS Fallback & Instant Pre-Hydration Space Horizon */}
      <div
        className="absolute inset-0 z-0 transition-opacity duration-500"
        style={{ opacity: showWebGL && sceneReady ? 0 : 1 }}
      >
        <EarthFallback isMobile={perfProfile.isMobile} showHorizon />
      </div>

      {/* Interactive 3D Earth & Starfield Canvas */}
      {showWebGL && (
        <EarthErrorBoundary
          onError={handleContextLost}
          fallback={<EarthFallback isMobile={perfProfile.isMobile} showHorizon />}
        >
          <div
            className="absolute inset-0 z-[1] transition-opacity duration-500"
            style={{ opacity: sceneReady ? 1 : 0 }}
            aria-hidden="true"
          >
            <EarthCanvas
              inView={inView}
              isMobile={perfProfile.isMobile}
              isLowPerf={perfProfile.isLowPerf}
              segments={perfProfile.segments}
              starCount={perfProfile.starCount}
              dpr={perfProfile.dpr}
              antialias={perfProfile.antialias}
              enableParallax={enableParallax}
              reducedMotion={reducedMotion}
              containerRef={sectionRef}
              onSceneReady={handleSceneReady}
              onContextLost={handleContextLost}
            />
          </div>
        </EarthErrorBoundary>
      )}

      {/* Left-Weighted Readability Gradient Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background:
            "linear-gradient(95deg, rgb(5 7 13 / 92%) 0%, rgb(5 7 13 / 74%) 42%, rgb(5 7 13 / 18%) 72%, rgb(5 7 13 / 10%) 100%)",
        }}
      />

      {/* Mobile Upper-Half Scrim to Keep Text & CTAs Crisp Above Earth Horizon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[56svh] z-[2] md:hidden"
        style={{
          background:
            "linear-gradient(to bottom, rgba(5, 7, 13, 0.92) 0%, rgba(5, 7, 13, 0.72) 64%, rgba(5, 7, 13, 0) 100%)",
        }}
      />

      {/* Desktop Top-Navbar Subtle Legibility Gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute inset-x-0 top-0 h-28 z-[2]"
        style={{
          background:
            "linear-gradient(to bottom, rgba(5, 7, 13, 0.72) 0%, rgba(5, 7, 13, 0) 100%)",
        }}
      />

      {/* Seamless Bottom Blend into Existing Rocket Ascent Section (#070910) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 sm:h-40 z-[3]"
        style={{
          background:
            "linear-gradient(to top, #070910 0%, rgba(7, 9, 16, 0.76) 42%, rgba(5, 7, 13, 0) 100%)",
        }}
      />

      {/* Hero Editorial Typography, CTAs & Scroll Prompt */}
      <HeroContent reducedMotion={reducedMotion} />
    </section>
  );
}
