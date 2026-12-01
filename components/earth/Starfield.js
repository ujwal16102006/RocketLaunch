"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { createSeededRandom } from "./earthUtils.js";

const STAR_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;

  uniform float uPixelRatio;
  uniform float uTime;
  uniform float uReducedMotion;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;

    float twinkle = 1.0;
    if (uReducedMotion < 0.5) {
      twinkle = 0.84 + 0.16 * sin(uTime * 0.85 + aPhase);
    }
    vAlpha = twinkle;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = clamp(aSize * uPixelRatio * (92.0 / max(-mvPosition.z, 1.0)), 2.2, 7.2);
  }
`;

const STAR_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float core = smoothstep(0.5, 0.10, dist);
    float hotspot = smoothstep(0.30, 0.0, dist) * 0.5;
    float alpha = clamp(core + hotspot, 0.0, 1.0) * vAlpha;

    gl_FragColor = vec4(vColor * 1.35, alpha);
  }
`;

export function Starfield({ count = 1500, reducedMotion = false }) {
  const materialRef = useRef(null);
  const pointsRef = useRef(null);
  const { gl } = useThree();

  const { positions, colors, sizes, phases } = useMemo(() => {
    const rand = createSeededRandom(20261130);
    const posArr = new Float32Array(count * 3);
    const colArr = new Float32Array(count * 3);
    const sizeArr = new Float32Array(count);
    const phaseArr = new Float32Array(count);

    const whiteTint = new THREE.Color("#eef4ff");
    const iceBlueTint = new THREE.Color("#9bd7ff");
    const warmTint = new THREE.Color("#ffe3c2");

    for (let i = 0; i < count; i++) {
      // Uniform distribution across a large spherical shell
      const u = rand() * 2 - 1;
      const phi = rand() * Math.PI * 2;
      const sinTheta = Math.sqrt(Math.max(0, 1 - u * u));
      const radius = 26 + rand() * 32;

      posArr[i * 3] = radius * sinTheta * Math.cos(phi);
      posArr[i * 3 + 1] = radius * u;
      posArr[i * 3 + 2] = radius * sinTheta * Math.sin(phi);

      const tintPick = rand();
      let starColor = whiteTint;
      if (tintPick > 0.88) {
        starColor = warmTint;
      } else if (tintPick > 0.64) {
        starColor = iceBlueTint;
      }

      const brightness = 0.8 + rand() * 0.2;
      colArr[i * 3] = starColor.r * brightness;
      colArr[i * 3 + 1] = starColor.g * brightness;
      colArr[i * 3 + 2] = starColor.b * brightness;

      // Subtle size distribution: mostly fine pinpoints, occasional brighter stars
      const sizeRoll = rand();
      sizeArr[i] = sizeRoll > 0.9 ? 2.6 + rand() * 1.2 : 1.25 + rand() * 1.15;
      phaseArr[i] = rand() * Math.PI * 2;
    }

    return {
      positions: posArr,
      colors: colArr,
      sizes: sizeArr,
      phases: phaseArr,
    };
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uPixelRatio: { value: gl.getPixelRatio() },
      uTime: { value: 0 },
      uReducedMotion: { value: reducedMotion ? 1 : 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame((state, delta) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uPixelRatio.value = gl.getPixelRatio();
      materialRef.current.uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
      if (!reducedMotion) {
        materialRef.current.uniforms.uTime.value += delta;
      }
    }
    if (pointsRef.current && !reducedMotion) {
      pointsRef.current.rotation.y += delta * 0.0028;
    }
  });

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry key={count}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aColor" args={[colors, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={STAR_VERTEX_SHADER}
        fragmentShader={STAR_FRAGMENT_SHADER}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
