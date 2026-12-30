"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Rotate3d } from "lucide-react";
import { useMoney } from "@/lib/money";
import type { Product } from "@/lib/products";
import { useShop } from "@/lib/store";
import { Accordion, AddButton, EASE, Quantity, Stars, WishButton } from "@/components/ui/controls";
import { Mark } from "@/components/ui/Mark";

const Viewer = dynamic(() => import("@/components/three/Viewer360"), { ssr: false, loading: () => <div role="status" className="absolute inset-0 grid place-items-center text-plum"><Mark className="size-10 animate-spin [animation-duration:5s]" /><span className="sr-only">Loading 3D view</span></div> });

export function ProductDetail({ product: p }: { product: Product }) {
  const [shot, setShot] = useState(0);
  const [qty, setQty] = useState(1);
  const [bar, setBar] = useState(false);
  const buy = useRef<HTMLDivElement>(null);
  const money = useMoney(), router = useRouter();
  const g = p.gallery, live = shot === g.length;
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    if (buy.current) io.observe(buy.current);
    return () => io.disconnect();
  }, []);
  const thumb = "relative aspect-[4/5] w-[72px] shrink-0 bg-petal md:w-full transition-shadow";
  return (
    <div data-product className="wrap grid gap-x-[clamp(2rem,5vw,6rem)] gap-y-10 pt-24 md:pt-32 lg:grid-cols-[1.35fr_1fr]">
      <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
        <div className="flex flex-col-reverse gap-3 md:grid md:grid-cols-[84px_1fr]">
          <div className="flex gap-2 overflow-x-auto p-0.5 md:flex-col" role="group" aria-label="Product views">
            {g.map((m, i) => <button key={i} type="button" aria-label={`Show image ${i + 1}: ${m.alt}`} aria-pressed={shot === i} onClick={() => setShot(i)} className={`${thumb} ${shot === i ? "shadow-[0_0_0_1.5px_var(--color-plum)]" : ""}`}><Image src={m.src} alt="" fill sizes="84px" className={m.cutout ? "object-contain p-1.5" : "object-cover"} /></button>)}
            <button type="button" aria-pressed={live} onClick={() => setShot(g.length)} className={`${thumb} grid place-items-center text-plum ${live ? "shadow-[0_0_0_1.5px_var(--color-plum)]" : ""}`}><span className="flex flex-col items-center gap-1 text-[13px] font-medium"><Rotate3d strokeWidth={1.3} />360°</span></button>
          </div>
          <div className="relative h-[112vw] max-h-[74svh] overflow-hidden bg-petal md:h-[calc(100svh-150px)] md:max-h-[860px]">
            {live ? <Viewer id={p.id} name={p.name} /> : (
              <AnimatePresence initial={false}>
                <motion.div key={shot} data-shot className={`absolute ${g[shot].cutout ? "inset-[7%]" : "inset-0"}`} initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: EASE }}>
                  <Image src={g[shot].src} alt={g[shot].alt} fill priority={shot === 0} quality={88} sizes="(max-width:1024px) 100vw, 55vw" className={g[shot].cutout ? "object-contain" : "object-cover"} />
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>
      <div className="min-w-0 lg:py-6">
        <nav aria-label="Breadcrumb" className="quiet text-sm"><Link href="/shop" className="hover:text-plum">Shop</Link> / <Link href={`/shop?category=${p.categorySlug}`} className="hover:text-plum">{p.category}</Link></nav>
        <h1 className="mt-4 text-[clamp(2.9rem,5vw,4.9rem)] leading-[0.95]">{p.name}</h1>
        <p className="mt-5 flex items-baseline gap-5"><span className="text-2xl tabular-nums">{money(p.price)}</span><span className="quiet">{p.size}</span></p>
        <p className="lede mt-6 max-w-[48ch]">{p.description}</p>
        <div ref={buy} className="mt-8">
          <div className="flex gap-2"><Quantity value={qty} onChange={setQty} label={p.name} /><AddButton id={p.id} qty={qty} className="flex-1 !px-4" /><WishButton id={p.id} className="!size-[52px] shadow-[inset_0_0_0_1px_rgb(112_59_100/0.32)]" /></div>
          <button type="button" className="btn btn-line mt-2 w-full" onClick={() => { useShop.getState().add(p.id, qty); router.push("/checkout"); }}>Buy Now</button>
          <p className="quiet mt-4 text-sm">Free standard delivery on orders over {money(12000)}.</p>
        </div>
        <div className="mt-10">
          <Accordion items={[
            { title: "Description", body: <><p>{p.long}</p><p className="mt-3">{p.packaging}.</p></> },
            { title: "Product Benefits", body: <ul className="space-y-2">{p.benefits.map((b) => <li key={b} className="flex gap-3"><Mark className="mt-1 size-4 shrink-0 text-plum" strokeWidth={2.4} />{b}</li>)}</ul> },
            { title: "Ingredients", body: <><p>{p.ingredients}</p><p className="mt-3">Illustrative formula, awaiting verification by the brand.</p></> },
            { title: "How to Use", body: <ol className="list-decimal space-y-2 pl-5">{p.howTo.map((h) => <li key={h}>{h}</li>)}</ol> },
            { title: "Shipping and Returns", body: <p>Standard delivery takes 3 to 5 business days. Unopened products can be returned within 30 days. <Link href="/shipping-returns" className="link">Read the details</Link></p> },
          ]} />
        </div>
      </div>
      <AnimatePresence>
        {bar && (
          <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.5, ease: EASE }} className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 bg-ivory px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-12px_40px_-20px_rgb(112_59_100/0.5)] lg:hidden">
            <div className="min-w-0"><p className="truncate font-display text-lg leading-tight">{p.name}</p><p className="text-sm tabular-nums">{money(p.price * qty)}</p></div>
            <AddButton id={p.id} qty={qty} className="shrink-0" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const sample = [
  { t: "Lovely texture", n: 5, x: "It spreads easily and never feels like too much." },
  { t: "Beautiful on the shelf", n: 5, x: "The glass has real weight. I kept it after it was empty." },
  { t: "A calm little habit", n: 4, x: "I look forward to it. I would love a larger size." },
];
export function SampleReviews() {
  return (
    <section aria-labelledby="rev-h" className="wrap py-20 md:py-28">
      <div className="flex flex-wrap items-end justify-between gap-6"><h2 id="rev-h" className="h-section">Customer reviews</h2><p className="max-w-[40ch] bg-petal px-4 py-3 text-sm">Sample reviews for layout only. Verified customer reviews will appear here after launch.</p></div>
      <ul className="mt-12 grid gap-10 md:grid-cols-3">{sample.map((r, i) => <li key={r.t} className="line-t pt-6"><Stars n={r.n} /><h3 className="h-small mt-4">{r.t}</h3><p className="quiet mt-2">{r.x}</p><p className="mt-4 text-sm">Sample reviewer {i + 1}</p></li>)}</ul>
    </section>
  );
}
