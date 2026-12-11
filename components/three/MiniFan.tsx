"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { FanModel } from "./FanModel";

function Spinner({ tilt, spin, body, blade, blades }: { tilt: number; spin: number; body?: string; blade?: string; blades?: number }) {
  const g = useRef<THREE.Group>(null!);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    g.current.rotation.x = tilt + Math.sin(t * 0.6) * 0.04;
    g.current.position.y = Math.sin(t * 0.9) * 0.04;
  });
  return (
    <group ref={g}>
      <FanModel spin={spin} lite body={body} blade={blade} blades={blades} />
    </group>
  );
}

/**
 * A small, live, slowly spinning fan (menu, contact). Renders only while `active`.
 * Low DPR, no postprocessing: it is a supporting actor.
 */
export function MiniFan({
  active = true,
  spin = 1.4,
  tilt = 0.5,
  body = "#EDEAE3",
  blade = "#F4F1EA",
  blades = 3,
  className = "",
}: {
  active?: boolean;
  spin?: number;
  tilt?: number;
  body?: string;
  blade?: string;
  blades?: number;
  className?: string;
}) {
  return (
    <div className={className} aria-hidden>
      <Canvas
        dpr={[1, 1.5]}
        frameloop={active ? "always" : "never"}
        camera={{ position: [0, 0.6, 7.2], fov: 32 }}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
        }}
      >
        <ambientLight intensity={0.25} />
        <directionalLight position={[-3, 5, 4]} intensity={1.5} color="#EDEAE3" />
        <directionalLight position={[4, 1, -4]} intensity={2} color="#E39A6B" />
        <Environment resolution={64} frames={1}>
          <Lightformer form="rect" intensity={1.5} color="#EDEAE3" position={[0, 4, 2]} scale={[8, 1, 1]} />
          <Lightformer form="rect" intensity={2} color="#E39A6B" position={[4, 0, -3]} scale={[3, 5, 1]} />
        </Environment>
        <group position={[0, -0.4, 0]}>
          <Spinner tilt={tilt} spin={spin} body={body} blade={blade} blades={blades} />
        </group>
      </Canvas>
    </div>
  );
}
