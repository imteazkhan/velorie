"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ButtonLink } from "@/components/ui/controls";
import { Mark } from "@/components/ui/Mark";
import bud from "@/components/assets/renders/peony-bud.webp";
import half from "@/components/assets/renders/peony-half.webp";
import reveal from "@/components/assets/renders/bloom-reveal.webp";
import open from "@/components/assets/renders/fiora-open.webp";
import { opening, type Score } from "./score";

gsap.registerPlugin(ScrollTrigger);
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

type Mode = "pending" | "live" | "still";

/** 3D only where it will run well; everyone else gets the same story in still images. */
function chooseMode(): { mode: Mode; lite: boolean } {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || nav.connection?.saveData) return { mode: "still", lite: true };
  if ((nav.hardwareConcurrency ?? 8) <= 2 || (nav.deviceMemory ?? 8) <= 2) return { mode: "still", lite: true };
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!gl) return { mode: "still", lite: true };
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return { mode: "live", lite: innerWidth < 900 || matchMedia("(pointer: coarse)").matches };
}

function Copy() {
  return (
    <div className="max-w-[640px]">
      <p className="text-[12px] font-semibold tracking-[0.2em] text-plum">BOTANICAL BEAUTY, REDEFINED</p>
      <h1 className="mt-4 text-[clamp(3.5rem,min(8.2vw,15.5vh),7.5rem)] leading-[0.88] tracking-[-0.035em] md:mt-6">Beauty,<br />in full<br />bloom.</h1>
      <p className="lede mt-5 max-w-[42ch] md:mt-7 max-md:text-[15px] max-md:leading-relaxed">Discover a collection of sensorial skincare rituals, inspired by the delicate beauty of nature and refined through modern skincare innovation.</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-4 md:mt-9">
        <ButtonLink href="/shop">Explore the Collection</ButtonLink>
        <Link href="/our-story" className="link">Discover Our Story</Link>
      </div>
    </div>
  );
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const score = useRef<Score>({ ...opening });
  const [{ mode, lite }, setMode] = useState<{ mode: Mode; lite: boolean }>({ mode: "pending", lite: true });
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const [load, setLoad] = useState(12);
  const onReady = useCallback(() => { setLoad(100); setTimeout(() => setReady(true), 250); }, []);
  const onLost = useCallback(() => setMode({ mode: "still", lite: true }), []);

  useEffect(() => { setMode(chooseMode()); }, []);

  // The counter eases toward the next real milestone while the scene is fetched and compiled.
  useEffect(() => {
    if (mode !== "live" || ready) return;
    const t = setInterval(() => setLoad((l) => (l >= 100 ? l : Math.min(92, l + Math.max(1, (92 - l) * 0.09)))), 110);
    return () => clearInterval(t);
  }, [mode, ready]);

  useEffect(() => {
    if (mode !== "live" || !root.current) return;
    const el = root.current;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    const ctx = gsap.context(() => {
      const s = score.current;
      const tl = gsap.timeline({ defaults: { ease: "sine.inOut" }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 1.1 } });
      // 01-02  closed bud, camera closes in, petals begin to part
      tl.to(s, { x: 0.34, duration: 22 }, 4)
        .to(s, { open: 0.86, duration: 46 }, 5)
        .to(s, { camY: 2.5, camZ: 5.4, lookY: 0.32, duration: 24 }, 4)
        .to(s, { petals: 1, duration: 20 }, 10)
        // 03  the jar rises out of the heart
        .to(s, { jarY: 0.78, jarS: 1, duration: 22, ease: "power1.inOut" }, 26)
        .to(s, { camY: 1.95, camZ: 6.6, lookY: 0.78, x: 0.5, duration: 20 }, 30)
        // 04  one slow turn while the petals keep opening
        .to(s, { spin: Math.PI * 2 - 0.12, duration: 36, ease: "sine.inOut" }, 28)
        .to(s, { open: 1, bloomY: -0.42, duration: 18 }, 52)
        // 05  the lid lifts away
        .to(s, { lid: 1, duration: 17 }, 56)
        .to(s, { camY: 2.4, camZ: 6.9, lookY: 1.0, duration: 13 }, 56)
        // 06  into the cream
        .to(s, { camY: 4.15, camZ: 1.6, lookY: 1.3, x: 0.3, bloomY: -0.9, duration: 15, ease: "power2.inOut" }, 70)
        // 07  petals sweep the frame, the lid returns, the jar heads for the shelf below
        .to(s, { rush: 1, duration: 15, ease: "power1.in" }, 86)
        .to(s, { camY: 1.3, camZ: 6.6, lookY: 0.7, x: 0, duration: 11, ease: "power2.inOut" }, 88)
        .to(s, { lid: 0, duration: 9 }, 88)
        .to(s, { bloomS: 0.01, bloomY: -2.4, duration: 9, ease: "power1.in" }, 87)
        .to(s, { spin: Math.PI * 2, jarY: 0.25, jarS: 0.86, duration: 11 }, 89);

      const q = gsap.utils.selector(el);
      tl.to(q("[data-t0]"), { autoAlpha: 0, y: -70, duration: 6, ease: "power1.in" }, 5);
      const say = (n: number, a: number, b: number) => {
        const lines = q(`[data-t${n}] [data-l]`);
        tl.set(q(`[data-t${n}]`), { autoAlpha: 1 }, a)
          .fromTo(lines, { yPercent: 115, rotate: 2 }, { yPercent: 0, rotate: 0, duration: 5, stagger: 0.8, ease: "power2.out" }, a)
          .to(lines, { yPercent: -115, duration: 4, stagger: 0.5, ease: "power2.in" }, b)
          .set(q(`[data-t${n}]`), { autoAlpha: 0 }, b + 5.2);
      };
      say(1, 15, 27); say(2, 41, 58); say(3, 77, 87);
      tl.to(q("[data-bar]"), { scaleY: 1, duration: 100, ease: "none" }, 0);
      tl.to(q("[data-cue]"), { autoAlpha: 0, duration: 3 }, 3);
    }, el);
    ScrollTrigger.refresh();
    return () => { io.disconnect(); ctx.revert(); score.current = { ...opening }; };
  }, [mode]);

  if (mode === "still") return <StillHero />;

  const line = "block overflow-hidden pb-[0.14em] -mb-[0.1em]";
  const big = "text-[clamp(3rem,7.6vw,7.25rem)] leading-[0.92] tracking-[-0.03em] font-display font-medium";
  return (
    <section ref={root} aria-label="Beauty, in full bloom" className={`relative ${mode === "live" ? "h-[620svh] md:h-[780svh]" : "h-svh"}`}>
      <div className="sticky top-0 h-svh overflow-hidden bg-[radial-gradient(90%_80%_at_68%_48%,#fffaf7_0%,#f9eff2_42%,#f1d6df_100%)]">
        <div className={`absolute inset-0 transition-opacity duration-[1400ms] ${ready ? "opacity-100" : "opacity-0"}`}>
          {mode === "live" && <HeroScene score={score} active={active} lite={lite} onReady={onReady} onLost={onLost} />}
        </div>

        {/* The same bud as a still, held in place until the live scene has drawn its first frames. */}
        <div aria-hidden className={`pointer-events-none absolute bottom-0 right-[1%] h-full w-[48%] transition-opacity duration-[1400ms] tall:right-0 tall:h-[46svh] tall:w-full ${ready ? "opacity-0" : "opacity-100"}`}><Image src={bud} alt="" fill priority sizes="(max-width:768px) 80vw, 48vw" className="object-contain object-bottom" /></div>

        <div data-t0 className="wrap absolute inset-0 flex items-center tall:items-start tall:pt-[92px] tall:md:pt-36"><Copy /></div>

        <div data-t1 className="wrap invisible absolute inset-x-0 bottom-[9svh]" aria-hidden><p className={big}><span className={line}><span data-l className="block">Born from</span></span><span className={line}><span data-l className="block">nature.</span></span></p></div>
        <div data-t2 className="wrap invisible absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-between gap-8 max-md:top-[13svh] max-md:translate-y-0" aria-hidden><p className={big}><span className={line}><span data-l className="block">Refined</span></span><span className={line}><span data-l className="block">for your</span></span><span className={line}><span data-l className="block">skin.</span></span></p></div>
        <div data-t3 className="wrap invisible absolute inset-x-0 bottom-[8svh] flex flex-wrap items-end justify-between gap-6 max-md:bottom-0 max-md:bg-[linear-gradient(to_top,#f9eff2_62%,transparent)] max-md:pb-[8svh] max-md:pt-32">
          <p className={big} aria-hidden><span className={line}><span data-l className="block">Discover your</span></span><span className={line}><span data-l className="block">daily ritual.</span></span></p>
          <span className="overflow-hidden"><span data-l className="block"><Link href="/product/fiora-silk-cream" className="btn btn-plum">Discover Fiora</Link></span></span>
        </div>

        <div aria-hidden className="absolute right-[clamp(10px,1.6vw,28px)] top-1/2 hidden h-40 w-px -translate-y-1/2 bg-plum/20 md:block"><div data-bar className="h-full origin-top scale-y-0 bg-plum" /></div>

        <div data-cue className="absolute inset-x-0 bottom-5 flex justify-center md:bottom-7">
          {ready || mode === "pending" ? (
            <a href="#collection" className="flex flex-col items-center gap-2 text-[13px] font-medium text-plum"><span className="max-md:sr-only">Scroll to bloom</span><span aria-hidden className="h-9 w-px bg-plum [animation:cue_2.6s_ease-in-out_infinite]" /></a>
          ) : (
            <div role="status" aria-label="Preparing the bloom" className="flex items-center gap-3 text-[13px] font-medium text-plum">
              <Mark className="size-5 animate-spin [animation-duration:6s]" />
              <span aria-hidden className="h-px w-28 bg-plum/20"><span className="block h-full origin-left bg-plum transition-transform duration-300" style={{ transform: `scaleX(${load / 100})` }} /></span>
              <span aria-hidden className="w-9 tabular-nums">{Math.round(load)}%</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function StillHero() {
  const frames = [
    { src: bud, h: "Born from nature.", alt: "A closed pink peony bud" },
    { src: half, h: "Petal by petal.", alt: "A pink peony halfway open" },
    { src: open, h: "Refined for your skin.", alt: "An open jar of Fiora Silk Cream with its plum lid" },
  ];
  return (
    <section className="bg-[radial-gradient(90%_60%_at_68%_30%,#fffaf7_0%,#f9eff2_42%,#f1d6df_100%)]">
      <div className="wrap grid min-h-svh items-center gap-6 pb-10 pt-28 md:grid-cols-2">
        <Copy />
        <Image src={reveal} alt="A pink peony in full bloom with a jar of Fiora Silk Cream rising from its heart" priority sizes="(max-width:768px) 100vw, 50vw" className="w-full" />
      </div>
      <div className="wrap grid gap-10 pb-24 sm:grid-cols-3">
        {frames.map((f) => <figure key={f.h}><Image src={f.src} alt={f.alt} sizes="(max-width:640px) 100vw, 33vw" className="aspect-square w-full object-contain" /><figcaption className="h-small mt-4 text-center">{f.h}</figcaption></figure>)}
      </div>
    </section>
  );
}
