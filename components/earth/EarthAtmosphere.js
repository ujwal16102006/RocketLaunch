"use client";

import { useMemo } from "react";
import * as THREE from "three";

const ATMOSPHERE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const ATMOSPHERE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uSunDirection;
  uniform vec3 uDayColor;
  uniform vec3 uTwilightColor;
  uniform vec3 uNightColor;

  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 normal = normalize(vWorldNormal);
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    vec3 sunDir = normalize(uSunDirection);

    // BackSide Fresnel shell: 1.0 at Earth's surface horizon (r=1.0), 0.0 at r=1.065
    float rimFactor = clamp(-dot(viewDir, normal) / 0.344, 0.0, 1.0);
    float fresnel = pow(rimFactor, 2.8);

    float sunDot = dot(normal, sunDir);
    float dayMix = smoothstep(-0.32, 0.44, sunDot);
    float twilightBand = smoothstep(-0.42, -0.02, sunDot) * (1.0 - smoothstep(-0.02, 0.34, sunDot));

    vec3 scatterColor = mix(uNightColor, uDayColor, dayMix);
    scatterColor = mix(scatterColor, uTwilightColor, twilightBand * 0.28);

    float alpha = fresnel * (0.08 + 0.56 * dayMix);

    gl_FragColor = vec4(scatterColor, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function EarthAtmosphere({ segments = 64, sunDirection }) {
  const uniforms = useMemo(
    () => ({
      uSunDirection: { value: sunDirection.clone() },
      uDayColor: { value: new THREE.Color("#52c2ff") },
      uTwilightColor: { value: new THREE.Color("#b46546") },
      uNightColor: { value: new THREE.Color("#14335c") },
    }),
    [sunDirection]
  );

  return (
    <mesh scale={1.065}>
      <sphereGeometry args={[1, segments, segments]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={ATMOSPHERE_VERTEX_SHADER}
        fragmentShader={ATMOSPHERE_FRAGMENT_SHADER}
        side={THREE.BackSide}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}
