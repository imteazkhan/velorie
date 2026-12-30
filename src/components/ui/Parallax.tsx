"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

/** Drifts its content by `amount` percent of its height while it crosses the viewport. */
export function Parallax({ children, amount = 12, rotate = 0, className = "" }: { children: ReactNode; amount?: number; rotate?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = gsap.fromTo(el, { yPercent: -amount, rotate: -rotate }, { yPercent: amount, rotate, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
    return () => { t.scrollTrigger?.kill(); t.kill(); };
  }, [amount, rotate]);
  return <div ref={ref} className={className}>{children}</div>;
}
