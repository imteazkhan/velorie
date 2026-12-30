import * as THREE from "three";

/**
 * Every petal of the peony is one instance of a flat grid. The vertex shader
 * rolls that grid into a closed bud (uOpen = 0) or a full bloom (uOpen = 1),
 * so the flower can be scrubbed to any point in between with a single uniform.
 */
export type FlowerUniforms = {
  uOpen: { value: number };
  uTime: { value: number };
  uSway: { value: number };
  uLight: { value: THREE.Vector3 };
  uDeep: { value: THREE.Color };
  uMid: { value: THREE.Color };
  uPale: { value: THREE.Color };
};

export type FlowerPalette = { deep: string; mid: string; pale: string };

export const PEONY: FlowerPalette = { deep: "#b8447a", mid: "#e58fb4", pale: "#fbdbe6" };
export const ROSE: FlowerPalette = { deep: "#7e1d45", mid: "#c04f77", pale: "#e99fb5" };
export const IVORY: FlowerPalette = { deep: "#e2a7b4", mid: "#f6dcdc", pale: "#fff6ef" };

export function createFlowerUniforms(p: FlowerPalette): FlowerUniforms {
  return {
    uOpen: { value: 0 },
    uTime: { value: 0 },
    uSway: { value: 1 },
    uLight: { value: new THREE.Vector3(0.4, 0.8, 0.5) },
    uDeep: { value: new THREE.Color(p.deep) },
    uMid: { value: new THREE.Color(p.mid) },
    uPale: { value: new THREE.Color(p.pale) },
  };
}

const PETAL_VERTEX = /* glsl */ `
attribute vec4 aPetal; // azimuth, layer (0 heart .. 1 guard), seed, scale
uniform float uOpen;
uniform float uTime;
uniform float uSway;
varying vec2 vPetal;
varying float vLayer;
varying float vSeed;
varying float vO;

float ph(float n){ return fract(sin(n * 127.1) * 43758.5453); }

vec3 petalPoint(vec2 g){
  float layer = aPetal.y;
  float seed = aPetal.z;
  float r1 = ph(seed), r2 = ph(seed + 7.3), r3 = ph(seed + 13.7);
  // Guard petals fall open first, the heart follows.
  float delay = (1.0 - layer) * 0.38 + r1 * 0.06;
  float o = smoothstep(delay, delay + 0.56, uOpen);

  float u = g.x;
  float v = g.y;
  float L = mix(0.8, 1.6, layer) * mix(1.0, aPetal.w, o);

  // Uneven, softly notched tip.
  float notch = o * (0.035 * sin(u * 5.0 + seed * 3.0) + 0.022 * sin(u * 12.0 + seed * 9.0)) - 0.2 * u * u;
  float vv = v * (1.0 + notch * v * v * v);

  float a0 = mix(1.48, mix(0.62, 1.62, layer) + (r2 - 0.5) * 0.25, o);
  float a1 = mix(-1.3 + (1.0 - layer) * 0.2, mix(0.02, 1.02, pow(layer, 1.4)) + (r3 - 0.5) * 0.5, o);
  float d = a1 - a0;
  d = abs(d) < 0.02 ? 0.02 : d;
  float a = a0 + d * vv;
  float r = mix(0.02, mix(0.34, 0.16, layer), o) + L * (cos(a0) - cos(a)) / d;
  float y = L * (sin(a) - sin(a0)) / d;

  float w = L * mix(0.52, 0.5 + r1 * 0.14 + (1.0 - layer) * 0.08, o);
  w *= (0.2 + 0.8 * smoothstep(0.0, 0.62, v)) * sqrt(max(1.0 - pow(v, 6.0) * 0.8, 0.0));
  float x = u * w;

  // Cross-curvature: hugs the bud when closed, relaxes into a shallow cup.
  float R = mix(L * 0.36, L * (0.85 + r2 * 0.7), o);
  float xs = R * sin(x / R);
  float inward = R * (1.0 - cos(x / R));

  float edge = u * u;
  float ruffle = (sin(u * 7.0 + seed * 5.0 + v * 4.0) * 0.6 + sin(u * 13.0 - seed * 2.0 + v * 9.0) * 0.4);
  float disp = ruffle * mix(0.003, 0.055, o) * smoothstep(0.35, 1.0, v) * (0.35 + edge);
  disp += sin(v * 6.0 + seed) * 0.02 * o;
  disp += mix(0.0, 0.14, o) * pow(v, 6.0) * (r3 - 0.25); // lip rolls back
  disp += uSway * sin(uTime * 0.8 + seed * 2.0) * 0.012 * v * v * (0.3 + o);

  vec2 n = vec2(cos(a), -sin(a));
  r += n.x * (disp - inward);
  y += n.y * (disp - inward);

  float tw = (r1 - 0.5) * 0.35 * o * v;
  float az = aPetal.x + tw;
  float s = sin(az), c = cos(az);
  return vec3(r * c - xs * s, y, r * s + xs * c);
}
`;

