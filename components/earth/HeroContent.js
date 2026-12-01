"use client";

import Link from "next/link";
import { ArrowDown, ArrowRight, Compass } from "lucide-react";

const HEADLINE_LINES = [
  ["Tracking", "Every"],
  ["Orbital", "Launch"],
  ["Across", "Earth"],
];

export function HeroContent({ reducedMotion = false }) {
  const scrollToLaunchSequence = () => {
    const rocketSection = document.getElementById("hero");
    if (rocketSection) {
      rocketSection.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  let runningWordIndex = 0;

  return (
    <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-20 sm:pt-24 md:pt-28 pb-7 sm:pb-12 min-h-[100svh] flex flex-col justify-between pointer-events-none">
      {/* Main Left-Aligned Editorial Block (upper-anchored on mobile to stay above Earth horizon, vertically centered on md+) */}
      <div className="mt-1 sm:mt-3 md:my-auto max-w-[38rem] pointer-events-auto">
        {/* Eyebrow Label */}
        <div
          className={reducedMotion ? "mb-3.5 sm:mb-5" : "earth-fade-up mb-3.5 sm:mb-5"}
          style={reducedMotion ? undefined : { animationDelay: "90ms" }}
        >
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#091222]/85 border border-[#65F6FF]/22 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.16em] sm:tracking-[0.22em] text-[#9EEBFF] backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#65F6FF] shrink-0" aria-hidden="true" />
            <span>Global Launch Telemetry</span>
          </span>
        </div>

        {/* Staggered Word-Reveal Headline */}
        <h1 className="text-[2.1rem] sm:text-5xl lg:text-6xl xl:text-[4.25rem] font-extrabold tracking-[-0.025em] text-[#F3F7FC] leading-[1.03]">
          {HEADLINE_LINES.map((lineWords, lineIdx) => {
            const isAccentLine = lineIdx === HEADLINE_LINES.length - 1;
            return (
              <span key={lineIdx} className="block">
                {lineWords.map((word, wordIdx) => {
                  const delayMs = 170 + runningWordIndex * 80;
                  runningWordIndex += 1;

                  return (
                    <span
                      key={`${lineIdx}-${wordIdx}`}
                      className="inline-block overflow-hidden align-bottom mr-[0.28em] last:mr-0 pb-[0.04em]"
                    >
                      <span
                        className={`${reducedMotion ? "inline-block" : "earth-word-reveal"} ${
                          isAccentLine
                            ? "bg-gradient-to-r from-[#F3F7FC] via-[#BEEFFF] to-[#65F6FF] bg-clip-text text-transparent"
                            : ""
                        }`}
                        style={reducedMotion ? undefined : { animationDelay: `${delayMs}ms` }}
                      >
                        {word}
                      </span>
                    </span>
                  );
                })}
              </span>
            );
          })}
        </h1>

        {/* Subtitle */}
        <p
          className={`${
            reducedMotion ? "" : "earth-fade-up"
          } mt-3.5 sm:mt-5 text-[13.5px] sm:text-base lg:text-[1.0625rem] text-[#B8C7D9] max-w-lg leading-relaxed font-normal`}
          style={reducedMotion ? undefined : { animationDelay: "580ms" }}
        >
          Real-time orbital launch schedules, precision T-0 ignition countdowns, and AI-grounded flight intelligence across ISRO, SpaceX, NASA, and global spaceports.
        </p>

        {/* Action CTAs */}
        <div
          className={`${
            reducedMotion ? "" : "earth-fade-up"
          } mt-5 sm:mt-7 flex flex-wrap items-center gap-2.5 sm:gap-4`}
          style={reducedMotion ? undefined : { animationDelay: "740ms" }}
        >
          <button
            type="button"
            onClick={scrollToLaunchSequence}
            aria-label="Scroll down to initiate the rocket launch sequence"
            className="inline-flex items-center justify-center gap-2 px-4.5 sm:px-7 py-2.5 sm:py-3.5 rounded-xl bg-[#F3F7FC] text-[#05070d] font-bold text-xs sm:text-sm tracking-wide hover:bg-[#D9F7FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#65F6FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070d] transition-colors duration-200 cursor-pointer shadow-[0_8px_28px_rgba(5,7,13,0.45)]"
          >
            <span>Enter Launch Sequence</span>
            <ArrowDown className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
          </button>

          <Link
            href="/launches"
            aria-label="Explore all upcoming orbital launches"
            className="inline-flex items-center justify-center gap-2 px-4.5 sm:px-7 py-2.5 sm:py-3.5 rounded-xl bg-[#0C1628]/85 text-[#E5F2FF] font-semibold text-xs sm:text-sm tracking-wide border border-[#9AA9BD]/30 hover:border-[#65F6FF]/55 hover:bg-[#122038]/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#65F6FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070d] backdrop-blur-md transition-all duration-200"
          >
            <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#65F6FF]" aria-hidden="true" />
            <span>Live Launch Schedule</span>
            <ArrowRight className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Subtle Scroll Indicator */}
      <div
        className={`${
          reducedMotion ? "" : "earth-fade-in"
        } flex justify-center pt-6 pointer-events-auto`}
        style={reducedMotion ? undefined : { animationDelay: "940ms" }}
      >
        <button
          type="button"
          onClick={scrollToLaunchSequence}
          aria-label="Scroll to rocket launchpad section"
          className="group inline-flex flex-col items-center gap-1.5 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.24em] text-[#9AA9BD] hover:text-[#E5F4FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#65F6FF] rounded-lg px-3 py-1.5 transition-colors cursor-pointer"
        >
          <span>Scroll to Launchpad</span>
          <span
            className={`inline-flex items-center justify-center text-[#65F6FF] ${
              reducedMotion ? "" : "earth-scroll-cue"
            }`}
          >
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </button>
      </div>
    </div>
  );
}
