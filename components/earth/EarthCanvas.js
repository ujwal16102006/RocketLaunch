"use client";

import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EarthPlanet } from "./EarthPlanet.js";
import { Starfield } from "./Starfield.js";

function CameraRig({ enableParallax = true, reducedMotion = false, containerRef }) {
  const { camera } = useThree();
  const pointerRef = useRef({ x: 0, y: 0 });
  const pushDoneRef = useRef(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      camera.position.set(0, 0, 5.42);
      camera.lookAt(0, 0, 0);
      pushDoneRef.current = true;
      return;
    }
    camera.position.set(0, 0, 6.1);
    camera.lookAt(0, 0, 0);
    pushDoneRef.current = false;
  }, [camera, reducedMotion]);

  useEffect(() => {
    if (!enableParallax || reducedMotion) {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
      return;
    }

    const handlePointerMove = (e) => {
      const targetEl = containerRef?.current;
      if (!targetEl) return;
      const rect = targetEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      pointerRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerRef.current.y = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
    };
  }, [enableParallax, reducedMotion, containerRef]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetZ = 5.42;

    if (reducedMotion) {
      camera.position.set(0, 0, targetZ);
      camera.lookAt(0, 0, 0);
      return;
    }

    const targetX = enableParallax ? pointerRef.current.x * 0.16 : 0;
    const targetY = enableParallax ? pointerRef.current.y * 0.1 : 0;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 3.2, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 3.2, dt);

    if (!pushDoneRef.current) {
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 2.0, dt);
      if (Math.abs(camera.position.z - targetZ) < 0.003) {
        camera.position.z = targetZ;
        pushDoneRef.current = true;
      }
    }

    camera.lookAt(0, 0, 0);
  });

  return null;
}

export function EarthCanvas({
  inView = true,
  isMobile = false,
  isLowPerf = false,
  segments = 64,
  starCount = 1500,
  dpr = [1, 1.75],
  antialias = true,
  enableParallax = true,
  reducedMotion = false,
  containerRef,
  onSceneReady,
  onContextLost,
}) {
  return (
    <Canvas
      frameloop={inView ? "always" : "never"}
      dpr={dpr}
      camera={{ position: [0, 0, reducedMotion ? 5.42 : 6.1], fov: 42, near: 0.1, far: 150 }}
      gl={{
        antialias,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        const handleLost = (e) => {
          e.preventDefault();
          if (typeof onContextLost === "function") onContextLost();
        };
        canvas.addEventListener("webglcontextlost", handleLost, false);
      }}
      style={{ width: "100%", height: "100%", display: "block" }}
    >
      {/* Physically balanced space lighting: cool ambient, warm sun, cool rim fill */}
      <ambientLight color="#8ab4f8" intensity={0.22} />
      <directionalLight position={[6, 2.5, 4.5]} color="#fff7ec" intensity={2.6} />
      <directionalLight position={[-6, -1.5, -3.5]} color="#3a7bd5" intensity={0.45} />

      <CameraRig
        enableParallax={enableParallax}
        reducedMotion={reducedMotion}
        containerRef={containerRef}
      />

      <Starfield count={starCount} reducedMotion={reducedMotion} />

      <Suspense fallback={null}>
        <EarthPlanet
          isMobile={isMobile}
          isLowPerf={isLowPerf}
          segments={segments}
          reducedMotion={reducedMotion}
          onReady={onSceneReady}
        />
      </Suspense>
    </Canvas>
  );
}
