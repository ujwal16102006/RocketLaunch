"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { EarthAtmosphere } from "./EarthAtmosphere.js";

const SUN_VECTOR = new THREE.Vector3(6, 2.5, 4.5).normalize();
const FILL_VECTOR = new THREE.Vector3(-6, -1.5, -3.5).normalize();

const EARTH_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const EARTH_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uDayTexture;
  uniform sampler2D uNightTexture;
  uniform sampler2D uDataTexture;
  uniform vec3 uSunDirection;
  uniform vec3 uFillDirection;
  uniform float uBumpScale;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  // Screen-space derivative bump perturbation (guarding poles against zero gradients)
  vec3 perturbNormalArb(vec3 surfPos, vec3 surfNorm, float height) {
    vec3 dPosX = dFdx(surfPos);
    vec3 dPosY = dFdy(surfPos);
    vec2 dUvX = dFdx(vUv);
    vec2 dUvY = dFdy(vUv);

    float dHx = dFdx(height) * uBumpScale;
    float dHy = dFdy(height) * uBumpScale;

    vec3 r1 = cross(dPosY, surfNorm);
    vec3 r2 = cross(surfNorm, dPosX);
    float det = dot(dPosX, r1);
    float signDet = det < 0.0 ? -1.0 : 1.0;

    float maxAbs = max(abs(det), 1e-6);
    vec3 surfGrad = signDet * (dHx * r1 + dHy * r2);

    // Unused dUv kept implicit via dFdx(height); normalize smoothly
    float gradLen = length(surfGrad);
    if (gradLen < 1e-6) return surfNorm;

    return normalize(maxAbs * surfNorm - surfGrad);
  }

  void main() {
    vec3 geomNormal = normalize(vWorldNormal);
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    vec3 sunDir = normalize(uSunDirection);
    vec3 fillDir = normalize(uFillDirection);

    vec3 daySample = texture2D(uDayTexture, vUv).rgb;
    vec3 nightSample = texture2D(uNightTexture, vUv).rgb;
    vec3 packedData = texture2D(uDataTexture, vUv).rgb;

    float elevation = packedData.r;
    float roughness = packedData.g;
    float cloudDensity = packedData.b;

    vec3 surfNormal = perturbNormalArb(vWorldPosition, geomNormal, elevation);

    float geomSunDot = dot(geomNormal, sunDir);
    float surfSunDot = dot(surfNormal, sunDir);

    // Smooth atmospheric terminator requested by design spec
    float dayMix = smoothstep(-0.14, 0.24, geomSunDot);

    // Physically plausible daylight diffuse + subtle wrap scatter
    float diffuse = max(surfSunDot, 0.0);
    float wrapDiffuse = smoothstep(-0.18, 0.38, surfSunDot);
    vec3 dayLit = daySample * (0.045 + 1.02 * pow(diffuse, 0.92) + 0.13 * wrapDiffuse);

    // Subtle cool rim/fill light on the shaded hemisphere
    float fillLight = max(dot(geomNormal, fillDir), 0.0) * 0.042;
    vec3 nightBase = daySample * (0.012 + fillLight) * vec3(0.45, 0.68, 1.0);

    // Ocean specular reflection (roughness channel G is ~0 on water, high on continents)
    float oceanMask = 1.0 - smoothstep(0.08, 0.36, roughness);
    vec3 halfVec = normalize(sunDir + viewDir);
    float specAngle = max(dot(surfNormal, halfVec), 0.0);
    float cloudOcclude = 1.0 - smoothstep(0.28, 0.88, cloudDensity) * 0.65;
    float oceanGlint = pow(specAngle, 48.0) * 0.30 * oceanMask * smoothstep(-0.04, 0.24, geomSunDot) * cloudOcclude;
    vec3 specularColor = vec3(0.92, 0.97, 1.0) * oceanGlint;

    // Night-side city lights (suppress dark-blue compression noise over oceans)
    float cityLum = max(nightSample.r, max(nightSample.g, nightSample.b));
    float cityMask = smoothstep(0.008, 0.12, cityLum);
    vec3 cityLights = nightSample * cityMask * 1.75;

    vec3 nightSide = nightBase + cityLights;
    vec3 surfaceColor = mix(nightSide, dayLit + specularColor, dayMix);

    // Subtle Rayleigh twilight scatter right along the day-night terminator line
    float twilightBand = smoothstep(-0.14, 0.01, geomSunDot) * (1.0 - smoothstep(0.01, 0.18, geomSunDot));
    surfaceColor += vec3(0.045, 0.025, 0.015) * twilightBand * (0.3 + 0.7 * max(surfSunDot, 0.0));

    // Natural atmospheric limb scattering across the globe horizon
    float fresnel = pow(1.0 - clamp(dot(viewDir, geomNormal), 0.0, 1.0), 3.4);
    vec3 limbColor = mix(vec3(0.12, 0.32, 0.62), vec3(0.36, 0.78, 1.0), smoothstep(-0.20, 0.38, geomSunDot));
    float limbStrength = fresnel * (0.12 + 0.68 * smoothstep(-0.26, 0.32, geomSunDot));
    surfaceColor = mix(surfaceColor, limbColor, clamp(limbStrength * 0.56, 0.0, 0.64));

    gl_FragColor = vec4(surfaceColor, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const CLOUD_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const CLOUD_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uDataTexture;
  uniform vec3 uSunDirection;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 normal = normalize(vWorldNormal);
    vec3 sunDir = normalize(uSunDirection);

    float cloudDensity = texture2D(uDataTexture, vUv).b;
    float cloudMask = smoothstep(0.22, 0.95, cloudDensity);

    float sunDot = dot(normal, sunDir);
    float dayLight = smoothstep(-0.18, 0.32, sunDot);
    float twilight = smoothstep(-0.18, 0.0, sunDot) * (1.0 - smoothstep(0.0, 0.20, sunDot));

    vec3 dayCloud = vec3(0.93, 0.96, 1.0);
    vec3 nightCloud = vec3(0.03, 0.055, 0.095);
    vec3 cloudColor = mix(nightCloud, dayCloud, dayLight);
    cloudColor += vec3(0.075, 0.055, 0.045) * twilight;

    // Subtle wispy opacity on sunlit hemisphere; unobtrusive over night city lights
    float alpha = cloudMask * mix(0.09, 0.52, dayLight);

    gl_FragColor = vec4(cloudColor, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function EarthPlanet({
  isMobile = false,
  isLowPerf = false,
  segments = 64,
  reducedMotion = false,
  onReady,
}) {
  const earthMeshRef = useRef(null);
  const cloudMeshRef = useRef(null);
  const { gl } = useThree();

  const [dayTexture, nightTexture, dataTexture] = useTexture([
    "/textures/earth_day_4096.jpg",
    "/textures/earth_night_4096.jpg",
    "/textures/earth_bump_roughness_clouds_4096.jpg",
  ]);

  useEffect(() => {
    const maxAnisotropy = Math.min(gl.capabilities.getMaxAnisotropy(), isLowPerf ? 2 : 8);

    dayTexture.colorSpace = THREE.SRGBColorSpace;
    nightTexture.colorSpace = THREE.SRGBColorSpace;
    dataTexture.colorSpace = THREE.NoColorSpace;

    [dayTexture, nightTexture, dataTexture].forEach((tex) => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.anisotropy = maxAnisotropy;
      tex.needsUpdate = true;
    });

    if (typeof onReady === "function") {
      onReady();
    }
  }, [dayTexture, nightTexture, dataTexture, gl, isLowPerf, onReady]);

  const earthUniforms = useMemo(
    () => ({
      uDayTexture: { value: dayTexture },
      uNightTexture: { value: nightTexture },
      uDataTexture: { value: dataTexture },
      uSunDirection: { value: SUN_VECTOR.clone() },
      uFillDirection: { value: FILL_VECTOR.clone() },
      uBumpScale: { value: 0.008 },
    }),
    [dayTexture, nightTexture, dataTexture]
  );

  const cloudUniforms = useMemo(
    () => ({
      uDataTexture: { value: dataTexture },
      uSunDirection: { value: SUN_VECTOR.clone() },
    }),
    [dataTexture]
  );

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const clampedDelta = Math.min(delta, 0.05);
    if (earthMeshRef.current) {
      earthMeshRef.current.rotation.y += clampedDelta * 0.021;
    }
    if (cloudMeshRef.current) {
      cloudMeshRef.current.rotation.y += clampedDelta * 0.029;
    }
  });

  const position = isMobile ? [0.15, -1.9, -2.05] : [2.42, -0.52, -1.25];
  const scale = isMobile ? 2.0 : 2.55;

  return (
    <group position={position} scale={scale}>
      <group rotation={[0.14, -1.65, -0.18]}>
        {/* Earth Surface Mesh */}
        <mesh ref={earthMeshRef}>
          <sphereGeometry args={[1, segments, segments]} />
          <shaderMaterial
            uniforms={earthUniforms}
            vertexShader={EARTH_VERTEX_SHADER}
            fragmentShader={EARTH_FRAGMENT_SHADER}
          />
        </mesh>

        {/* Cloud Layer Mesh */}
        <mesh ref={cloudMeshRef} scale={1.012}>
          <sphereGeometry args={[1, segments, segments]} />
          <shaderMaterial
            uniforms={cloudUniforms}
            vertexShader={CLOUD_VERTEX_SHADER}
            fragmentShader={CLOUD_FRAGMENT_SHADER}
            transparent
            depthWrite={false}
          />
        </mesh>

        {/* Atmospheric Rim Scattering Shell */}
        <EarthAtmosphere segments={segments} sunDirection={SUN_VECTOR} />
      </group>
    </group>
  );
}
