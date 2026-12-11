"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

export interface AirDrive {
  /** Flow speed multiplier (scroll accelerates it). */
  speed: number;
  /** Pointer in world space on the z=0 plane, and whether it's active. */
  pointer: THREE.Vector3;
  pointerActive: number;
  /** Global opacity 0..1. */
  opacity: number;
}

const vert = /* glsl */ `
  uniform float uFlow;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec3 uPointer;
  uniform float uPointerActive;
  uniform float uTop;
  uniform float uHeight;
  attribute vec4 aSeed; // radius01, angle, phase, speed
  varying float vAlpha;

  void main() {
    float fall = fract(aSeed.z + uFlow * aSeed.w);
    float y = uTop - fall * uHeight;
    // air leaves the blade disc and spreads as it falls, with a slow swirl from the rotor
    float r = mix(0.35, 2.1, aSeed.x) * (1.0 + fall * 0.55);
    float a = aSeed.y + fall * 1.6 + uFlow * 0.35;
    vec3 p = vec3(cos(a) * r, y, sin(a) * r);

    // a hand in the breeze: particles bend away from the pointer
    vec2 d = p.xy - uPointer.xy;
    float dist2 = dot(d, d);
    float push = uPointerActive * 0.9 * exp(-dist2 / 0.55);
    p.xy += normalize(d + 1e-4) * push;
    p.z += push * 0.6;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (0.6 + aSeed.x * 0.8) / -mv.z;
    // fade in under the blades, fade out at the floor
    vAlpha = smoothstep(0.0, 0.12, fall) * (1.0 - smoothstep(0.7, 1.0, fall));
  }
`;

const frag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    // a thin vertical streak: air moving down, not a star
    float a = smoothstep(0.5, 0.0, abs(c.x) * 5.0) * smoothstep(0.5, 0.05, abs(c.y));
    gl_FragColor = vec4(uColor, a * vAlpha * uOpacity);
  }
`;

/**
 * Mist air falling from the blades: one Points draw call, all motion in the vertex shader.
 * Count is fixed per device tier (docs/RISKS.md Q1).
 */
export function AirParticles({
  count,
  drive,
  top = -0.1,
  height = 4.2,
  size = 34,
}: {
  count: number;
  drive: React.RefObject<AirDrive>;
  top?: number;
  height?: number;
  size?: number;
}) {
  const mat = useRef<THREE.ShaderMaterial>(null!);
  const flow = useRef(0);

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      seeds[i * 4] = Math.pow(Math.random(), 0.7);
      seeds[i * 4 + 1] = Math.random() * Math.PI * 2;
      seeds[i * 4 + 2] = Math.random();
      seeds[i * 4 + 3] = 0.6 + Math.random() * 0.8;
    }
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, top - height / 2, 0), 6);
    return g;
  }, [count, top, height]);

  const uniforms = useMemo(
    () => ({
      uFlow: { value: 0 },
      uSize: { value: size },
      uPixelRatio: { value: 1 },
      uPointer: { value: new THREE.Vector3(99, 99, 0) },
      uPointerActive: { value: 0 },
      uTop: { value: top },
      uHeight: { value: height },
      uColor: { value: new THREE.Color("#C9D6DF") },
      uOpacity: { value: 0.5 },
    }),
    [size, top, height],
  );

  useFrame((state, dt) => {
    const d = drive.current;
    flow.current += Math.min(dt, 1 / 30) * 0.09 * d.speed;
    const u = mat.current.uniforms;
    u.uFlow.value = flow.current;
    u.uPixelRatio.value = state.gl.getPixelRatio();
    u.uPointer.value.lerp(d.pointer, 0.15);
    u.uPointerActive.value += (d.pointerActive - u.uPointerActive.value) * 0.08;
    u.uOpacity.value = 0.5 * d.opacity;
  });

  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial
        ref={mat}
        vertexShader={vert}
        fragmentShader={frag}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
