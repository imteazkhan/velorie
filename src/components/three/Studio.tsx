"use client";
import { useEffect, useMemo } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Flower } from "./Flower";
import { FioraJar, LuceBottle, NotteJar, ProductModel, RosaBottle, MODEL_HEIGHT, type ProductModelId } from "./Products";
import { StudioLight } from "./StudioLight";
import { petalGeometry, petalMeshMaterial } from "./FallingPetals";
import { IVORY, PEONY, ROSE } from "./petalMaterial";

type Shot = {
  size: [number, number];
  bg?: string;
  cam: [number, number, number];
  look: [number, number, number];
  fov: number;
  env?: number;
  sun?: number;
  reach?: number;
  /** Extra light travel per sample; larger = softer shadows. */
  soft?: number;
  scene: React.ReactNode;
};

function LoosePetal({ seed = 1, ...p }: { seed?: number } & React.ComponentProps<"group">) {
  const g = useMemo(() => petalGeometry(seed), [seed]);
  const m = useMemo(() => petalMeshMaterial(), []);
  return <group {...p}><mesh geometry={g} material={m} castShadow receiveShadow /></group>;
}

function Plaster({ color = "#ecc9d2", ...p }: { color?: string; children: React.ReactNode } & React.ComponentProps<"mesh">) {
  return <mesh castShadow receiveShadow {...p}>{p.children}<meshStandardMaterial color={color} roughness={0.92} /></mesh>;
}

function Floor({ y = 0, color = "#eccbd4" }: { y?: number; color?: string }) {
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color={color} roughness={0.85} /></mesh>;
}

/** A loggia wall: a row of round-headed arches cut through thick plaster. */
function Arcade({ n = 3, w = 1.9, h = 2.5, gap = 0.7, depth = 0.8, top = 1.4, ...p }: { n?: number; w?: number; h?: number; gap?: number; depth?: number; top?: number } & React.ComponentProps<"group">) {
  const geo = useMemo(() => {
    const total = n * w + (n + 1) * gap + 14;
    const H = h + w / 2 + top;
    const s = new THREE.Shape();
    s.moveTo(-total / 2, 0); s.lineTo(total / 2, 0); s.lineTo(total / 2, H); s.lineTo(-total / 2, H); s.closePath();
    const start = -((n * w + (n - 1) * gap) / 2);
    for (let i = 0; i < n; i++) {
      const x = start + i * (w + gap);
      const hole = new THREE.Path();
      hole.moveTo(x, 0.001); hole.lineTo(x, h); hole.absarc(x + w / 2, h, w / 2, Math.PI, 0, true); hole.lineTo(x + w, 0.001); hole.closePath();
      s.holes.push(hole);
    }
    return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 48 });
  }, [n, w, h, gap, depth, top]);
  return <group {...p}><mesh geometry={geo} castShadow receiveShadow><meshStandardMaterial color="#f4dcd8" roughness={0.95} /></mesh></group>;
}

function Drops({ color, seed = 1, clear }: { color: string; seed?: number; clear?: boolean }) {
  const list = useMemo(() => {
    const out: { p: [number, number, number]; r: number }[] = [];
    let s = seed;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 1400 && out.length < 70; i++) {
      const r = 0.05 + Math.pow(rnd(), 3) * 0.62;
      const x = (rnd() - 0.5) * 5, z = (rnd() - 0.5) * 5;
      if (out.every((o) => Math.hypot(o.p[0] - x, o.p[2] - z) > (o.r + r) * 1.04)) out.push({ p: [x, 0, z], r });
    }
    return out;
  }, [seed]);
  const mat = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({ color, transmission: 1, thickness: 0.5, ior: 1.36, roughness: 0.02, attenuationColor: new THREE.Color(color), attenuationDistance: clear ? 4 : 1.4, envMapIntensity: 1.6 });
    // Droplet optics: dark rim on the lit side, bright crescent where the light leaves.
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `
        vec3 key = normalize((viewMatrix * vec4(-0.5, 0.0, -0.75, 0.0)).xyz);
        float lateral = dot(normalize(normal.xy + 1e-4), normalize(key.xy)) * length(normal.xy);
        float edge = length(normal.xy);
        outgoingLight *= 1.0 - 0.5 * smoothstep(0.1, 1.0, lateral * edge);
        outgoingLight += vec3(1.0, 0.94, 0.95) * 0.55 * smoothstep(0.35, 0.95, -lateral) * smoothstep(1.0, 0.86, edge);
        #include <opaque_fragment>`);
    };
    return m;
  }, [color, clear]);
  return (
    <group>
      {list.map((d, i) => (
        <mesh key={i} position={d.p} scale={[d.r, d.r * 0.55, d.r]} material={mat} castShadow>
          <sphereGeometry args={[1, 64, 48]} />
        </mesh>
      ))}
    </group>
  );
}