const PETAL_FRAGMENT_HEAD = /* glsl */ `
uniform vec3 uDeep;
uniform vec3 uMid;
uniform vec3 uPale;
uniform vec3 uLight;
varying vec2 vPetal;
varying float vLayer;
varying float vSeed;
varying float vO;
float fh(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float fn(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(fh(i), fh(i + vec2(1,0)), f.x), mix(fh(i + vec2(0,1)), fh(i + vec2(1,1)), f.x), f.y);
}
`;

const PETAL_COLOR = /* glsl */ `
{
  float pu = vPetal.x, pv = vPetal.y;
  // Veins fan out from the base, stretched along the petal.
  float fan = pu / (0.35 + pv * 0.65);
  float vein = fn(vec2(fan * 26.0 + vSeed * 17.0, pv * 2.2)) * 0.65 + fn(vec2(fan * 58.0 + vSeed * 5.0, pv * 3.5)) * 0.35;
  float mottle = fn(vec2(pu * 2.4 + vSeed * 3.0, pv * 2.8 + vSeed));
  float grad = clamp(pv * 1.05 + (mottle - 0.5) * 0.35 - (1.0 - vLayer) * 0.12, 0.0, 1.0);
  vec3 col = mix(uDeep, uMid, smoothstep(0.0, 0.42, grad));
  col = mix(col, uPale, smoothstep(0.38, 1.0, grad) * (0.72 + 0.28 * fract(vSeed * 3.17)));
  col *= 1.0 - (vein - 0.5) * 0.16;
  // Occlusion toward the calyx, where neighbouring petals close in.
  col *= mix(0.5, 1.0, smoothstep(0.0, 0.55, pv + vO * 0.12));
  col = mix(col, col * vec3(0.93, 0.74, 0.83), (1.0 - vLayer) * 0.75);
  // Thin, lighter rim.
  col = mix(col, uPale, 0.35 * smoothstep(0.86, 1.0, max(abs(pu), pv)));
  diffuseColor.rgb = col;
}
`;

export function createPetalMaterial(uniforms: FlowerUniforms) {
  const mat = new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    roughness: 0.58,
    side: THREE.DoubleSide,
    sheen: 0.35,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color("#ffdce8"),
    envMapIntensity: 0.75,
  });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${PETAL_VERTEX}`)
      .replace(
        "#include <beginnormal_vertex>",
        /* glsl */ `
        vec2 g = position.xy;
        vec3 pp = petalPoint(g);
        float e = 0.012;
        vec3 du = petalPoint(g + vec2(e, 0.0)) - petalPoint(g - vec2(e, 0.0));
        vec3 dv = petalPoint(vec2(g.x, g.y + e)) - petalPoint(vec2(g.x, max(g.y - e, 0.0)));
        vec3 objectNormal = normalize(cross(dv, du) + vec3(1e-6));
        vPetal = g; vLayer = aPetal.y; vSeed = aPetal.z; vO = uOpen;
        `,
      )
      .replace("#include <begin_vertex>", "vec3 transformed = pp;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${PETAL_FRAGMENT_HEAD}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n${PETAL_COLOR}`)
      .replace(
        "#include <opaque_fragment>",
        /* glsl */ `
        // Light carried through the petal from behind.
        vec3 lv = normalize((viewMatrix * vec4(uLight, 0.0)).xyz);
        float through = pow(max(dot(-normal, lv), 0.0), 1.2);
        outgoingLight += diffuseColor.rgb * vec3(1.0, 0.62, 0.72) * through * 0.42 * (0.35 + vPetal.y * 0.65);
        #include <opaque_fragment>`,
      );
  };
  return mat;
}

/** Same deformation in the shadow pass, otherwise the bud would cast a flat shadow. */
export function createPetalDepthMaterial(uniforms: FlowerUniforms) {
  const mat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${PETAL_VERTEX}`)
      .replace("#include <begin_vertex>", "vec3 transformed = petalPoint(position.xy) * mix(0.95, 1.0, smoothstep(0.1, 0.6, uOpen)); // slightly inside the closed bud: no self-shadow moire");
  };
  return mat;
}

export function createFlowerGeometry(count: number, segU: number, segV: number) {
  const pos: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= segV; j++)
    for (let i = 0; i <= segU; i++) pos.push((i / segU) * 2 - 1, j / segV, 0);
  for (let j = 0; j < segV; j++)
    for (let i = 0; i < segU; i++) {
      const a = j * (segU + 1) + i;
      const b = a + segU + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  const inst = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const seed = ((i * 0.754877) % 1) * 20 + 1;
    inst.set([i * 2.399963, t, seed, 0.94 + ((i * 0.5698) % 1) * 0.14], i * 4);
  }
  geo.setAttribute("aPetal", new THREE.InstancedBufferAttribute(inst, 4));
  geo.instanceCount = count;
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4);
  return geo;
}
