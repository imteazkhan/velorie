"use client";
import { useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { MODEL_HEIGHT, ProductModel, type ProductModelId } from "./Products";
import { StudioLight } from "./StudioLight";

/** Live model on a turntable. Drag, or use the arrow keys. */
export default function Viewer360({ id, name }: { id: ProductModelId; name: string }) {
  const spin = useRef<THREE.Group>(null);
  const [lid, setLid] = useState(false);
  const h = MODEL_HEIGHT[id];
  const jar = id === "fiora" || id === "notte";
  const reduce = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <div className="absolute inset-0">
      <div tabIndex={0} role="application" aria-label={`3D view of ${name}. Use the left and right arrow keys to turn it.`} className="h-full w-full touch-pan-y cursor-grab active:cursor-grabbing"
        onKeyDown={(e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d && spin.current) { e.preventDefault(); spin.current.rotation.y += d * 0.26; } }}>
        <Canvas dpr={[1, 1.75]} shadows="percentage" camera={{ fov: 24, position: [0, h * 0.35 + 0.5, jar ? 5.4 : h * 3.1] }} gl={{ alpha: true, antialias: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 0.94 }}>
          <StudioLight intensity={0.88} />
          <group ref={spin} scale={jar && lid ? 0.7 : 1}><group position={[jar && lid ? -0.55 : 0, -h / 2, 0]}><ProductModel id={id} lid={lid ? "beside" : "on"} /></group></group>
          <OrbitControls enableZoom={false} enablePan={false} enableDamping autoRotate={!reduce} autoRotateSpeed={0.9} minPolarAngle={0.6} maxPolarAngle={1.62} />
        </Canvas>
      </div>
      {jar && <button type="button" onClick={() => setLid(!lid)} className="absolute left-1/2 top-4 h-11 -translate-x-1/2 bg-ivory px-5 text-sm font-medium text-plum">{lid ? "Close the lid" : "Open the lid"}</button>}
    </div>
  );
}
