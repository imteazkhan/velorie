"use client";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";

export type ProductModelId = "fiora" | "luce" | "notte" | "rosa";
const SEG = 96;

function lathe(points: [number, number][], seg = SEG) {
  return new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), seg);
}

/** Smooth lathe through a few control points. */
function smoothLathe(points: [number, number][]) {
  const c = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "centripetal");
  return new THREE.LatheGeometry(c.getPoints(points.length * 8).map((p) => new THREE.Vector2(Math.max(p.x, 0), p.y)), SEG);
}

/** Profile of a solid of revolution with rounded top and bottom edges. */
function roundedProfile(r: number, h: number, rb: number, rt: number, steps = 8): [number, number][] {
  const pts: [number, number][] = [[0, 0]];
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * (Math.PI / 2);
    pts.push([r - rb + Math.sin(a) * rb, rb - Math.cos(a) * rb]);
  }
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * (Math.PI / 2);
    pts.push([r - rt + Math.cos(a) * rt, h - rt + Math.sin(a) * rt]);
  }
  pts.push([0, h]);
  return pts;
}

/** The brand mark: three crossed ellipses around a small ring. */
export function drawMark(c: CanvasRenderingContext2D, x: number, y: number, s: number, lw: number) {
  c.save();
  c.translate(x, y);
  c.lineWidth = lw;
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.ellipse(0, 0, s * 0.26, s, (i * Math.PI) / 3, 0, Math.PI * 2);
    c.stroke();
  }
  c.beginPath();
  c.arc(0, 0, s * 0.2, 0, Math.PI * 2);
  c.stroke();
  c.restore();
}

function spaced(c: CanvasRenderingContext2D, text: string, x: number, y: number, gap: number) {
  c.letterSpacing = `${gap}px`;
  c.fillText(text, x + gap / 2, y);
  c.letterSpacing = "0px";
}

function useLabel(w: number, h: number, draw: (c: CanvasRenderingContext2D, serif: string, sans: string) => void, key: string) {
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null);
  useEffect(() => {
    let live = true;
    let made: THREE.CanvasTexture | null = null;
    const css = getComputedStyle(document.documentElement);
    const serif = css.getPropertyValue("--font-cormorant") || "Georgia";
    const sans = css.getPropertyValue("--font-manrope") || "sans-serif";
    Promise.all([document.fonts.load(`600 40px ${serif}`), document.fonts.load(`italic 500 40px ${serif}`), document.fonts.load(`500 20px ${sans}`)])
      .catch(() => undefined)
      .then(() => {
        if (!live) return;
        const cv = document.createElement("canvas");
        cv.width = w; cv.height = h;
        const c = cv.getContext("2d")!;
        c.textAlign = "center";
        c.textBaseline = "middle";
        draw(c, serif, sans);
        made = new THREE.CanvasTexture(cv);
        made.colorSpace = THREE.SRGBColorSpace;
        made.anisotropy = 8;
        setTex(made);
      });
    return () => { live = false; made?.dispose(); };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return tex;
}

/** A decal wrapped around a cylinder, centred on +Z. */
function Label({ radius, y, height, arc, name, line, stacked, ink = "#5a2a50" }: {
  radius: number; y: number; height: number; arc: number; name: string; line: string; stacked?: boolean; ink?: string;
}) {
  const W = 1024;
  const H = Math.round((W * height) / (radius * arc));
  const tex = useLabel(W, H, (c, serif, sans) => {
    c.fillStyle = ink; c.strokeStyle = ink;
    if (stacked) {
      const k = W / 1024;
      drawMark(c, W / 2, H * 0.17, 92 * k, 6);
      c.font = `600 ${150 * k}px ${serif}`;
      spaced(c, "VELORIÉ", W / 2, H * 0.4, 22);
      c.fillRect(W / 2 - 50, H * 0.53, 100, 3);
      c.font = `italic 500 ${104 * k}px ${serif}`;
      c.fillText(name, W / 2, H * 0.66);
      c.font = `500 ${42 * k}px ${sans}`;
      spaced(c, line.toUpperCase(), W / 2, H * 0.83, 8);
    } else {
      c.font = `600 ${H * 0.36}px ${serif}`;
      spaced(c, "VELORIÉ", W / 2, H * 0.3, H * 0.055);
      c.font = `italic 500 ${H * 0.21}px ${serif}`;
      c.fillText(name, W / 2, H * 0.61);
      c.font = `500 ${H * 0.085}px ${sans}`;
      spaced(c, line.toUpperCase(), W / 2, H * 0.84, H * 0.018);
    }
  }, name + line);
  if (!tex) return null;
  return (
    <mesh position={[0, y, 0]} renderOrder={3}>
      <cylinderGeometry args={[radius, radius, height, 48, 1, true, -arc / 2, arc]} />
      <meshStandardMaterial map={tex} transparent roughness={0.4} metalness={0.15} depthWrite={false} />
    </mesh>
  );
}

const PLUM = "#4b2145";

function usePlum() {
  return useMemo(() => new THREE.MeshPhysicalMaterial({ color: PLUM, roughness: 0.34, metalness: 0.25, clearcoat: 0.7, clearcoatRoughness: 0.22, envMapIntensity: 1.1 }), []);
}
function useGold() {
  return useMemo(() => new THREE.MeshStandardMaterial({ color: "#d9a595", roughness: 0.2, metalness: 1, envMapIntensity: 1.2 }), []);
}
/** Outer glass wall: mostly clear, bright at grazing angles. */
function useGlass(tint: string, opacity: number, rough = 0.08) {
  return useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({ color: tint, roughness: rough, metalness: 0, transparent: true, opacity, clearcoat: 1, clearcoatRoughness: rough, envMapIntensity: 1.5, depthWrite: false });
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `float rim = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.4);
         diffuseColor.a = clamp(diffuseColor.a + rim * 0.55 + dot(reflectedLight.directSpecular + reflectedLight.indirectSpecular, vec3(0.45)), 0.0, 1.0);
         #include <opaque_fragment>`,
      );
    };
    return m;
  }, [tint, opacity, rough]);
}

