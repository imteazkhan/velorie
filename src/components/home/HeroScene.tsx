"use client";
import { useEffect, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { Flower } from "@/components/three/Flower";
import { FallingPetals } from "@/components/three/FallingPetals";
import { FioraJar } from "@/components/three/Products";
import type { Score } from "./score";
import { StudioLight } from "@/components/three/StudioLight";


function Stage({ score, lite }: { score: RefObject<Score>; lite: boolean }) {
  const root = useRef<THREE.Group>(null), bloom = useRef<THREE.Group>(null), jar = useRef<THREE.Group>(null), lid = useRef<THREE.Group>(null);
  const { camera, size } = useThree();
  const look = useRef(new THREE.Vector3());

  useFrame(({ clock, pointer }, dt) => {
    const s = score.current, t = clock.elapsedTime;
    if (!root.current || !bloom.current || !jar.current || !lid.current) return;
    const portrait = size.width / size.height < 0.85;
    const float = Math.sin(t * 0.7);

    // Desktop: the flower starts right of the copy. Portrait: it starts below it.
    root.current.position.set(portrait ? 0 : s.x * Math.min(1.32, (size.width / size.height) * 0.74), (portrait ? -s.x * 1.55 : 0) + float * 0.025, 0);
    bloom.current.position.y = s.bloomY;
    bloom.current.scale.setScalar(s.bloomS);
    bloom.current.visible = s.bloomS > 0.02;
    bloom.current.rotation.y = t * 0.04 + s.open * 0.9;
    bloom.current.rotation.z = Math.sin(t * 0.45) * 0.022 * (1 - s.open * 0.6);

    jar.current.visible = s.open > 0.16;
    jar.current.position.y = s.jarY + Math.sin(t * 0.9 + 1) * 0.018 * s.jarS;
    jar.current.scale.setScalar(s.jarS);
    jar.current.rotation.set(s.tilt, s.spin, Math.sin(t * 0.6) * 0.012);

    // The lid lifts straight up first, then drifts aside and turns to show its mark.
    const up = THREE.MathUtils.smoothstep(s.lid, 0, 0.45), out = THREE.MathUtils.smootherstep(s.lid, 0.3, 1);
    const side = portrait ? 0.62 : 1.22;
    lid.current.position.set(out * side, 0.645 + up * 0.44 + out * (portrait ? 0.62 : 0.12) + out * Math.sin(t * 0.8) * 0.03, -out * 0.35);
    lid.current.rotation.set(out * 1.12, out * -0.35 + out * Math.sin(t * 0.5) * 0.1, out * -0.38);

    const far = portrait ? 1.42 : 1;
    const k = 1 - Math.exp(-dt * 3);
    const px = lite ? 0 : pointer.x * 0.16, py = lite ? 0 : pointer.y * 0.08;
    camera.position.x += (px - camera.position.x) * k;
    camera.position.y = s.camY * (portrait ? 1.12 : 1) + py;
    camera.position.z = s.camZ * far;
    look.current.set(0, s.lookY, 0);
    camera.lookAt(look.current);
  });

  return (
    <>
      <group ref={root}>
        <group ref={bloom}><Flower open={() => score.current.open} count={lite ? 54 : 88} detail={lite ? [14, 18] : [16, 22]} /></group>
        <group ref={jar}><FioraJar lidRef={lid} /></group>
      </group>
      <FallingPetals count={lite ? 14 : 34} amount={() => score.current.petals} rush={() => score.current.rush} />
    </>
  );
}

/** Compiles shaders up front, then reports the first finished frames. */
function Ready({ onReady }: { onReady: () => void }) {
  const { gl, scene, camera } = useThree();
  const frames = useRef(0);
  useEffect(() => { gl.compile(scene, camera); }, [gl, scene, camera]);
  useFrame(() => { if (++frames.current === 4) onReady(); });
  return null;
}

export default function HeroScene({ score, active, lite, onReady, onLost }: { score: RefObject<Score>; active: boolean; lite: boolean; onReady: () => void; onLost: () => void }) {
  const set = useRef<((d: number) => void) | null>(null);
  const max = Math.min(typeof devicePixelRatio === "number" ? devicePixelRatio : 1, lite ? 1.5 : 1.75);
  return (
    <Canvas
      aria-hidden shadows="percentage" frameloop={active ? "always" : "never"} dpr={max}
      camera={{ fov: 28, near: 0.1, far: 40, position: [0, 0.75, 6] }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 0.94 }}
      onCreated={({ gl, setDpr }) => { set.current = setDpr; gl.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); onLost(); }); }}
    >
      <PerformanceMonitor bounds={() => [38, 58]} flipflops={3} onChange={({ factor }) => set.current?.(Math.max(0.8, Math.round(max * (0.6 + factor * 0.4) * 10) / 10))}>
        <StudioLight shadowSize={lite ? 512 : 1024} intensity={0.88} />
        <Stage score={score} lite={lite} />
        <Ready onReady={onReady} />
      </PerformanceMonitor>
    </Canvas>
  );
}
