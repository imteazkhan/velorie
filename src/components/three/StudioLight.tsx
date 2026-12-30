"use client";
import { Environment, Lightformer } from "@react-three/drei";

/** Softbox environment, generated on the GPU so no HDR file is downloaded. */
export function StudioLight({ shadowSize = 1024, intensity = 1, sun = 2.1, reach = 3 }: { shadowSize?: number; intensity?: number; sun?: number; reach?: number }) {
  return (
    <>
      <Environment resolution={256} frames={1} environmentIntensity={intensity}>
        <color attach="background" args={["#d9b9c4"]} />
        <Lightformer form="rect" intensity={5} color="#fff6f0" position={[-4, 3, 3]} scale={[2.2, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={3.2} color="#ffe6ee" position={[4.5, 2, 1.5]} scale={[1.2, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={3} color="#ffffff" position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[6, 6, 1]} />
        <Lightformer form="rect" intensity={0.6} color="#7a4668" position={[0, -4, 0]} rotation-x={-Math.PI / 2} scale={[10, 10, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#ffd9e4" position={[0, 1.5, -5]} scale={[8, 4, 1]} />
      </Environment>
      <directionalLight
        name="key" position={[-2.6, 5, 3.4]} intensity={sun} color="#fff2ea" castShadow
        shadow-mapSize={[shadowSize, shadowSize]} shadow-bias={-0.0022} shadow-normalBias={0.012} shadow-radius={5}
        shadow-camera-left={-reach} shadow-camera-right={reach} shadow-camera-top={reach} shadow-camera-bottom={-reach} shadow-camera-near={reach > 3 ? -8 : 0.5} shadow-camera-far={reach > 3 ? 26 : 14}
      />
      <directionalLight position={[3, 2.5, -4]} intensity={0.9} color="#ffd3e0" />
    </>
  );
}
