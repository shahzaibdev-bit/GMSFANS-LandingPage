"use client";

import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, SelectiveBloom } from "@react-three/postprocessing";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AirParticles, type AirDrive } from "./AirParticles";
import { FanModel, type FanDrive, type FanParts } from "./FanModel";
import { clamp, easeInOutCubic, lerp, range } from "@/lib/motion";

export interface HeroInput {
  /** Scroll progress through the pinned hero, 0..1. */
  progress: number;
  /** Pointer in NDC (-1..1) and whether it is over the hero. */
  px: number;
  py: number;
  pointerActive: number;
  /** Touch-drag rotation velocity (rad/s), integrated in the scene. */
  dragVel: number;
}

export type LeaderKey = "canopy" | "motor" | "copper" | "blades" | "downrod";
export type LeaderSink = (key: LeaderKey, x: number, y: number, visible: boolean) => void;

interface Props {
  input: React.RefObject<HeroInput>;
  onLeader?: LeaderSink;
  active: boolean;
  mobile: boolean;
  reduced: boolean;
}

const DEG = Math.PI / 180;

function Stage({ input, onLeader, mobile, reduced }: Omit<Props, "active">) {
  const [copper, setCopper] = useState<THREE.Object3D[]>([]);
  const keyLight = useRef<THREE.DirectionalLight>(null!);
  const rimA = useRef<THREE.DirectionalLight>(null!);
  const rimB = useRef<THREE.DirectionalLight>(null!);
  const amb = useRef<THREE.AmbientLight>(null!);
  const { camera, size } = useThree();
  const fan = useRef<FanParts>(null);
  const tiltGroup = useRef<THREE.Group>(null!);
  const placeGroup = useRef<THREE.Group>(null!);
  const particlesGroup = useRef<THREE.Group>(null!);
  const spec = useRef<THREE.PointLight>(null!);
  const fanDrive = useRef<FanDrive>({ explode: 0, snap: 0, spin: 1.2, glow: 0 });
  const airDrive = useRef<AirDrive>({ speed: 1, pointer: new THREE.Vector3(99, 99, 0), pointerActive: 0, opacity: 1 });
  const s = useRef({ p: 0, tx: 0, tz: 0, vx: 0, vz: 0, dragRot: 0, dragVel: 0 });
  const v = useMemo(() => new THREE.Vector3(), []);
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const target = useMemo(() => new THREE.Vector3(0, 0.25, 0), []);

  useEffect(() => {
    if (fan.current) setCopper([...fan.current.copper]);
  }, []);

  const aspect = size.width / size.height;
  const portrait = aspect < 0.9;
  // Composition: fan centre-right on desktop, centred and higher on portrait.
  const fanX = portrait ? 0 : clamp(aspect * 0.78, 0.6, 1.9);
  const fanY = portrait ? 1.15 : 0.62;
  const fanScale = portrait ? clamp(aspect * 1.5, 0.62, 0.9) : 1;

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 1 / 30);
    const inp = input.current;
    const st = s.current;
    // Smooth progress (native scroll on touch is steppy).
    st.p += ((reduced ? 0 : inp.progress) - st.p) * (1 - Math.pow(0.0001, dt));
    const p = st.p;
    const t = state.clock.elapsedTime;

    // 0–25%: blades accelerate, air streams faster.
    const a = easeInOutCubic(range(p, 0, 0.25));
    // 25–60%: explode. 85–95%: reassemble. Snap pulse at 93–99%.
    const explodeIn = range(p, 0.25, 0.6);
    const explodeOut = range(p, 0.85, 0.95);
    const explode = p < 0.85 ? explodeIn : 1 - explodeOut;
    const snap = range(p, 0.93, 0.99);
    const fd = fanDrive.current;
    fd.explode = explode;
    fd.snap = snap > 0 && snap < 1 ? snap : 0;
    fd.glow = easeInOutCubic(explode);
    // Spin: idle 1.2 → 9 rad/s on scroll, eased down while exploded so the parts are legible.
    fd.spin = reduced ? 0 : lerp(lerp(1.2, 9, a), 0.5, easeInOutCubic(explode));

    const ad = airDrive.current;
    ad.speed = lerp(1, 4.2, a) * (1 - 0.6 * explode);
    ad.opacity = 1 - 0.65 * easeInOutCubic(explode);

    // Pointer → world point on the z=0 plane (for air repulsion + specular light).
    ray.setFromCamera(new THREE.Vector2(inp.px, inp.py), camera);
    ray.ray.intersectPlane(plane, v);
    if (particlesGroup.current) {
      ad.pointer.copy(v);
      particlesGroup.current.worldToLocal(ad.pointer);
    }
    ad.pointerActive = inp.pointerActive;
    spec.current.position.set(v.x, v.y + 0.4, 2.4);
    // the specular sweep only exists while a hand is over the fan
    spec.current.intensity = lerp(spec.current.intensity, 5 * inp.pointerActive, 0.08);

    // Tilt toward the cursor, max 8°, spring-integrated (stiffness/damping, not a lerp).
    const k = 70;
    const c = 11;
    const goalX = inp.pointerActive * inp.py * -8 * DEG;
    const goalZ = inp.pointerActive * inp.px * -8 * DEG;
    st.vx += (k * (goalX - st.tx) - c * st.vx) * dt;
    st.vz += (k * (goalZ - st.tz) - c * st.vz) * dt;
    st.tx += st.vx * dt;
    st.tz += st.vz * dt;
    // Touch drag rotation with momentum.
    st.dragVel = lerp(st.dragVel, inp.dragVel, 0.25);
    inp.dragVel *= Math.pow(0.04, dt);
    st.dragRot += st.dragVel * dt;

    const bob = reduced ? 0 : Math.sin(t * 0.9) * 0.05;
    tiltGroup.current.rotation.set(st.tx, st.dragRot, st.tz);
    tiltGroup.current.position.y = bob;

    // Parallax depth (0.2× haze is DOM; particles 0.5×; fan 1×) during the opening segment.
    const lift = a * 0.5;
    const ex = easeInOutCubic(explode);
    placeGroup.current.position.set(lerp(fanX, portrait ? 0 : fanX * 0.45, ex), lerp(fanY + lift, portrait ? 0.7 : 0.15, ex), 0);
    // seen from below, like standing in the room: the underside tips toward the viewer
    placeGroup.current.rotation.x = 0.34 - 0.22 * ex;
    particlesGroup.current.position.y = -lift * 0.5;
    // 95–100%: the fan shrinks into the next section.
    const shrink = easeInOutCubic(range(p, 0.95, 1));
    placeGroup.current.scale.setScalar(fanScale * (1 - 0.6 * shrink));

    // Camera orbits 120° around the parts (60–85%), then completes the turn while reassembling.
    const orbit = 120 * easeInOutCubic(range(p, 0.6, 0.85)) + 240 * easeInOutCubic(range(p, 0.85, 1));
    const R = (portrait ? 11.5 : 8.6) + (portrait ? 4 : 2.4) * ex;
    const camY = -0.55 + 0.7 * ex;
    const ang = orbit * DEG;
    camera.position.set(Math.sin(ang) * R + fanX * (1 - Math.cos(ang)) * 0, camY, Math.cos(ang) * R);
    target.set(portrait ? 0 : lerp(fanX * 0.55, fanX * 0.45, ex), portrait ? 0.7 : lerp(0.3, 0.15, ex), 0);
    camera.lookAt(target);

    // Leader-line anchors, projected to screen pixels.
    if (onLeader && fan.current) {
      // labels read while the parts hold still, and clear before the orbit
      const vis = explode > 0.55 && p < 0.64;
      const emit = (key: LeaderKey, obj: THREE.Object3D, local: [number, number, number]) => {
        v.set(...local);
        obj.localToWorld(v);
        v.project(camera);
        onLeader(key, (v.x * 0.5 + 0.5) * size.width, (-v.y * 0.5 + 0.5) * size.height, vis && v.z < 1);
      };
      emit("canopy", fan.current.canopy, [0.24, 0, 0]);
      emit("motor", fan.current.motorTop, [0.44, 0.06, 0]);
      emit("copper", fan.current.stator, [-0.36, 0, 0.05]);
      emit("downrod", fan.current.downrod, [0, 0.6, 0]);
      // label whichever blade tip is furthest right on screen (the rotor keeps turning)
      let best: THREE.Object3D | null = null;
      let bestX = -Infinity;
      for (const b of fan.current.blades) {
        v.set(0.75, 0, 0);
        b.localToWorld(v);
        v.project(camera);
        if (v.x > bestX) {
          bestX = v.x;
          best = b;
        }
      }
      if (best) emit("blades", best, [0.75, 0, 0]);
    }
  });

  return (
    <>
      <ambientLight ref={amb} intensity={0.18} color="#C9D6DF" />
      {/* key: warm, top-left */}
      <directionalLight ref={keyLight} position={[-4, 6, 4]} intensity={1.6} color="#EDEAE3" />
      {/* rims: copper behind-right, mist behind-left */}
      <directionalLight ref={rimA} position={[5, 1.5, -5]} intensity={1.6} color="#E39A6B" />
      <directionalLight ref={rimB} position={[-5, -1, -4]} intensity={1.4} color="#C9D6DF" />
      {/* specular highlight that follows the mouse across the metal */}
      <pointLight ref={spec} position={[0, 0, 2.4]} intensity={0} distance={7} decay={1.6} color="#EDEAE3" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={0.9} color="#EDEAE3" position={[0, 4, 2]} scale={[8, 1.2, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#E39A6B" position={[5, 0.5, -3]} rotation-y={-Math.PI / 3} scale={[3, 6, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#C9D6DF" position={[-5, 0, -2]} rotation-y={Math.PI / 3} scale={[3, 6, 1]} />
        <Lightformer form="ring" intensity={0.8} color="#EDEAE3" position={[0, -3, 3]} scale={2} />
      </Environment>

      <group ref={placeGroup} position={[fanX, fanY, 0]} scale={fanScale}>
        <group ref={tiltGroup}>
          <FanModel ref={fan} drive={fanDrive} body="#EDEAE3" blade="#F4F1EA" lite={mobile} />
        </group>
        <group ref={particlesGroup}>
          {!reduced && <AirParticles count={mobile ? 700 : 2400} drive={airDrive} size={mobile ? 60 : 52} />}
        </group>
      </group>

      {/* Selective bloom: only the copper windings glow, so painted metal never halos. */}
      {!mobile && !reduced && copper.length > 0 && (
        <EffectComposer multisampling={0}>
          <SelectiveBloom
            selection={copper}
            lights={[amb, keyLight, rimA, rimB, spec]}
            mipmapBlur
            luminanceThreshold={0.05}
            luminanceSmoothing={0.3}
            intensity={1.6}
            radius={0.65}
          />
        </EffectComposer>
      )}
    </>
  );
}

/** The hero canvas. Rendering pauses when off-screen (`active`), DPR capped at 2. */
export function HeroCanvas(props: Props) {
  const { active, mobile } = props;
  const [dpr, setDpr] = useState<[number, number]>(mobile ? [1, 1.5] : [1, 2]);
  return (
    <Canvas
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, -0.55, 8.6], fov: 30, near: 0.1, far: 60 }}
      gl={{ antialias: !mobile, powerPreference: "high-performance", alpha: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 0.95;
      }}
      style={{ position: "absolute", inset: 0 }}
      aria-hidden
    >
      <PerformanceMonitor onDecline={() => setDpr([1, 1])} />
      <Stage {...props} />
    </Canvas>
  );
}
