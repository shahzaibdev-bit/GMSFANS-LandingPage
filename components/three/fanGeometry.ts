import * as THREE from "three";

/**
 * Procedural ceiling-fan geometry, built once and shared by every fan on the site.
 * Units: 1 ≈ 40 cm. Blade tip radius ≈ 2.06 (a 56" sweep reads correctly against the motor).
 */

const lathe = (pts: [number, number][], seg = 64) =>
  new THREE.LatheGeometry(
    pts.map(([r, y]) => new THREE.Vector2(r, y)),
    seg,
  );

let cache: ReturnType<typeof build> | null = null;

function build() {
  // Canopy: a shallow bell that meets the ceiling.
  const canopy = lathe([
    [0.0, 0.13],
    [0.16, 0.13],
    [0.22, 0.09],
    [0.24, 0.0],
    [0.2, -0.07],
    [0.07, -0.1],
    [0.0, -0.1],
  ]);

  const downrod = new THREE.CylinderGeometry(0.032, 0.032, 1.2, 20);

  // Motor shell, split into two halves so it can open.
  const motorTop = lathe([
    [0.0, 0.2],
    [0.12, 0.2],
    [0.3, 0.185],
    [0.4, 0.14],
    [0.445, 0.07],
    [0.455, 0.0],
  ]);
  const motorBottom = lathe([
    [0.455, 0.0],
    [0.445, -0.07],
    [0.4, -0.13],
    [0.3, -0.17],
    [0.14, -0.19],
    [0.0, -0.19],
  ]);
  const bottomCap = lathe([
    [0.0, 0.0],
    [0.12, 0.0],
    [0.11, -0.05],
    [0.07, -0.09],
    [0.0, -0.1],
  ]);

  // Stator: laminated steel core + copper windings.
  const statorCore = new THREE.CylinderGeometry(0.31, 0.31, 0.13, 48, 1, true);
  const statorInner = new THREE.CylinderGeometry(0.16, 0.16, 0.13, 32, 1, true);
  const coil = new THREE.TorusGeometry(0.058, 0.03, 12, 28);
  const windingBand = new THREE.TorusGeometry(0.31, 0.022, 12, 96);
  const shaft = new THREE.CylinderGeometry(0.045, 0.045, 0.5, 16);

  // Blade arm (iron bracket).
  const arm = new THREE.BoxGeometry(0.42, 0.025, 0.07);
  arm.translate(0.21, 0, 0);

  // Blade: tapered paddle, extruded thin with a soft bevel, lying flat (length along +X).
  const s = new THREE.Shape();
  s.moveTo(0, -0.075);
  s.lineTo(1.22, -0.15);
  s.quadraticCurveTo(1.42, -0.155, 1.44, 0.0);
  s.quadraticCurveTo(1.42, 0.175, 1.22, 0.17);
  s.lineTo(0, 0.085);
  s.closePath();
  const blade = new THREE.ExtrudeGeometry(s, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.008,
    bevelSegments: 3,
    curveSegments: 24,
  });
  blade.rotateX(-Math.PI / 2);
  blade.computeVertexNormals();

  return { canopy, downrod, motorTop, motorBottom, bottomCap, statorCore, statorInner, coil, windingBand, shaft, arm, blade };
}

export function fanGeometry() {
  if (!cache) cache = build();
  return cache;
}

/** Positions of the exploded parts relative to home. */
export const EXPLODE = {
  canopy: new THREE.Vector3(0, 0.7, 0),
  downrod: new THREE.Vector3(0, -2.45, 0.25),
  motorTop: new THREE.Vector3(0, 0.5, 0),
  motorBottom: new THREE.Vector3(0, -0.5, 0),
  bottomCap: new THREE.Vector3(0, -0.85, 0),
  bladeRadial: 1.15,
  armRadial: 0.28,
};
