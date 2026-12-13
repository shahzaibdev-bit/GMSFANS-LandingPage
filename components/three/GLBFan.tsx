"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import type { FanDrive } from "./FanModel";
import { EXPLODE } from "./fanGeometry";

/**
 * Swap slot for a real GMS fan model. Export a Draco-compressed .glb (gltf-transform or Blender)
 * whose top-level nodes are named canopy, downrod, motorTop, motorBottom, stator, rotor and
 * bottomCap, with the blades as children of rotor (blade0..n). Put it in /public/models and
 * render <GLBFan url="/models/royal-deluxe.glb" drive={drive} /> instead of <FanModel>: the hero
 * drives explode/spin through the same FanDrive, so the scroll story keeps working.
 * Not used yet: the procedural FanModel stands in until the model exists.
 */
export function GLBFan({ url, drive }: { url: string; drive: React.RefObject<FanDrive> }) {
  const { scene } = useGLTF(url, true);
  const parts = useMemo(() => {
    const get = (n: string) => scene.getObjectByName(n) ?? null;
    const p = {
      canopy: get("canopy"),
      downrod: get("downrod"),
      motorTop: get("motorTop"),
      motorBottom: get("motorBottom"),
      bottomCap: get("bottomCap"),
      rotor: get("rotor"),
      blades: (get("rotor")?.children ?? []).filter((c) => c.name.startsWith("blade")),
    };
    const rest = new Map<THREE.Object3D, THREE.Vector3>();
    [p.canopy, p.downrod, p.motorTop, p.motorBottom, p.bottomCap, ...p.blades].forEach((o) => o && rest.set(o, o.position.clone()));
    return { ...p, rest };
  }, [scene]);

  useFrame((_, dt) => {
    const d = drive.current;
    const e = d.explode;
    const off = (o: THREE.Object3D | null, v: THREE.Vector3) => {
      if (!o) return;
      const r = parts.rest.get(o)!;
      o.position.copy(r).addScaledVector(v, e);
    };
    off(parts.canopy, EXPLODE.canopy);
    off(parts.downrod, EXPLODE.downrod);
    off(parts.motorTop, EXPLODE.motorTop);
    off(parts.motorBottom, EXPLODE.motorBottom);
    off(parts.bottomCap, EXPLODE.bottomCap);
    parts.blades.forEach((b) => {
      const r = parts.rest.get(b)!;
      const dir = r.clone().setY(0).normalize();
      b.position.copy(r).addScaledVector(dir, EXPLODE.bladeRadial * e);
    });
    if (parts.rotor) parts.rotor.rotation.y += d.spin * dt;
  });

  return <primitive object={scene} />;
}