const front = (id: ProductModelId, rot = 0, lid: "on" | "beside" = "on", camY = 0.35): Shot => {
  const tall = id === "luce" || id === "rosa";
  const h = MODEL_HEIGHT[id];
  return {
    size: tall ? [900, 1300] : lid === "beside" ? [1500, 1200] : [1200, 1000],
    cam: [lid === "beside" ? 0.72 : 0, h / 2 + camY * (tall ? 1.6 : 1.4), tall ? 9 : 6],
    look: [lid === "beside" ? 0.52 : 0, h / 2 + (lid === "beside" ? 0.13 : 0), 0],
    fov: id === "rosa" ? 17.5 : id === "luce" ? 14.6 : lid === "beside" ? 18.5 : 13.2,
    scene: <group rotation={[0, rot, 0]}><ProductModel id={id} lid={lid} /></group>,
  };
};

const scatter: [number, number, number, number][] = [[-1.5, 0.04, 0.9, 1], [1.7, 0.04, 0.6, 2], [0.8, 0.04, 1.5, 3], [-0.6, 0.04, 1.7, 4], [2.4, 0.04, -0.3, 5], [-2.4, 0.04, 0.1, 6]];
const Scatter = ({ s = 0.5 }: { s?: number }) => <>{scatter.map(([x, y, z, k]) => <LoosePetal key={k} seed={k} position={[x, y, z]} rotation={[-1.45, 0, k * 2.1]} scale={s} />)}</>;

