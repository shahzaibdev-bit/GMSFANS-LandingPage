"use client";

import { useFrame } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import * as THREE from "three";
import { EXPLODE, fanGeometry } from "./fanGeometry";
import { easeInOutCubic, range } from "@/lib/motion";

export interface FanParts {
  root: THREE.Group;
  canopy: THREE.Group;
  downrod: THREE.Group;
  motorTop: THREE.Group;
  motorBottom: THREE.Group;
  stator: THREE.Group;
  rotor: THREE.Group;
  blades: THREE.Group[];
  bottomCap: THREE.Group;
  /** Copper meshes (for selective bloom). */
  copper: THREE.Mesh[];
}

export interface FanDrive {
  /** 0 = assembled, 1 = fully exploded. */
  explode: number;
  /** Squash/stretch at the reassembly snap, 0..1 (pulse). */
  snap: number;
  /** Rad/s of the rotor. */
  spin: number;
  /** Copper glow 0..1. */
  glow: number;
}

interface Props {
  /** Written by the parent every frame (no React re-render). */
  drive?: React.RefObject<FanDrive>;
  body?: string;
  blade?: string;
  blades?: number;
  /** Fixed spin when no drive is given. */
  spin?: number;
  showCanopy?: boolean;
  /** Use cheaper materials (thumbnails, mobile). */
  lite?: boolean;
}

/**
 * A ceiling fan modelled procedurally as separate meshes (canopy, downrod, two motor-shell
 * halves, copper stator, rotor with arms and blades, bottom cap), so the hero can explode it.
 *
 * Swap-in slot for a real model: export a Draco-compressed .glb whose top-level nodes are named
 * canopy / downrod / motorTop / motorBottom / stator / rotor / bottomCap (blades as children of
 * rotor named blade0..n), then render <GLBFan url=…/> (see GLBFan.tsx) with the same `drive`.
 */
