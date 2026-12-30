"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** One loose petal, about one unit long, with vertex colours from blush rim to deep base. */
export function petalGeometry(seed = 1, segU = 22, segV = 44) {
  const g = new THREE.PlaneGeometry(2, 1, segU, segV);
  const p = g.attributes.position;
  const col = new Float32Array(p.count * 3);
  const deep = new THREE.Color("#c25688"), mid = new THREE.Color("#eba2c0"), pale = new THREE.Color("#fbdde7");
  const c = new THREE.Color();
  const k = (n: number) => { const s = Math.sin(seed * 12.9 + n * 78.2) * 43758.5; return s - Math.floor(s); };
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), v = p.getY(i) + 0.5;
    const w = (0.3 + k(1) * 0.1) * (0.16 + 0.84 * THREE.MathUtils.smoothstep(v, 0, 0.62)) * Math.sqrt(Math.max(0, 1 - 0.86 * v ** 7));
    const vv = v * (1 + (0.022 * Math.sin(u * 5 + seed) - 0.24 * u * u) * v ** 3);
    const bend = 0.5 + k(2) * 0.9;
    const ruffle = Math.sin(u * 6 + v * 5 + seed) * 0.03 * v * (0.3 + u * u);
    p.setXYZ(i, u * w, Math.sin(vv * bend) / bend, (1 - Math.cos(vv * bend)) / bend * 0.9 + u * u * w * (0.25 + k(3) * 0.2) + ruffle);
    const g2 = v + Math.sin(u * 22 + seed) * 0.03;
    c.copy(deep).lerp(mid, THREE.MathUtils.smoothstep(g2, 0, 0.4)).lerp(pale, THREE.MathUtils.smoothstep(g2, 0.3, 1) * 0.85);
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

export function petalMeshMaterial() {
  return new THREE.MeshPhysicalMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.6, sheen: 0.3, sheenColor: new THREE.Color("#ffdfe9"), emissive: new THREE.Color("#d97fa5"), emissiveIntensity: 0.12 });
}

/** Petals drifting through the frame. `amount` (0..1) scales them in; `rush` lifts them past the camera. */
export function FallingPetals({ count = 26, amount, rush }: { count?: number; amount: () => number; rush: () => number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => petalGeometry(3, 10, 16), []);
  const mat = useMemo(() => petalMeshMaterial(), []);
  const seeds = useMemo(() => Array.from({ length: count }, (_, i) => {
    const r = (n: number) => { const s = Math.sin(i * 91.7 + n * 47.3) * 43758.5; return s - Math.floor(s); };
    return { x: (r(1) - 0.5) * 8.5, y: r(2), z: -3 + r(3) * 6.4, s: 0.16 + r(4) * 0.2, v: 0.018 + r(5) * 0.03, a: r(6) * 6.28, b: r(7) * 6.28 };
  }), [count]);
  const o = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const m = ref.current;
    if (!m) return;
    const t = clock.elapsedTime, am = amount(), ru = rush();
    seeds.forEach((s, i) => {
      const y = (((s.y - t * s.v + ru * (0.6 + s.v * 14)) % 1) + 1) % 1;
      o.position.set(s.x + Math.sin(t * 0.4 + s.a) * 0.35, y * 7.5 - 3.4, s.z + ru * 1.2);
      o.rotation.set(s.a + t * 0.25, s.b + t * 0.18 + ru * 2, s.a * 0.5 + Math.sin(t * 0.5 + s.b) * 0.5);
      // Fade by size at the wrap-around so petals never pop.
      o.scale.setScalar(s.s * am * Math.min(1, y * 6, (1 - y) * 6));
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={ref} args={[geo, mat, count]} frustumCulled={false} />;
}
