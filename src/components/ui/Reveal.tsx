"use client";
import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

function useInView() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    // A fully clipped mask reports no visible area, so watch its parent instead.
    io.observe(el.classList.contains("rm") && el.parentElement ? el.parentElement : el);
    return () => io.disconnect();
  }, []);
  return ref;
}

type Base = { as?: ElementType; className?: string; delay?: number; style?: CSSProperties; id?: string };

export function Reveal({ as: T = "div", className = "", delay = 0, style, children, ...r }: Base & { children: ReactNode }) {
  const ref = useInView();
  return <T ref={ref} className={`rv ${className}`} style={{ ...style, "--d": `${delay}ms` }} suppressHydrationWarning {...r}>{children}</T>;
}

/** Headline whose lines rise out of a mask, one after the other. */
export function Lines({ as: T = "h2", className = "", delay = 0, lines, style, ...r }: Base & { lines: ReactNode[] }) {
  const ref = useInView();
  return (
    <T ref={ref} className={`rl ${className}`} style={{ ...style, "--d": `${delay}ms` }} suppressHydrationWarning {...r}>
      {lines.map((l, i) => <span key={i} className="block"><span className="block" style={{ "--i": i } as CSSProperties}>{l}{i < lines.length - 1 ? " " : ""}</span></span>)}
    </T>
  );
}

/** Image that unveils from the bottom edge. */
export function Masked({ className = "", delay = 0, children }: { className?: string; delay?: number; children: ReactNode }) {
  const ref = useInView();
  return <div><div ref={ref as React.RefObject<HTMLDivElement>} className={`rm overflow-hidden ${className}`} style={{ "--d": `${delay}ms` } as CSSProperties} suppressHydrationWarning>{children}</div></div>;
}
