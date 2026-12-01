/**
 * Deterministic seeded PRNG (Mulberry32) for reproducible starfields and visuals.
 * @param {number} seed
 * @returns {() => number} Pseudo-random float in [0, 1)
 */
export function createSeededRandom(seed = 42019) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Checks whether the current browser supports WebGL rendering.
 * @returns {boolean}
 */
export function isWebGLAvailable() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("experimental-webgl", { failIfMajorPerformanceCaveat: false });
    return Boolean(gl && typeof gl.getParameter === "function");
  } catch {
    return false;
  }
}

/**
 * Computes responsive rendering profile for the 3D Earth hero.
 * @param {number} width
 * @param {number} hardwareConcurrency
 * @returns {{
 *   isMobile: boolean,
 *   isLowPerf: boolean,
 *   segments: number,
 *   starCount: number,
 *   dpr: [number, number],
 *   antialias: boolean
 * }}
 */
export function getEarthPerformanceProfile(width, hardwareConcurrency = 4) {
  const isMobile = width < 768;
  const isLowCore = typeof hardwareConcurrency === "number" && hardwareConcurrency > 0 && hardwareConcurrency <= 2;
  const isLowPerf = isMobile || isLowCore;

  return {
    isMobile,
    isLowPerf,
    segments: isLowPerf ? 36 : 64,
    starCount: isLowPerf ? 650 : 1500,
    dpr: isLowPerf ? [1, 1.25] : [1, 1.75],
    antialias: !isLowPerf,
  };
}
