"use client";
import Link from "next/link";
import { useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Minus, Plus, Star } from "lucide-react";
import { gsap } from "gsap";
import { MAX_QTY } from "@/lib/catalog";
import { addToBag, useHydrated, useShop, useUI } from "@/lib/store";
import { getProduct, byId } from "@/lib/products";

export const EASE = [0.22, 0.8, 0.2, 1] as const;

/** Pulls its child a few pixels toward the cursor. Mouse only. */
export function Magnetic({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = ref.current.getBoundingClientRect();
    gsap.to(ref.current.firstElementChild, { x: (e.clientX - r.x - r.width / 2) * 0.16, y: (e.clientY - r.y - r.height / 2) * 0.28, duration: 0.6, ease: "power3.out" });
  };
  const leave = () => ref.current && gsap.to(ref.current.firstElementChild, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1,0.5)" });
  return <span ref={ref} onPointerMove={move} onPointerLeave={leave} className={`inline-block ${className}`}>{children}</span>;
}

export function ButtonLink({ href, children, tone = "plum", className = "" }: { href: string; children: ReactNode; tone?: "plum" | "line" | "ivory"; className?: string }) {
  return <Magnetic className={className}><Link href={href} className={`btn btn-${tone} w-full`}>{children}</Link></Magnetic>;
}

export function Quantity({ value, onChange, label, small }: { value: number; onChange: (n: number) => void; label: string; small?: boolean }) {
  const b = `grid place-items-center ${small ? "size-10" : "h-[52px] w-12"} text-plum transition-colors hover:bg-petal disabled:opacity-35 disabled:hover:bg-transparent`;
  return (
    <div role="group" aria-label={`Quantity of ${label}`} className="inline-flex items-center shadow-[inset_0_0_0_1px_rgb(112_59_100/0.32)]">
      <button type="button" className={b} aria-label={`One fewer ${label}`} disabled={value <= 1} onClick={() => onChange(value - 1)}><Minus size={15} strokeWidth={1.6} /></button>
      <span aria-live="polite" className="w-7 overflow-hidden text-center tabular-nums">
        <motion.span key={value} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.35, ease: EASE }} className="block">{value}</motion.span>
      </span>
      <button type="button" className={b} aria-label={`One more ${label}`} disabled={value >= MAX_QTY} onClick={() => onChange(value + 1)}><Plus size={15} strokeWidth={1.6} /></button>
    </div>
  );
}

const SPARKS = [0, 60, 120, 180, 240, 300];
export function WishButton({ id, className = "" }: { id: string; className?: string }) {
  const on = useShop((s) => s.wishlist.includes(id));
  const toggle = useShop((s) => s.toggleWish);
  const active = useHydrated() && on;
  const [burst, setBurst] = useState(0);
  const name = byId(id)?.name;
  return (
    <button
      type="button" aria-pressed={active} aria-label={active ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      onClick={() => { toggle(id); if (!active) setBurst((n) => n + 1); useUI.getState().announce(active ? `${name} removed from wishlist` : `${name} saved to wishlist`); }}
      className={`relative grid size-11 place-items-center text-plum ${className}`}
    >
      <motion.span key={String(active)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 13 }}>
        <Heart size={20} strokeWidth={1.5} fill={active ? "currentColor" : "none"} />
      </motion.span>
      {burst > 0 && active && SPARKS.map((a) => (
        <motion.i key={`${burst}-${a}`} aria-hidden className="absolute h-3 w-1.5 rounded-[50%_50%_45%_45%] bg-rosa" initial={{ rotate: a, y: 0, opacity: 1, scale: 0.4 }}
          animate={{ x: Math.sin((a * Math.PI) / 180) * 24, y: -Math.cos((a * Math.PI) / 180) * 24, opacity: 0, scale: 1 }} transition={{ duration: 0.75, ease: "easeOut" }} />
      ))}
    </button>
  );
}

export function AddButton({ id, qty = 1, children = "Add to Bag", className = "", tone = "plum", origin }: { id: string | string[]; qty?: number; children?: ReactNode; className?: string; tone?: "plum" | "line" | "ivory"; origin?: string }) {
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  return (
    <button
      type="button" className={`btn btn-${tone} ${className}`}
      onClick={(e) => {
        // The thumbnail flies from the product image nearest to the button.
        const from = origin ? e.currentTarget.closest("[data-product]")?.querySelector(origin) ?? document.querySelector(origin) : e.currentTarget.closest("[data-product]")?.querySelector("[data-shot]");
        addToBag(id, qty, from ?? e.currentTarget);
        setDone(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setDone(false), 1800);
      }}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={String(done)} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}>{done ? "In your bag" : children}</motion.span>
      </AnimatePresence>
    </button>
  );
}

export function Accordion({ items, open: first = 0 }: { items: { title: string; body: ReactNode }[]; open?: number }) {
  const [open, setOpen] = useState<number | null>(first < 0 ? null : first);
  const id = useId();
  return (
    <div className="line-b">
      {items.map((it, i) => {
        const on = open === i;
        return (
          <div key={it.title} className="line-t">
            <h3 className="font-sans text-base font-medium tracking-normal">
              <button type="button" id={`${id}h${i}`} aria-expanded={on} aria-controls={`${id}p${i}`} onClick={() => setOpen(on ? null : i)} className="flex min-h-16 w-full items-center justify-between gap-6 py-4 text-left leading-snug">
                {it.title}
                <motion.span animate={{ rotate: on ? 45 : 0 }} transition={{ duration: 0.4, ease: EASE }} className="shrink-0 text-plum"><Plus size={18} strokeWidth={1.4} /></motion.span>
              </button>
            </h3>
            <motion.div id={`${id}p${i}`} role="region" aria-labelledby={`${id}h${i}`} inert={!on} initial={false} animate={{ height: on ? "auto" : 0, opacity: on ? 1 : 0 }} transition={{ duration: 0.5, ease: EASE }} className="overflow-hidden">
              <div className="quiet max-w-[62ch] pb-7 pr-8 text-[15px]">{it.body}</div>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}

export function Stars({ n }: { n: number }) {
  return <span role="img" aria-label={`${n} out of 5 stars`} className="inline-flex gap-1 text-plum">{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={14} strokeWidth={1.3} fill={i <= n ? "currentColor" : "none"} />)}</span>;
}

export function Field({ label, error, hint, className = "", ...p }: { label: string; error?: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <input id={id} className="field" aria-invalid={!!error} aria-describedby={error || hint ? `${id}m` : undefined} {...p} />
      {(error || hint) && <p id={`${id}m`} className={`mt-1.5 text-sm ${error ? "text-[#a3244a]" : "quiet"}`}>{error ?? hint}</p>}
    </div>
  );
}
export { getProduct };
