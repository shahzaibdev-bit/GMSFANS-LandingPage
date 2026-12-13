"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { FanModel, type FanDrive } from "./FanModel";
import { clamp, easeInOutCubic, lerp, range } from "@/lib/motion";

/**
 * One canvas behind the horizontal process track. The camera pans with the track, so objects
 * live "in" their panels: the spool (01) unwinds a wire that flies into the stator (02) and
 * winds it coil by coil; the fan's parts fly in and snap (03), then ride the line into the
 * quality panel (04). `progress` is 0..1 across the whole track (4 panel widths).
 */

const COILS = 12;
const TURNS = 9;
const SEG_PER_COIL = 180;

function useCopper(glow = 0.25) {
  return useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#C26A3D",
        metalness: 1,
        roughness: 0.3,
        emissive: new THREE.Color("#C26A3D"),
        emissiveIntensity: glow,
      }),
    [glow],
  );
}

function Scene({ progress, mobile }: { progress: React.RefObject<number>; mobile: boolean }) {
  const { camera, size } = useThree();
  const copper = useCopper(0.32);
  const graphite = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2A303A", metalness: 0.7, roughness: 0.45 }), []);
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8A93A0", metalness: 0.9, roughness: 0.35 }), []);

  const spool = useRef<THREE.Group>(null!);
  const winding = useRef<THREE.Mesh>(null!);
  const wire = useRef<THREE.Mesh>(null!);
  const stator = useRef<THREE.Group>(null!);
  const coilRefs = useRef<THREE.Mesh[]>([]);
  const fanGroup = useRef<THREE.Group>(null!);
  const fanDrive = useRef<FanDrive>({ explode: 1, snap: 0, spin: 0, glow: 0.3 });
  const smooth = useRef(0);

  // World width of one viewport at z=0: the panel pitch.
  const dist = 8;
  const fov = 30;
  const vh = 2 * dist * Math.tan(((fov / 2) * Math.PI) / 180);
  const W = vh * (size.width / size.height);
  const portrait = size.width / size.height < 0.9;
  const offX = portrait ? 0 : W * 0.12;
  const offY = portrait ? vh * 0.17 : 0;
  const objScale = portrait ? clamp(W / 4.6, 0.45, 0.8) : 0.82;

  const spoolPos = useMemo(() => new THREE.Vector3(offX, offY, 0), [offX, offY]);
  const statorPos = useMemo(() => new THREE.Vector3(W + offX, offY, 0), [W, offX, offY]);

  // The wire: leaves the top of the spool, arcs across the gap, lands on the stator.
  const wireGeo = useMemo(() => {
    const a = spoolPos.clone().add(new THREE.Vector3(0.2, 0.8 * objScale, 0.3));
    const b = statorPos.clone().add(new THREE.Vector3(-0.9 * objScale, 0.4 * objScale, 0.2));
    const curve = new THREE.CatmullRomCurve3([
      a,
      a.clone().add(new THREE.Vector3(W * 0.18, 1.1, 0.6)),
      new THREE.Vector3((a.x + b.x) / 2, Math.max(a.y, b.y) + 1.4, 0.9),
      b.clone().add(new THREE.Vector3(-W * 0.18, 0.9, 0.5)),
      b,
    ]);
    return new THREE.TubeGeometry(curve, 320, 0.022, 6, false);
  }, [spoolPos, statorPos, W, objScale]);

  // Coils: a helix of wire around each stator tooth, so the winding can draw turn by turn.
  const coilGeos = useMemo(() => {
    return Array.from({ length: COILS }, (_, k) => {
      const a = (k / COILS) * Math.PI * 2;
      const u = new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
      const w = new THREE.Vector3(-Math.sin(a), Math.cos(a), 0);
      const z = new THREE.Vector3(0, 0, 1);
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= SEG_PER_COIL; i++) {
        const s = i / SEG_PER_COIL;
        const th = s * Math.PI * 2 * TURNS;
        const r = 0.5 + 0.36 * s;
        pts.push(
          u.clone().multiplyScalar(r).add(w.clone().multiplyScalar(Math.cos(th) * 0.11)).add(z.clone().multiplyScalar(Math.sin(th) * 0.13)),
        );
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), SEG_PER_COIL * 2, 0.016, 5, false);
    });
  }, []);

  const teeth = useMemo(() => Array.from({ length: COILS }, (_, k) => (k / COILS) * Math.PI * 2), []);

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 1 / 30);
    smooth.current += (progress.current - smooth.current) * (1 - Math.pow(0.0005, dt));
    const p4 = smooth.current * 4; // 0..4 across panels
    const t = state.clock.elapsedTime;

    // Camera pans with the track.
    camera.position.set(p4 * W, 0.2, dist);
    camera.lookAt(p4 * W, 0.1, 0);

    // 01 · spool spins as the wire pays out; its winding thins.
    const unwind = range(p4, 0.1, 0.8);
    spool.current.rotation.x = -unwind * Math.PI * 6 - t * 0.15;
    const r = lerp(1, 0.72, unwind);
    winding.current.scale.set(r, 1, r);
    const idx = wire.current.geometry.index;
    if (idx) wire.current.geometry.setDrawRange(0, Math.floor((idx.count * easeInOutCubic(unwind)) / 3) * 3);

    // 02 · coils wind one after another (staggered, scrubbed).
    const wind = range(p4, 0.55, 1.5);
    coilRefs.current.forEach((m, k) => {
      if (!m) return;
      const start = (k / COILS) * 0.7;
      const local = range(wind, start, start + 0.3);
      const ic = m.geometry.index;
      if (ic) m.geometry.setDrawRange(0, Math.floor((ic.count * local) / 3) * 3);
    });
    stator.current.rotation.z = -wind * 0.6;

    // 03 · parts fly in and click; 04 · the finished fan rides the line into Quality.
    const assemble = range(p4, 1.55, 2.15);
    fanDrive.current.explode = 1 - easeInOutCubic(assemble);
    const snap = range(p4, 2.1, 2.35);
    fanDrive.current.snap = snap > 0 && snap < 1 ? snap : 0;
    fanDrive.current.spin = assemble >= 1 ? 2.4 : 0.2;
    fanDrive.current.glow = 0.25;
    const ride = easeInOutCubic(range(p4, 2.45, 3.05));
    fanGroup.current.position.set(lerp(2 * W, 3 * W, ride) + offX, offY + Math.sin(t * 0.9) * 0.04, 0);
  });

  return (
    <>
      <ambientLight intensity={0.2} color="#C9D6DF" />
      <directionalLight position={[-3, 5, 5]} intensity={1.5} color="#EDEAE3" />
      <directionalLight position={[5, 1, -4]} intensity={1.8} color="#E39A6B" />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#EDEAE3" position={[0, 4, 3]} scale={[10, 1.5, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#C9D6DF" position={[-5, 0, 3]} scale={[2, 6, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#E39A6B" position={[5, 0, -3]} scale={[3, 6, 1]} />
      </Environment>

      {/* 01 · spool */}
      <group position={spoolPos} scale={objScale * 0.85} rotation={[0.3, -0.75, 0]}>
        <group ref={spool} rotation={[0, 0, Math.PI / 2]}>
          <group rotation={[0, 0, 0]}>
            <mesh material={graphite} position={[0, 0.72, 0]}>
              <cylinderGeometry args={[1.05, 1.05, 0.08, 64]} />
            </mesh>
            <mesh material={graphite} position={[0, -0.72, 0]}>
              <cylinderGeometry args={[1.05, 1.05, 0.08, 64]} />
            </mesh>
            <mesh material={graphite}>
              <cylinderGeometry args={[0.32, 0.32, 1.44, 32]} />
            </mesh>
            <mesh ref={winding} material={copper}>
              <cylinderGeometry args={[0.92, 0.92, 1.36, 64, 1]} />
            </mesh>
          </group>
        </group>
      </group>
      <mesh ref={wire} geometry={wireGeo} material={copper} />

      {/* 02 · stator, coil by coil */}
      <group position={statorPos} scale={objScale} rotation={[0.55, -0.45, 0]}>
        <group ref={stator}>
          <mesh material={steel}>
            <torusGeometry args={[1.0, 0.09, 16, 96]} />
          </mesh>
          <mesh material={steel}>
            <cylinderGeometry args={[0.42, 0.42, 0.3, 48, 1, true]} />
          </mesh>
          {teeth.map((a, k) => (
            <mesh key={k} material={steel} position={[Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0]} rotation={[0, 0, a]}>
              <boxGeometry args={[0.52, 0.1, 0.18]} />
            </mesh>
          ))}
          {coilGeos.map((g, k) => (
            <mesh
              key={k}
              geometry={g}
              material={copper}
              ref={(m) => {
                if (m) coilRefs.current[k] = m;
              }}
            />
          ))}
        </group>
      </group>

      {/* 03–04 · assembly, then the line */}
      <group ref={fanGroup} position={[2 * W + offX, offY, 0]}>
        <group scale={objScale * 0.62} rotation={[0.42, 0, 0]}>
          <FanModel drive={fanDrive} lite={mobile} />
        </group>
      </group>
    </>
  );
}

export function ProcessCanvas({ progress, active, mobile }: { progress: React.RefObject<number>; active: boolean; mobile: boolean }) {
  return (
    <Canvas
      dpr={mobile ? [1, 1.5] : [1, 2]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0.2, 8], fov: 30 }}
      gl={{ antialias: !mobile, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 0.95;
      }}
      style={{ position: "absolute", inset: 0 }}
      aria-hidden
    >
      <Scene progress={progress} mobile={mobile} />
    </Canvas>
  );
}
