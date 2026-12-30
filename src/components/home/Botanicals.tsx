"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { INGREDIENT_NOTE, ingredients } from "@/lib/ingredients";
import { byId } from "@/lib/products";
import { EASE } from "@/components/ui/controls";
import { Lines, Reveal } from "@/components/ui/Reveal";

const SHAPE = ["50% 50% 46% 54% / 62% 58% 42% 38%", "58% 42% 52% 48% / 46% 56% 44% 54%", "44% 56% 58% 42% / 56% 44% 56% 44%", "54% 46% 42% 58% / 48% 60% 40% 52%"];

/** Four living shapes. The selected one opens wide and shows its notes. */
export function Botanicals({ heading = true }: { heading?: boolean }) {
  const [on, setOn] = useState(0);
  return (
    <section aria-label="Ingredients" className="overflow-hidden py-24 md:py-36">
      <div className="wrap">
        {heading && (
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6 md:mb-16">
            <Lines className="h-section" lines={["Rooted in nature.", "Refined with care."]} />
            <Reveal delay={150}><Link href="/ingredients" className="link">Read about our ingredients</Link></Reveal>
          </div>
        )}
        <div className="flex flex-col gap-4 lg:h-[640px] lg:flex-row lg:gap-5">
          {ingredients.map((it, i) => {
            const open = on === i;
            return (
              <motion.article key={it.id} layout transition={{ duration: 0.95, ease: EASE }} className={`relative min-w-0 lg:h-full ${open ? "lg:flex-[2.7]" : "lg:flex-1"}`}>
                <motion.div layout transition={{ duration: 0.95, ease: EASE }} className={`relative w-full overflow-hidden lg:absolute lg:inset-0 lg:h-full ${open ? "h-[86vw] sm:h-[60vw]" : "h-28 sm:h-36"} ${open ? "" : i % 2 ? "lg:float-a" : "lg:float-b"}`} style={{ borderRadius: open ? "0% 0% 0% 0%" : SHAPE[i] }}>
                  <motion.div layout className="absolute inset-0"><Image src={it.image} alt={it.alt} fill quality={88} sizes="(max-width:1024px) 100vw, 46vw" className="object-cover" /></motion.div>
                  <div className={`absolute inset-0 bg-[linear-gradient(to_top,rgb(48_20_44/0.86),rgb(48_20_44/0.55)_38%,transparent_76%)] transition-opacity duration-700 ${open ? "opacity-0 lg:opacity-100" : "bg-[#5a2350]/45 opacity-100"}`} />
                </motion.div>
                <h3 className="font-sans">
                  <button type="button" aria-expanded={open} aria-controls={`ing-${it.id}`} onClick={() => setOn(i)} className={`absolute z-10 text-ivory ${open ? "inset-x-0 top-0 h-[86vw] sm:h-[60vw] lg:h-full" : "inset-0"} flex items-center justify-center`}>
                    <span className={`flex flex-col items-center gap-3 px-3 text-center font-display text-[1.9rem] leading-none transition-opacity duration-500 ${open ? "opacity-0" : "opacity-100"}`}>{it.name}<Plus size={20} strokeWidth={1.2} aria-hidden className="max-lg:hidden" /></span>
                  </button>
                </h3>
                <motion.div id={`ing-${it.id}`} inert={!open} initial={false} animate={{ opacity: open ? 1 : 0, y: open ? 0 : 24 }} transition={{ duration: open ? 0.8 : 0.2, delay: open ? 0.35 : 0, ease: EASE }}
                  className={`on-dark z-20 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-0 lg:p-10 lg:text-ivory ${open ? "pt-5 max-lg:pb-6" : "h-0 overflow-hidden lg:h-auto"}`}>
                  <div className="lg:w-[clamp(400px,42vw,680px)] lg:max-w-full">
                    <p className="font-display text-[clamp(2.4rem,4vw,3.6rem)] leading-none">{it.name}</p>
                    <p className="mt-1 text-sm italic">{it.latin}</p>
                    <p className="mt-4 max-w-[52ch] text-[15px]">{it.detail}</p>
                    <dl className="mt-4 flex flex-wrap gap-x-10 gap-y-3 text-sm">
                      <div><dt className="font-semibold">On the skin</dt><dd>{it.feel}</dd></div>
                      <div><dt className="font-semibold">Found in</dt><dd className="flex flex-wrap gap-x-3">{it.found.map((id) => { const p = byId(id)!; return <Link key={id} href={`/product/${p.slug}`} className="pointer-events-auto underline underline-offset-4">{p.short}</Link>; })}</dd></div>
                    </dl>
                  </div>
                </motion.div>
              </motion.article>
            );
          })}
        </div>
        <p className="quiet mt-7 text-sm">{INGREDIENT_NOTE}</p>
      </div>
    </section>
  );
}