/** Embossed flower mark for lid tops. */
function LidTop({ radius, y }: { radius: number; y: number }) {
  const tex = useLabel(512, 512, (c) => { c.strokeStyle = "#dca99b"; drawMark(c, 256, 256, 190, 9); }, "mark");
  if (!tex) return null;
  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[radius, 64]} />
      <meshStandardMaterial map={tex} transparent metalness={0.9} roughness={0.3} depthWrite={false} />
    </mesh>
  );
}

function creamGeometry(radius: number) {
  const rings = 110, seg = 200;
  const pos: number[] = [], idx: number[] = [];
  const height = (r: number, th: number) => {
    const f = (((r * 2.6 - th / (Math.PI * 2)) % 1) + 1) % 1;
    const ridge = Math.pow(Math.sin(Math.PI * f), 0.7);
    const fade = 1 - THREE.MathUtils.smoothstep(r, 0.78, 0.99);
    const heart = THREE.MathUtils.smoothstep(r, 0.0, 0.16);
    const mound = 0.24 * Math.pow(1 - r, 1.35);
    const peak = 0.13 * Math.exp(-Math.pow(r / 0.085, 2));
    return mound + peak + ridge * 0.105 * fade * heart * (1 - r * 0.35) + Math.sin(th * 2 + r * 5) * 0.008 * fade * heart;
  };
  for (let j = 0; j <= rings; j++)
    for (let i = 0; i <= seg; i++) {
      const r = j / rings, th = (i / seg) * Math.PI * 2;
      const lean = 0.05 * Math.exp(-Math.pow(r / 0.1, 2));
      pos.push((r * Math.cos(th) + lean) * radius, height(r, th) * radius, r * Math.sin(th) * radius);
    }
  for (let j = 0; j < rings; j++)
    for (let i = 0; i < seg; i++) {
      const a = j * (seg + 1) + i, b = a + seg + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function Cream({ radius, y, color = "#fff3ec" }: { radius: number; y: number; color?: string }) {
  const geo = useMemo(() => creamGeometry(radius), [radius]);
  return (
    <mesh geometry={geo} position={[0, y, 0]} castShadow receiveShadow>
      <meshPhysicalMaterial color={color} roughness={0.36} clearcoat={0.35} clearcoatRoughness={0.3} sheen={0.4} sheenColor="#ffe6e2" emissive="#f3c9c4" emissiveIntensity={0.04} envMapIntensity={0.7} />
    </mesh>
  );
}

type JarProps = { lidRef?: React.Ref<THREE.Group>; lid?: "on" | "off" | "beside" };

function JarLid({ radius, height, y, domed, lidRef, lid }: { radius: number; height: number; y: number; domed?: boolean } & JarProps) {
  const plum = usePlum(), gold = useGold();
  const geo = useMemo(() => {
    if (!domed) return lathe(roundedProfile(radius, height, 0.015, 0.05));
    const p: [number, number][] = [[0, 0], [radius, 0], [radius, height * 0.42]];
    for (let i = 1; i <= 18; i++) { const a = (i / 18) * (Math.PI / 2); p.push([Math.cos(a) * radius, height * 0.42 + Math.sin(a) * height * 0.58]); }
    return lathe(p);
  }, [radius, height, domed]);
  if (lid === "off") return null;
  const beside = lid === "beside";
  return (
    <group ref={lidRef} position={beside ? [radius * 1.62, height * 0.1 + radius * 0.92, -radius * 0.25] : [0, y, 0]} rotation={beside ? [1.32, 0, -0.42] : [0, 0, 0]}>
      <mesh geometry={geo} material={plum} castShadow receiveShadow />
      <mesh material={gold} position={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[radius - 0.002, 0.011, 12, SEG]} /></mesh>
      {!domed && <LidTop radius={radius * 0.5} y={height + 0.002} />}
    </group>
  );
}

/** Fiora Silk Cream: frosted blush glass, straight plum lid. Origin at the base. */
export function FioraJar({ lidRef, lid = "on" }: JarProps) {
  const glass = useGlass("#fbe3ea", 0.24, 0.16);
  const gold = useGold();
  const outer = useMemo(() => lathe(roundedProfile(0.62, 0.6, 0.12, 0.05)), []);
  const inner = useMemo(() => smoothLathe([[0, 0.09], [0.4, 0.09], [0.5, 0.11], [0.545, 0.17], [0.555, 0.25], [0.555, 0.63], [0.535, 0.655], [0.515, 0.645], [0.515, 0.5]]), []);
  return (
    <group>
      <mesh geometry={inner} castShadow receiveShadow>
        <meshPhysicalMaterial color="#eebccb" roughness={0.42} clearcoat={0.4} sheen={0.3} sheenColor="#fff" side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={outer} material={glass} renderOrder={2} />
      <mesh material={gold} position={[0, 0.632, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.553, 0.012, 12, SEG]} /></mesh>
      <Cream radius={0.514} y={0.6} />
      <Label radius={0.624} y={0.315} height={0.36} arc={1.75} name="Fiora Silk Cream" line="Moisturizer  50 ml  1.7 fl. oz." />
      <JarLid radius={0.63} height={0.27} y={0.645} lidRef={lidRef} lid={lid} />
    </group>
  );
}

/** Notte Recovery Balm: squat mauve glass bowl under a domed lid. */
export function NotteJar({ lidRef, lid = "on" }: JarProps) {
  const glass = useGlass("#e9b9cd", 0.3, 0.06);
  const gold = useGold();
  const outer = useMemo(() => smoothLathe([[0, 0], [0.4, 0], [0.5, 0.02], [0.6, 0.09], [0.665, 0.2], [0.68, 0.3], [0.655, 0.39], [0.6, 0.44]]), []);
  const inner = useMemo(() => smoothLathe([[0, 0.12], [0.34, 0.12], [0.48, 0.17], [0.56, 0.27], [0.565, 0.47], [0.55, 0.49], [0.53, 0.48], [0.53, 0.38]]), []);
  return (
    <group>
      <mesh geometry={inner} castShadow receiveShadow>
        <meshPhysicalMaterial color="#b97495" roughness={0.38} clearcoat={0.5} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={outer} material={glass} renderOrder={2} />
      <mesh material={gold} position={[0, 0.462, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.566, 0.012, 12, SEG]} /></mesh>
      <Cream radius={0.529} y={0.43} color="#fbe6e6" />
      <Label radius={0.683} y={0.295} height={0.2} arc={1.25} name="Notte Recovery Balm" line="Night Care  50 ml  1.7 fl. oz." ink="#47193f" />
      <JarLid radius={0.645} height={0.36} y={0.475} domed lidRef={lidRef} lid={lid} />
    </group>
  );
}

/** Luce Radiance Serum: clear pink glass, plum dropper. */
export function LuceBottle() {
  const glass = useGlass("#fbd5e1", 0.2, 0.04);
  const plum = usePlum(), gold = useGold();
  const outer = useMemo(() => lathe([...roundedProfile(0.4, 1.12, 0.07, 0.16).slice(0, -1), [0.2, 1.13], [0.2, 1.24]]), []);
  const inner = useMemo(() => lathe(roundedProfile(0.345, 0.9, 0.06, 0.03)), []);
  const collar = useMemo(() => lathe(roundedProfile(0.235, 0.27, 0.012, 0.025)), []);
  const bulb = useMemo(() => smoothLathe([[0.15, 0], [0.15, 0.04], [0.125, 0.09], [0.115, 0.2], [0.122, 0.34], [0.11, 0.43], [0.075, 0.49], [0.035, 0.515], [0, 0.52]]), []);
  return (
    <group>
      <group position={[0, 0.1, 0]}>
        <mesh geometry={inner} castShadow receiveShadow>
          <meshPhysicalMaterial color="#e58dab" roughness={0.2} clearcoat={1} emissive="#e58dab" emissiveIntensity={0.16} />
        </mesh>
      </group>
      <mesh position={[0, 1.08, 0]}><cylinderGeometry args={[0.035, 0.035, 0.3, 24]} /><meshPhysicalMaterial color="#fff" transparent opacity={0.5} roughness={0.05} /></mesh>
      <mesh geometry={outer} material={glass} renderOrder={2} castShadow />
      <mesh geometry={collar} material={plum} position={[0, 1.2, 0]} castShadow receiveShadow />
      <mesh material={gold} position={[0, 1.208, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.233, 0.01, 12, SEG]} /></mesh>
      <mesh geometry={bulb} position={[0, 1.46, 0]} castShadow><meshPhysicalMaterial color="#5b2c54" roughness={0.6} sheen={0.6} sheenColor="#c79ac0" /></mesh>
      <Label radius={0.403} y={0.54} height={0.66} arc={1.75} name="Luce" line="Radiance Serum" stacked ink="#4a1b40" />
    </group>
  );
}

/** Rosa Velvet Essence: tall blush bottle, plum cylinder cap. */
export function RosaBottle() {
  const glass = useGlass("#fde3ea", 0.22, 0.05);
  const plum = usePlum(), gold = useGold();
  const outer = useMemo(() => lathe([...roundedProfile(0.36, 1.86, 0.06, 0.1).slice(0, -1), [0.26, 1.88]]), []);
  const inner = useMemo(() => lathe(roundedProfile(0.31, 1.68, 0.05, 0.06)), []);
  const cap = useMemo(() => lathe(roundedProfile(0.335, 0.56, 0.012, 0.035)), []);
  return (
    <group>
      <mesh geometry={inner} position={[0, 0.11, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#f2b9c9" roughness={0.24} clearcoat={1} emissive="#f2b9c9" emissiveIntensity={0.14} />
      </mesh>
      <mesh geometry={outer} material={glass} renderOrder={2} castShadow />
      <mesh geometry={cap} material={plum} position={[0, 1.88, 0]} castShadow receiveShadow />
      <mesh material={gold} position={[0, 1.888, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.333, 0.011, 12, SEG]} /></mesh>
      <Label radius={0.363} y={0.92} height={0.72} arc={1.8} name="Rosa Velvet" line="Facial Essence" stacked />
    </group>
  );
}

export function ProductModel({ id, lid }: { id: ProductModelId; lid?: JarProps["lid"] }) {
  switch (id) {
    case "fiora": return <FioraJar lid={lid} />;
    case "notte": return <NotteJar lid={lid} />;
    case "luce": return <LuceBottle />;
    case "rosa": return <RosaBottle />;
  }
}

export const MODEL_HEIGHT: Record<ProductModelId, number> = { fiora: 0.92, notte: 0.84, luce: 1.98, rosa: 2.44 };
