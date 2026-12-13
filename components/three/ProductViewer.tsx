"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { FanModel } from "./FanModel";

export interface ViewerInput {
  /** Accumulated drag rotation target (radians), written by the DOM layer. */
  target: number;
  dragging: boolean;
  lastInteract: number;
}

/**
 * 360° product viewer. The DOM wrapper owns input (drag, keys) and writes a rotation target;
 * the scene springs toward it, and idles into a slow auto-turn 3s after the last interaction.
 */
function Stage({ input, body, blade, blades, mobile }: { input: React.RefObject<ViewerInput>; body: string; blade: string; blades: number; mobile: boolean }) {
  const group = useRef<THREE.Group>(null!);
  const rot = useRef(0);
  const vel = useRef(0);

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 1 / 30);
    const inp = input.current;
    if (!inp.dragging && performance.now() - inp.lastInteract > 3000) inp.target += dt * 0.35;
    // critically damped-ish spring toward the target (k 60, c 14)
    const a = (inp.target - rot.current) * 60 - vel.current * 14;
    vel.current += a * dt;
    rot.current += vel.current * dt;
    group.current.rotation.y = rot.current;
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.03;
  });

  return (
    <>
      <ambientLight intensity={0.25} color="#C9D6DF" />
      <directionalLight position={[-4, 6, 4]} intensity={1.7} color="#EDEAE3" />
      <directionalLight position={[5, 1, -5]} intensity={1.5} color="#E39A6B" />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={1.6} color="#EDEAE3" position={[0, 4, 3]} scale={[10, 1.5, 1]} />
        <Lightformer form="rect" intensity={1.1} color="#E39A6B" position={[5, 0, -3]} scale={[3, 6, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#C9D6DF" position={[-5, 0, 2]} scale={[2, 6, 1]} />
      </Environment>
      <group ref={group}>
        <group rotation={[0.38, 0, 0]} scale={0.62}>
          <FanModel body={body} blade={blade} blades={blades} spin={0.9} lite={mobile} />
        </group>
      </group>
    </>
  );
}

export function ProductCanvas({
  input,
  body,
  blade,
  blades,
  active,
  mobile,
}: {
  input: React.RefObject<ViewerInput>;
  body: string;
  blade: string;
  blades: number;
  active: boolean;
  mobile: boolean;
}) {
  return (
    <Canvas
      dpr={mobile ? [1, 1.5] : [1, 2]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0.35, 5.2], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl, camera }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 0.95;
        camera.lookAt(0, 0.1, 0);
      }}
      style={{ position: "absolute", inset: 0 }}
      aria-hidden
    >
      <Stage input={input} body={body} blade={blade} blades={blades} mobile={mobile} />
    </Canvas>
  );
}
