// Renders the product photography from the 3D models in /studio.
// Usage: npm run dev, then: npm run render:stills -- [shot ...]
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";
import sharp from "sharp";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const SAMPLES = Number(process.env.SAMPLES ?? 40);
const OUT = "src/components/assets/renders";
const ALL = ["fiora-front", "fiora-turn", "fiora-open", "luce-front", "luce-turn", "notte-front", "notte-turn", "notte-open", "rosa-front", "rosa-turn", "peony-bud", "peony-half", "peony-open", "bloom-reveal", "rose", "peony-macro", "squalane", "hyaluronic", "petal-1", "petal-2", "petal-3", "story-loggia", "story-arch", "ensemble", "cream"];
const shots = process.argv.slice(2).length ? process.argv.slice(2) : ALL;

await fetch(BASE, { signal: AbortSignal.timeout(30000) }).catch(() => { console.error(`No dev server at ${BASE}. Start it with: npm run dev`); process.exit(1); });
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
let failed = false;
const queue = [...shots];
async function worker() {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  page.on("console", (m) => { if (m.type() === "error") console.log("  console:", m.text().slice(0, 600)); });
  page.on("pageerror", (e) => console.log("  pageerror:", e.message.slice(0, 400)));
  for (let s = queue.shift(); s; s = queue.shift()) {
    const t = Date.now();
    try {
      await page.goto(`${BASE}/studio?shot=${s}`, { waitUntil: "load" });
      await page.waitForFunction(() => "__shoot" in window, null, { timeout: 20000 });
      await page.waitForTimeout(1500); // label textures and environment
      const url = await page.evaluate((n) => window.__shoot(n), SAMPLES);
      const info = await sharp(Buffer.from(url.split(",")[1], "base64")).webp({ quality: 88, alphaQuality: 95 }).toFile(`${OUT}/${s}.webp`);
      console.log(s, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)}KB`, `${Date.now() - t}ms`);
    } catch (e) { failed = true; console.log("FAILED", s, String(e.message).slice(0, 300)); }
  }
}
await Promise.all([worker(), worker()]);
await browser.close();
process.exit(failed ? 1 : 0);