const SHOTS: Record<string, Shot> = {
  "fiora-front": front("fiora"),
  "fiora-turn": front("fiora", -0.75, "on", 0.7),
  "fiora-open": front("fiora", 0, "beside", 1.5),
  "luce-front": front("luce"),
  "luce-turn": front("luce", 0.7, "on", 0.9),
  "notte-front": front("notte"),
  "notte-turn": front("notte", -0.6, "on", 0.7),
  "notte-open": front("notte", 0, "beside", 1.5),
  "rosa-front": front("rosa"),
  "rosa-turn": front("rosa", 0.7, "on", 0.9),
  "peony-bud": { size: [1300, 1500], cam: [0, 0.7, 8], look: [0, -0.15, 0], fov: 26, scene: <Flower open={0.02} sway={0} detail={[28, 40]} /> },
  "peony-half": { size: [1500, 1500], cam: [0, 2.6, 8], look: [0, 0.1, 0], fov: 28, scene: <Flower open={0.5} sway={0} detail={[28, 40]} /> },
  "peony-open": { size: [1700, 1700], cam: [0, 6.6, 4.6], look: [0, 0.25, 0], fov: 27, scene: <Flower open={0.86} count={120} sway={0} stem={false} detail={[28, 40]} /> },
  "bloom-reveal": { size: [1700, 1600], cam: [0, 2.5, 8.4], look: [0, 0.5, 0], fov: 23.5, scene: <><Flower open={0.95} count={96} sway={0} stem={false} detail={[28, 40]} /><group position={[0, 0.72, 0]} rotation={[0, -0.12, 0]} scale={0.95}><FioraJar /></group></> },
  "rose": { size: [1400, 1400], bg: "#d9a9b8", cam: [0.4, 4.4, 3.2], look: [0, 0.35, 0], fov: 25, scene: <Flower open={0.56} count={90} palette={ROSE} sway={0} stem={false} detail={[28, 40]} /> },
  "peony-macro": { size: [1600, 1200], bg: "#f1d6df", cam: [0.9, 2.4, 2.2], look: [0.35, 0.55, 0], fov: 30, scene: <Flower open={0.72} count={120} sway={0} stem={false} detail={[36, 56]} /> },
  "squalane": { size: [1300, 1300], bg: "#f0cdbd", cam: [0, 5, 2.4], look: [0, 0, 0], fov: 32, soft: 0.5, scene: <><Floor color="#f0cdb9" /><Drops color="#ffeccb" clear seed={77} /></> },
  "hyaluronic": { size: [1300, 1300], bg: "#e6cbdc", cam: [0, 5, 2.4], look: [0, 0, 0], fov: 32, soft: 0.5, scene: <><Floor color="#c793b3" /><Drops color="#ffffff" clear seed={4242} /></> },
  "petal-1": { size: [600, 600], cam: [0, 0.6, 5], look: [0.1, 0.42, 0], fov: 15, scene: <LoosePetal seed={2} rotation={[-0.4, 0.5, 0.5]} /> },
  "petal-2": { size: [600, 600], cam: [0, 0.6, 5], look: [0.32, 0.18, 0], fov: 15, scene: <LoosePetal seed={5} rotation={[-1.0, 0.2, -0.9]} /> },
  "petal-3": { size: [600, 600], cam: [0, 0.6, 5], look: [0, 0.35, 0], fov: 15, scene: <LoosePetal seed={9} rotation={[0.6, 1.0, 0.3]} /> },
  "story-loggia": {
    size: [2200, 1400], bg: "#f7dcd8", cam: [-2.2, 1.7, 10], look: [0.7, 1.75, 0], fov: 33, soft: 0.3, env: 0.42, sun: 4, reach: 9,
    scene: <>
      <Floor color="#e9c4cb" />
      <Arcade n={4} top={4} position={[0.6, 0, -0.6]} />
      <Arcade n={5} w={1.6} top={4} position={[2, 0, -7]} />
      <Plaster color="#e6bcc6" position={[1.45, 0.45, 1.4]}><cylinderGeometry args={[0.95, 0.95, 0.9, 96]} /></Plaster>
      <group position={[1.45, 1.32, 1.4]} rotation={[0.32, 0, -0.12]} scale={0.95}><Flower open={0.8} count={110} sway={0} stem={false} detail={[26, 36]} /></group>
      <Plaster color="#edccd2" position={[3.2, 0.2, 2.1]}><cylinderGeometry args={[0.62, 0.62, 0.4, 96]} /></Plaster>
      <group position={[3.2, 0.4, 2.1]} rotation={[0, -0.35, 0]} scale={0.72}><FioraJar /></group>
      <group position={[-0.2, 0, 2.4]}><Scatter s={0.32} /></group>
    </>,
  },
  "story-arch": {
    size: [1300, 1700], bg: "#f9e4dc", cam: [0, 1.6, 9], look: [0, 1.62, 0], fov: 27, soft: 0.3, env: 0.42, sun: 4, reach: 6,
    scene: <>
      <Floor color="#e9c4cb" />
      <Arcade n={1} w={2.6} h={2.3} top={4} position={[0, 0, -1.4]} />
      <Plaster color="#e6bcc6" position={[0, 0.14, 0.3]}><boxGeometry args={[2.6, 0.28, 1.7]} /></Plaster>
      <Plaster color="#edccd2" position={[0.1, 0.42, 0.1]}><boxGeometry args={[1.7, 0.28, 1.1]} /></Plaster>
      <group position={[0.62, 0.56, 0.12]} rotation={[0, -0.3, 0]} scale={0.72}><RosaBottle /></group>
      <group position={[-0.62, 1.55, -0.1]} rotation={[0.42, 0, 0.16]} scale={0.56}><Flower open={0.62} sway={0} detail={[26, 36]} /></group>
      <group position={[0.1, 0.28, 0.4]}><Scatter s={0.26} /></group>
    </>,
  },
  "ensemble": {
    size: [2200, 1300], bg: "#f1d6df", cam: [0, 1.75, 10], look: [0, 1.12, 0], fov: 23.5, soft: 0.35, env: 0.6, sun: 2.9, reach: 6,
    scene: <>
      <Floor color="#eccad4" /><mesh position={[0, 5, -5]}><planeGeometry args={[60, 30]} /><meshStandardMaterial color="#f0d0d9" roughness={1} /></mesh>
      <Plaster color="#e8c0ca" position={[-0.7, 0.2, -0.7]}><cylinderGeometry args={[0.75, 0.75, 0.4, 96]} /></Plaster>
      <Plaster color="#edccd4" position={[0.85, 0.36, -0.5]}><cylinderGeometry args={[0.85, 0.85, 0.72, 96]} /></Plaster>
      <group position={[-0.7, 0.4, -0.7]} rotation={[0, 0.2, 0]}><RosaBottle /></group>
      <group position={[0.85, 0.72, -0.5]} rotation={[0, -0.1, 0]}><FioraJar /></group>
      <group position={[-2.0, 0, 0.2]} rotation={[0, 0.3, 0]}><LuceBottle /></group>
      <group position={[2.3, 0, 0.5]} rotation={[0, -0.35, 0]}><NotteJar /></group>
      <group position={[3.5, 0.55, -1.4]} rotation={[0.5, 0, -0.35]} scale={0.9}><Flower open={0.72} count={100} sway={0} stem={false} detail={[26, 36]} /></group>
      <group position={[-3.7, 0.35, -1.2]} rotation={[0.7, 0, 0.3]} scale={0.75}><Flower open={0.6} palette={IVORY} sway={0} stem={false} detail={[26, 36]} /></group>
      <group position={[0, 0, 0.7]}><Scatter s={0.36} /></group>
    </>,
  },
  "cream": { size: [1600, 1200], bg: "#f1d6df", cam: [0.25, 2.1, 1.35], look: [0.02, 0.66, 0.02], fov: 27, scene: <FioraJar lid="off" /> },
};

