"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  createFlowerGeometry, createFlowerUniforms, createPetalDepthMaterial, createPetalMaterial, PEONY, type FlowerPalette,
} from "./petalMaterial";

type Props = {
  /** 0 = closed bud, 1 = full bloom. A getter lets scroll drive it without re-rendering React. */
  open: number | (() => number);
  count?: number;
  detail?: [number, number];
  palette?: FlowerPalette;
  stem?: boolean;
  sway?: number;
  light?: [number, number, number];
};

function leafGeometry(length: number, width: number, bend: number) {
  const g = new THREE.PlaneGeometry(1, 1, 10, 20);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2;
    const v = p.getY(i) + 0.5;
    const w = width * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.75)), 0.9) + 0.004;
    const a = bend * v;
    p.setXYZ(i, u * w, Math.cos(a) * v * length, Math.sin(a) * v * length + Math.abs(u) * w * 0.35);
  }
  g.computeVertexNormals();
  return g;
}

/** Golden stamens and the deep pink heart that show once the petals part. */
function Heart({ grow }: { grow: () => number }) {
  const group = useRef<THREE.Group>(null);
  const N = 90;
  const setup = (m: THREE.InstancedMesh | null, tip: boolean) => {
    if (!m) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < N; i++) {
      const az = i * 2.39996, lean = 0.12 + (i / N) * 0.75, len = 0.26 + ((i * 0.37) % 1) * 0.12;
      const dir = new THREE.Vector3(Math.sin(lean) * Math.cos(az), Math.cos(lean), Math.sin(lean) * Math.sin(az));
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      o.position.copy(dir).multiplyScalar(tip ? len : len / 2);
      o.scale.set(1, tip ? 1 : len, 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  };
  useFrame(() => group.current?.scale.setScalar(0.25 + grow() * 0.85));
  return (
    <group ref={group} position={[0, 0.04, 0]}>
      <mesh scale={[1, 0.35, 1]} receiveShadow><sphereGeometry args={[0.4, 32, 16]} /><meshStandardMaterial color="#c6578a" roughness={0.8} /></mesh>
      <instancedMesh ref={(m) => setup(m, false)} args={[undefined, undefined, N]} castShadow receiveShadow><cylinderGeometry args={[0.006, 0.008, 1, 6]} /><meshStandardMaterial color="#f3cf9a" roughness={0.7} /></instancedMesh>
      <instancedMesh ref={(m) => setup(m, true)} args={[undefined, undefined, N]} castShadow receiveShadow><capsuleGeometry args={[0.014, 0.04, 4, 8]} /><meshStandardMaterial color="#e8ab4c" roughness={0.75} /></instancedMesh>
    </group>
  );
}

export function Flower({ open, count = 84, detail = [18, 24], palette = PEONY, stem = true, sway = 1, light = [-0.5, 0.7, -0.6] }: Props) {
  const uniforms = useMemo(() => createFlowerUniforms(palette), [palette]);
  const geometry = useMemo(() => createFlowerGeometry(count, detail[0], detail[1]), [count, detail[0], detail[1]]); // eslint-disable-line
  const material = useMemo(() => createPetalMaterial(uniforms), [uniforms]);
  const depth = useMemo(() => createPetalDepthMaterial(uniforms), [uniforms]);
  const sepals = useRef<THREE.Group>(null);

  const sepalGeo = useMemo(() => leafGeometry(0.62, 0.2, 0.5), []);
  const leafGeo = useMemo(() => leafGeometry(1.7, 0.34, 0.9), []);
  const stemGeo = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.02, 0), new THREE.Vector3(0.02, -0.8, 0), new THREE.Vector3(0.16, -1.8, 0.05), new THREE.Vector3(0.5, -3.4, 0.1),
        ]), 40, 0.05, 12),
    [],
  );
  const green = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#6f7f58", roughness: 0.55, side: THREE.DoubleSide, sheen: 0.3, sheenColor: new THREE.Color("#d7c9b4") }), []);

  useEffect(() => () => { geometry.dispose(); material.dispose(); depth.dispose(); }, [geometry, material, depth]);

  useFrame(({ clock }) => {
    const o = typeof open === "function" ? open() : open;
    uniforms.uOpen.value = o;
    uniforms.uTime.value = clock.elapsedTime;
    uniforms.uSway.value = sway;
    uniforms.uLight.value.set(...light).normalize();
    sepals.current?.children.forEach((c) => { (c.children[0] as THREE.Object3D).rotation.x = 0.85 + o * 0.75; });
  });

  return (
    <group>
      <mesh geometry={geometry} material={material} customDepthMaterial={depth} castShadow receiveShadow frustumCulled={false} />
      <Heart grow={() => uniforms.uOpen.value} />
      {stem && (
        <group>
          <mesh geometry={stemGeo} material={green} castShadow receiveShadow />
          <group ref={sepals} position={[0, -0.02, 0]}>
            {[0, 1, 2, 3, 4].map((i) => (
              <group key={i} rotation={[0, (i / 5) * Math.PI * 2, 0]}>
                <mesh geometry={sepalGeo} material={green} castShadow receiveShadow />
              </group>
            ))}
          </group>
          <mesh geometry={leafGeo} material={green} position={[0.05, -1.1, 0]} rotation={[0.35, 1.2, 0.1]} castShadow receiveShadow />
          <mesh geometry={leafGeo} material={green} position={[0.12, -1.6, 0]} rotation={[0.45, -1.7, 0]} scale={0.85} castShadow receiveShadow />
        </group>
      )}
    </group>
  );
}
