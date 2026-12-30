"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { catalog, RITUAL } from "@/lib/catalog";
import { useMoney } from "@/lib/money";
import { byId } from "@/lib/products";
import { AddButton, EASE } from "@/components/ui/controls";
import { Lines } from "@/components/ui/Reveal";
import bloom from "@/components/assets/renders/peony-open.webp";

const COPY = [
  "Begin on clean skin. Pat Rosa in with open palms until the day feels rinsed away.",
  "Press half a dropper of Luce over a face that is still a little damp.",
  "Warm a pearl of Fiora and sweep it outward, from the centre of the face to the neck.",
  "When the lights are low, massage Notte in slow circles and leave it until morning.",
];

export function Ritual() {
  const [i, setI] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const money = useMoney();
  const p = byId(RITUAL[i])!;
  const all = RITUAL.reduce((s, id) => s + catalog.find((c) => c.id === id)!.price, 0);
  const key = (e: React.KeyboardEvent) => {
    const d = ["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : ["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + 4) % 4;
    setI(n); tabs.current[n]?.focus();
  };
  return (
    <section aria-labelledby="rit-h" className="on-dark relative overflow-hidden bg-[#572c4e] text-[#f8e8ee]">
      <div className="wrap grid gap-x-10 gap-y-6 py-24 md:py-32 lg:grid-cols-[1fr_1.15fr_0.9fr] lg:items-center">
        <div>
          <Lines id="rit-h" className="h-section text-ivory" lines={["Four steps,", "morning", "to night."]} />
          <div role="tablist" aria-label="Ritual steps" aria-orientation="vertical" onKeyDown={key} className="mt-8 grid grid-cols-4 lg:mt-12 lg:block">
            {RITUAL.map((id, n) => (
              <button key={id} ref={(el) => { tabs.current[n] = el; }} role="tab" id={`rit-t${n}`} aria-selected={i === n} aria-controls="rit-p" tabIndex={i === n ? 0 : -1} onClick={() => setI(n)}
                className={`relative flex w-full items-baseline gap-5 py-3 text-left font-display text-[1.15rem] leading-tight transition-colors duration-500 max-lg:flex-col max-lg:gap-0 xs:text-[1.4rem] lg:border-t lg:border-ivory/20 lg:py-4 lg:text-[2.3rem] ${i === n ? "text-ivory" : "text-[#d9b3c6] hover:text-ivory"}`}>
                <span className="text-base tabular-nums lg:w-8 lg:text-xl"><span className="sr-only">Step </span>{n + 1}</span>{byId(id)!.step}
                {i === n && <motion.span layoutId="rit" className="absolute inset-x-0 top-0 h-px bg-ivory" transition={{ duration: 0.7, ease: EASE }} />}
              </button>
            ))}
          </div>
        </div>
        <div data-product id="rit-stage" className="relative h-[104vw] max-h-[660px] lg:h-[660px]">
          <motion.div animate={{ rotate: i * 42 }} transition={{ duration: 1.6, ease: EASE }} className="absolute left-1/2 top-1/2 -ml-[56%] -mt-[56%] w-[112%]"><Image src={bloom} alt="" sizes="(max-width:1024px) 100vw, 45vw" className="w-full opacity-45" /></motion.div>
          <AnimatePresence>
            <motion.div key={p.id} data-shot className="absolute inset-x-[8%] inset-y-[10%]" initial={{ opacity: 0, y: 90, rotate: 9, scale: 0.86 }} animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }} exit={{ opacity: 0, y: -90, rotate: -9, scale: 0.9 }} transition={{ duration: 0.95, ease: EASE }}>
              <Image src={p.image} alt={p.gallery[0].alt} fill sizes="(max-width:1024px) 80vw, 36vw" className="object-contain" />
            </motion.div>
          </AnimatePresence>
        </div>
        <div role="tabpanel" id="rit-p" aria-labelledby={`rit-t${i}`} className="lg:pl-6">
          <AnimatePresence mode="wait">
            <motion.div key={p.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16, transition: { duration: 0.2 } }} transition={{ duration: 0.7, ease: EASE }} className="lg:min-h-[250px]">
              <h3 className="text-[2.2rem] text-ivory"><Link href={`/product/${p.slug}`}>{p.name}</Link></h3>
              <p className="mt-1 text-sm">{p.size}, {money(p.price)}</p>
              <p className="mt-5 max-w-[40ch]">{COPY[i]}</p>
            </motion.div>
          </AnimatePresence>
          <div className="mt-7 flex flex-col gap-3 sm:max-w-sm">
            <AddButton id={p.id} tone="ivory" origin="#rit-stage [data-shot]">Add {p.short} to Bag</AddButton>
            <AddButton id={RITUAL} tone="line" origin="#rit-stage [data-shot]" className="!text-ivory !shadow-[inset_0_0_0_1px_rgb(255_250_247/0.5)]">Add the complete ritual, {money(all)}</AddButton>
          </div>
          <p className="mt-4 text-sm">Use code RITUAL15 at checkout for 15% off all four.</p>
        </div>
      </div>
    </section>
  );
}