export const SHOT_NAMES = Object.keys(SHOTS);

function Rig({ shot }: { shot: Shot }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    camera.position.set(...shot.cam);
    camera.lookAt(...shot.look);
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = shot.fov;
    cam.updateProjectionMatrix();
    const [w, h] = shot.size;
    // Averages many frames with a jittered light and sub-pixel offsets: soft area shadows plus clean edges.
    (window as unknown as { __shoot: (n: number) => string }).__shoot = (n) => {
      const key = scene.getObjectByName("key") as THREE.DirectionalLight;
      const home = key.position.clone();
      const acc = new Float32Array(w * h * 4);
      const cv = document.createElement("canvas");
      cv.width = w; cv.height = h;
      const c = cv.getContext("2d", { willReadFrequently: true })!;
      const soft = shot.soft ?? 0.9;
      for (let s = 0; s < n; s++) {
        const a = s * 2.39996, r = Math.sqrt((s + 0.5) / n) * soft;
        key.position.set(home.x + Math.cos(a) * r, home.y + Math.sin(a * 1.3) * r * 0.4, home.z + Math.sin(a) * r);
        cam.setViewOffset(w, h, ((s * 0.7549) % 1) - 0.5, ((s * 0.5698) % 1) - 0.5, w, h);
        gl.render(scene, cam);
        c.clearRect(0, 0, w, h);
        c.drawImage(gl.domElement, 0, 0);
        const d = c.getImageData(0, 0, w, h).data;
        for (let i = 0; i < d.length; i += 4) {
          const al = d[i + 3] / 255;
          acc[i] += d[i] * al; acc[i + 1] += d[i + 1] * al; acc[i + 2] += d[i + 2] * al; acc[i + 3] += al;
        }
      }
      key.position.copy(home);
      cam.clearViewOffset();
      const out = c.createImageData(w, h);
      for (let i = 0; i < acc.length; i += 4) {
        const al = acc[i + 3] || 1;
        out.data[i] = acc[i] / al; out.data[i + 1] = acc[i + 1] / al; out.data[i + 2] = acc[i + 2] / al; out.data[i + 3] = (acc[i + 3] / n) * 255;
      }
      c.putImageData(out, 0, 0);
      return cv.toDataURL("image/png");
    };
  }, [gl, scene, camera, shot]);
  return null;
}

export function Studio({ shot: name }: { shot: string }) {
  const shot = SHOTS[name];
  if (!shot) return <p>Unknown shot. Available: {SHOT_NAMES.join(", ")}</p>;
  return (
    <div style={{ width: shot.size[0], height: shot.size[1] }}>
      <Canvas dpr={1} shadows="percentage" gl={{ preserveDrawingBuffer: true, alpha: true, antialias: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 0.92 }}>
        {shot.bg && <color attach="background" args={[shot.bg]} />}
        <StudioLight shadowSize={shot.reach ? 4096 : 2048} intensity={shot.env ?? 0.85} sun={shot.sun} reach={shot.reach} />
        {shot.scene}
        <Rig shot={shot} />
      </Canvas>
    </div>
  );
}
