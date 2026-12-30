"use client";
import { useRef } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import { Mark, Wordmark } from "@/components/ui/Mark";

/** A physical-feeling card: tilts with the pointer, catches light, flips for the security code. */
export function PayCard({ method, flipped, last4, name, expiry, cvcLength }: { method: "card" | "transfer"; flipped: boolean; last4: string; name: string; expiry: string; cvcLength: number }) {
  const box = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const rx = useSpring(mx, { stiffness: 120, damping: 16 }), ry = useSpring(my, { stiffness: 120, damping: 16 });
  const gx = useMotionValue(30), gy = useMotionValue(10);
  const glare = useMotionTemplate`radial-gradient(60% 80% at ${gx}% ${gy}%, rgb(255 235 242 / 0.42), transparent 65%)`;
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !box.current) return;
    const r = box.current.getBoundingClientRect(), x = (e.clientX - r.x) / r.width, y = (e.clientY - r.y) / r.height;
    mx.set((0.5 - y) * 14); my.set((x - 0.5) * 18); gx.set(x * 100); gy.set(y * 100);
  };
  const face = "absolute inset-0 overflow-hidden rounded-[14px] [backface-visibility:hidden] text-[#fbeaf0]";
  const spin = { duration: 0.95, ease: [0.3, 0.7, 0.2, 1] as const };
  return (
    <div ref={box} aria-hidden onPointerMove={move} onPointerLeave={() => { mx.set(0); my.set(0); }} className="mx-auto w-full max-w-[400px] [perspective:1300px]">
      <motion.div style={{ rotateX: rx, rotateY: ry }} className="[transform-style:preserve-3d]">
        <motion.div key={method} initial={{ rotateZ: 9, y: 46, rotateY: -70, opacity: 0 }} animate={{ rotateZ: 0, y: 0, opacity: 1, rotateY: flipped ? 180 : 0 }} transition={spin} className="relative aspect-[1.586] rounded-[14px] shadow-[0_34px_60px_-26px_rgb(74_24_66/0.75),0_8px_18px_-10px_rgb(74_24_66/0.5)] [transform-style:preserve-3d]">
          <div className={face} style={{ background: method === "card" ? "linear-gradient(125deg,#8b4f7c 0%,#5b2c54 38%,#33142f 100%)" : "linear-gradient(125deg,#f3cfdb 0%,#dda9bd 50%,#b97495 100%)" }}>
            <Mark className={`absolute -right-14 -top-16 size-72 ${method === "card" ? "text-ivory/10" : "text-plum/15"}`} strokeWidth={0.5} />
            <div className={`relative flex h-full flex-col justify-between p-[7%] ${method === "card" ? "" : "text-[#3a1b35]"}`}>
              <div className="flex items-center justify-between"><Wordmark className="text-xl" /><span className="text-xs">{method === "card" ? "Test mode" : "Bank transfer"}</span></div>
              {method === "card" ? (
                <>
                  <svg viewBox="0 0 44 32" className="w-11"><rect width="44" height="32" rx="6" fill="#e6bda9" /><path d="M0 11h14v10H0M44 11H30v10h14M14 0v32M30 0v32" fill="none" stroke="#8b5a55" strokeWidth="1.1" /></svg>
                  <div><p className="text-[clamp(1rem,4.6vw,1.35rem)] tabular-nums tracking-[0.1em]">•••• •••• •••• {last4 || "••••"}</p><div className="mt-3 flex justify-between text-sm"><span className="truncate pr-4">{name || "Name on card"}</span><span className="tabular-nums">{expiry || "MM / YY"}</span></div></div>
                </>
              ) : <p className="max-w-[24ch] font-display text-2xl leading-tight">Reserve now, transfer within three days.</p>}
            </div>
            <motion.div className="absolute inset-0 mix-blend-screen" style={{ background: glare }} />
          </div>
          <div className={`${face} [transform:rotateY(180deg)]`} style={{ background: "linear-gradient(235deg,#7a426c,#4b2145 45%,#2c1129)" }}>
            <div className="mt-[8%] h-[20%] bg-[#1b0a19]" />
            <div className="mx-[7%] mt-[7%] flex h-[17%] items-center bg-[repeating-linear-gradient(135deg,#fffaf7_0_6px,#f1d6df_6px_12px)]"><span className="ml-auto grid h-full w-[22%] place-items-center bg-ivory italic tabular-nums tracking-widest text-ink">{"•".repeat(cvcLength) || "•••"}</span></div>
            <p className="mx-[7%] mt-[6%] text-xs">The security code is never saved or shown.</p>
            <motion.div className="absolute inset-0 mix-blend-screen" style={{ background: glare }} />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