export const FanModel = forwardRef<FanParts, Props>(function FanModel(
  { drive, body = "#EDEAE3", blade = "#F4F1EA", blades = 3, spin = 1.2, showCanopy = true, lite = false },
  ref,
) {
  const g = fanGeometry();
  const root = useRef<THREE.Group>(null!);
  const canopy = useRef<THREE.Group>(null!);
  const downrod = useRef<THREE.Group>(null!);
  const motorTop = useRef<THREE.Group>(null!);
  const motorBottom = useRef<THREE.Group>(null!);
  const stator = useRef<THREE.Group>(null!);
  const rotor = useRef<THREE.Group>(null!);
  const bottomCap = useRef<THREE.Group>(null!);
  const bladeRefs = useRef<THREE.Group[]>([]);
  const armRefs = useRef<THREE.Mesh[]>([]);
  const copperRefs = useRef<THREE.Mesh[]>([]);
  const addCopper = (m: THREE.Mesh | null) => {
    if (m && !copperRefs.current.includes(m)) copperRefs.current.push(m);
  };

  useImperativeHandle(ref, () => ({
    root: root.current,
    canopy: canopy.current,
    downrod: downrod.current,
    motorTop: motorTop.current,
    motorBottom: motorBottom.current,
    stator: stator.current,
    rotor: rotor.current,
    blades: bladeRefs.current,
    bottomCap: bottomCap.current,
    copper: copperRefs.current,
  }));

  const mats = useMemo(() => {
    const metal = lite
      ? new THREE.MeshStandardMaterial({ color: body, metalness: 0.6, roughness: 0.38 })
      : new THREE.MeshPhysicalMaterial({
          color: body,
          metalness: 0.28,
          roughness: 0.36,
          clearcoat: 0.25,
          clearcoatRoughness: 0.4,
          envMapIntensity: 0.7,
          // brushed feel: anisotropy along the lathe direction
          anisotropy: 0.6,
        });
    const bladeMat = lite
      ? new THREE.MeshStandardMaterial({ color: blade, metalness: 0.1, roughness: 0.3 })
      : new THREE.MeshPhysicalMaterial({
          color: blade,
          metalness: 0.05,
          roughness: 0.18,
          clearcoat: 1,
          clearcoatRoughness: 0.08,
        });
    // lathe halves wind in opposite directions, so shells render both faces
    metal.side = THREE.DoubleSide;
    const steel = new THREE.MeshStandardMaterial({ color: "#2A303A", metalness: 0.9, roughness: 0.45 });
    const iron = new THREE.MeshStandardMaterial({ color: "#1B2028", metalness: 0.8, roughness: 0.5 });
    const copper = new THREE.MeshStandardMaterial({
      color: "#C26A3D",
      metalness: 1,
      roughness: 0.28,
      emissive: new THREE.Color("#C26A3D"),
      emissiveIntensity: 0.0,
      toneMapped: false,
    });
    return { metal, bladeMat, steel, iron, copper };
  }, [body, blade, lite]);
  // finishes swap materials: free the old ones on the GPU
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);

  const coils = useMemo(() => {
    const n = 12;
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return { a, x: Math.cos(a) * 0.31, z: Math.sin(a) * 0.31 };
    });
  }, []);

  const bladeAngles = useMemo(() => Array.from({ length: blades }, (_, i) => (i / blades) * Math.PI * 2), [blades]);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, dt) => {
    const d = drive?.current;
    const e = d ? easeInOutCubic(d.explode) : 0;
    const snap = d?.snap ?? 0;
    const w = d?.spin ?? spin;
    rotor.current.rotation.y += w * Math.min(dt, 1 / 30);

    // Each part lerps between home and exploded, with a slight stagger per part so the
    // explode reads as a sequence (canopy, shells, blades, downrod), never as one pop.
    const part = (delay: number) => easeInOutCubic(range(e, delay, delay + 0.7));
    canopy.current.position.copy(tmp.copy(EXPLODE.canopy).multiplyScalar(part(0.0))).y += 1.62;
    motorTop.current.position.copy(EXPLODE.motorTop).multiplyScalar(part(0.1));
    motorBottom.current.position.copy(EXPLODE.motorBottom).multiplyScalar(part(0.1));
    bottomCap.current.position.copy(EXPLODE.bottomCap).multiplyScalar(part(0.15));
    bottomCap.current.position.y -= 0.19;
    const dr = part(0.3);
    // arcs out to the side as it drops, so it never passes through the windings
    downrod.current.position.set(EXPLODE.downrod.x * dr - Math.sin(dr * Math.PI) * 1.1, 0.85 + EXPLODE.downrod.y * dr, EXPLODE.downrod.z * dr + Math.sin(dr * Math.PI) * 0.6);
    // the downrod drops below the fan and lies flat, like a part laid out on the bench
    downrod.current.rotation.z = dr * (Math.PI / 2);
    const br = part(0.2);
    bladeRefs.current.forEach((b) => {
      if (!b) return;
      b.position.x = 0.7 + EXPLODE.bladeRadial * br;
      b.position.y = -0.02 - 0.12 * br;
    });
    armRefs.current.forEach((a) => {
      if (a) a.position.x = 0.3 + EXPLODE.armRadial * br;
    });
    const glow = d?.glow ?? 0;
    mats.copper.emissiveIntensity = 0.05 + glow * 1.4;

    // Squash and stretch at the snap: wider + shorter, then back (landing moment only).
    const sq = Math.sin(snap * Math.PI) * 0.12;
    root.current.scale.set(1 + sq, 1 - sq * 1.4, 1 + sq);
  });

  return (
    <group ref={root}>
      <group ref={canopy} position={[0, 1.62, 0]}>
        {showCanopy && <mesh geometry={g.canopy} material={mats.metal} />}
      </group>
      <group ref={downrod} position={[0, 0.85, 0]}>
        <mesh geometry={g.downrod} material={mats.metal} />
      </group>
      <group ref={motorTop}>
        <mesh geometry={g.motorTop} material={mats.metal} />
      </group>
      <group ref={stator}>
        <mesh geometry={g.statorCore} material={mats.steel} />
        <mesh geometry={g.statorInner} material={mats.iron} />
        <mesh ref={addCopper} geometry={g.windingBand} material={mats.copper} position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <mesh ref={addCopper} geometry={g.windingBand} material={mats.copper} position={[0, -0.06, 0]} rotation={[Math.PI / 2, 0, 0]} />
        {coils.map((c, i) => (
          <mesh
            key={i}
            ref={addCopper}
            geometry={g.coil}
            material={mats.copper}
            position={[c.x, 0, c.z]}
            rotation={[0, -c.a, 0]}
          />
        ))}
        <mesh geometry={g.shaft} material={mats.steel} />
      </group>
      <group ref={motorBottom}>
        <mesh geometry={g.motorBottom} material={mats.metal} />
      </group>
      <group ref={bottomCap} position={[0, -0.19, 0]}>
        <mesh geometry={g.bottomCap} material={mats.metal} />
      </group>
      <group ref={rotor}>
        {bladeAngles.map((a, i) => (
          <group key={i} rotation={[0, a, 0]}>
            <mesh
              ref={(m) => {
                if (m) armRefs.current[i] = m;
              }}
              geometry={g.arm}
              material={mats.iron}
              position={[0.3, -0.03, 0]}
            />
            <group
              ref={(b) => {
                if (b) bladeRefs.current[i] = b;
              }}
              position={[0.7, -0.02, 0]}
            >
              {/* pitch: blades are angled ~11° to push air down */}
              <mesh geometry={g.blade} material={mats.bladeMat} rotation={[0.19, 0, 0]} />
            </group>
          </group>
        ))}
      </group>
    </group>
  );
});
