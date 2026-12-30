"use client";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { EASE, Stars } from "@/components/ui/controls";
import { Lines } from "@/components/ui/Reveal";

const quotes = [
  { name: "Sample customer A", about: "Fiora Silk Cream", n: 5, tone: "#dda9bd", text: "I put it on slowly now. It has become the two quietest minutes of my morning." },
  { name: "Sample customer B", about: "Rosa Velvet Essence", n: 5, tone: "#e9b9a8", text: "The bottle lives on my windowsill. The light goes straight through it." },
  { name: "Sample customer C", about: "Notte Recovery Balm", n: 4, tone: "#b98cb0", text: "Rich without being heavy. My hands get whatever is left over, and they are grateful." },
];
export function Testimonials() {
  const [[i, d], set] = useState([0, 1]);
  const x0 = useRef(0);
  const go = (n: number) => set([(i + n + quotes.length) % quotes.length, n]);
  const q = quotes[i];
  const arrow = "grid size-13 place-items-center text-plum shadow-[inset_0_0_0_1px_rgb(112_59_100/0.35)] transition-colors duration-500 hover:bg-plum hover:text-ivory";
  return (
    <section aria-labelledby="tes-h" aria-roledescription="carousel" className="overflow-hidden py-24 md:py-40">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Lines id="tes-h" className="h-small !text-[clamp(1.8rem,3vw,2.6rem)]" lines={["Beautiful rituals.", "Beautiful experiences."]} />
          <p className="max-w-[36ch] bg-petal px-4 py-3 text-sm">Sample testimonials, written for this prototype. They are not real customer reviews.</p>
        </div>
        <div className="relative mt-14 min-h-[430px] touch-pan-y md:mt-20 md:min-h-[400px]" onPointerDown={(e) => { x0.current = e.clientX; }} onPointerUp={(e) => { const m = e.clientX - x0.current; if (Math.abs(m) > 60) go(m < 0 ? 1 : -1); }}>
          <AnimatePresence custom={d} initial={false}>
            <motion.figure key={i} custom={d} aria-live="polite" className="absolute inset-0"
              variants={{ in: (k: number) => ({ x: `${k * 60}%`, opacity: 0 }), on: { x: 0, opacity: 1 }, out: (k: number) => ({ x: `${k * -60}%`, opacity: 0 }) }} initial="in" animate="on" exit="out" transition={{ duration: 0.95, ease: EASE }}>
              <blockquote className="max-w-[20ch] font-display text-[clamp(2.2rem,5.6vw,5.4rem)] font-medium leading-[1.02] tracking-[-0.025em] md:max-w-[24ch]">“{q.text}”</blockquote>
              <figcaption className="mt-9 flex items-center gap-4">
                <span aria-hidden className="grid size-14 place-items-center rounded-[58%_42%_52%_48%/46%_56%_44%_54%] font-display text-2xl" style={{ background: q.tone }}>{q.name.slice(-1)}</span>
                <span><span className="block font-medium">{q.name}</span><span className="quiet block text-sm">{q.about}</span></span>
                <span className="ml-2"><Stars n={q.n} /></span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>
        <div className="mt-6 flex items-center gap-2">
          <button type="button" className={arrow} aria-label="Previous testimonial" onClick={() => go(-1)}><ArrowLeft strokeWidth={1.3} /></button>
          <button type="button" className={arrow} aria-label="Next testimonial" onClick={() => go(1)}><ArrowRight strokeWidth={1.3} /></button>
          <span className="quiet ml-4 text-sm tabular-nums">{i + 1} of {quotes.length}</span>
        </div>
      </div>
    </section>
  );
}
