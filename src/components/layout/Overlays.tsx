"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { FREE_SHIPPING, RITUAL, totals } from "@/lib/catalog";
import { useMoney } from "@/lib/money";
import { byId, products } from "@/lib/products";
import { searchProducts } from "@/lib/search";
import { mainNav } from "@/lib/site";
import { useLines, useShop, useUI } from "@/lib/store";
import { AddButton, EASE, Quantity, WishButton } from "@/components/ui/controls";
import { Mark, Wordmark } from "@/components/ui/Mark";
import { Thumb } from "@/components/ui/ProductShot";
import { useDialog } from "@/components/ui/useDialog";
import bloom from "@/components/assets/renders/peony-open.webp";

function Scrim({ onClick }: { onClick: () => void }) {
  return <motion.div aria-hidden onClick={onClick} className="fixed inset-0 z-[60] bg-ink/45" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }} />;
}
const closeBtn = "grid size-11 place-items-center text-plum transition-transform duration-500 ease-petal hover:rotate-90";

export function ShippingProgress({ subtotal }: { subtotal: number }) {
  const money = useMoney();
  const left = FREE_SHIPPING - subtotal;
  return (
    <div>
      <p className="text-sm" aria-live="polite">{left > 0 ? <>You are <strong className="font-semibold">{money(left)}</strong> away from free standard delivery.</> : "Standard delivery is on us."}</p>
      <div className="mt-2.5 h-[3px] bg-petal" aria-hidden><motion.div className="h-full origin-left bg-plum" initial={false} animate={{ scaleX: Math.min(1, subtotal / FREE_SHIPPING) }} transition={{ duration: 0.9, ease: EASE }} /></div>
    </div>
  );
}

export function BagLine({ id, qty, onNavigate }: { id: string; qty: number; onNavigate?: () => void }) {
  const p = byId(id);
  const money = useMoney();
  const { setQty, remove } = useShop.getState();
  if (!p) return null;
  return (
    <motion.li layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60 }} transition={{ duration: 0.5, ease: EASE }} className="line-b flex gap-4 py-5">
      <Link href={`/product/${p.slug}`} onClick={onNavigate} tabIndex={-1} aria-hidden><Thumb product={p} className="h-[116px] w-[92px]" /></Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-3">
          <Link href={`/product/${p.slug}`} onClick={onNavigate} className="font-display text-[1.35rem] font-medium leading-tight hover:text-plum">{p.name}</Link>
          <span className="shrink-0 tabular-nums">{money(p.price * qty)}</span>
        </div>
        <p className="quiet text-sm">{p.size}{qty > 1 && <>, {money(p.price)} each</>}</p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <Quantity small value={qty} onChange={(n) => setQty(id, n)} label={p.name} />
          <button type="button" className="min-h-10 text-sm text-plum underline decoration-rosa underline-offset-4 hover:decoration-plum" onClick={() => { remove(id); useUI.getState().announce(`${p.name} removed from your bag`); }}>Remove<span className="sr-only"> {p.name}</span></button>
        </div>
      </div>
    </motion.li>
  );
}

function BagDrawer() {
  const { bag, set } = useUI();
  const close = () => set({ bag: false });
  const ref = useDialog<HTMLDivElement>(bag, close);
  const lines = useLines();
  const money = useMoney();
  const t = totals(lines);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const missing = RITUAL.find((id) => !lines.some((l) => l.id === id));
  const next = missing ? byId(missing) : undefined;
  return (
    <AnimatePresence>
      {bag && (
        <>
          <Scrim onClick={close} />
          <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Shopping bag" data-lenis-prevent
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.75, ease: EASE }}
            className="fixed inset-y-0 right-0 z-[61] flex w-full flex-col bg-ivory outline-none sm:w-[480px]">
            <div className="flex items-center justify-between px-5 pb-4 pt-5 sm:px-8 sm:pt-7">
              <h2 className="h-small">Your bag <span className="text-plum">({count})</span></h2>
              <button type="button" className={closeBtn} aria-label="Close bag" onClick={close}><X size={22} strokeWidth={1.4} /></button>
            </div>
            {lines.length === 0 ? (
              <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-8 text-center">
                <Image src={bloom} alt="" sizes="260px" className="w-52" />
                <p className="h-small mt-4">Nothing here yet</p>
                <p className="quiet mt-2 max-w-[30ch]">Begin with one small luxury. The rest of the ritual can follow.</p>
                <Link href="/shop" onClick={close} className="btn btn-plum mt-7">Explore the Collection</Link>
              </div>
            ) : (
              <>
                <div className="px-5 pb-4 sm:px-8"><ShippingProgress subtotal={t.subtotal} /></div>
                <div className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-8">
                  <ul className="line-t"><AnimatePresence initial={false}>{lines.map((l) => <BagLine key={l.id} {...l} onNavigate={close} />)}</AnimatePresence></ul>
                  {next && (
                    <div data-product className="my-6 flex items-center gap-4 bg-blush p-3">
                      <div data-shot><Thumb product={next} className="h-20 w-16" sizes="64px" /></div>
                      <div className="min-w-0 flex-1"><p className="quiet text-[13px]">Next in the ritual</p><p className="font-display text-xl leading-tight">{next.name}</p><p className="text-sm tabular-nums">{money(next.price)}</p></div>
                      <button type="button" className="min-h-11 px-3 text-sm font-medium text-plum underline underline-offset-4" onClick={() => useShop.getState().add(next.id)}>Add<span className="sr-only"> {next.name}</span></button>
                    </div>
                  )}
                </div>
                <div className="line-t px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 sm:px-8 sm:pb-8">
                  <div className="flex items-baseline justify-between"><span>Subtotal</span><span className="font-display text-3xl tabular-nums">{money(t.subtotal)}</span></div>
                  <p className="quiet mt-1 text-sm">Delivery {t.shipping === 0 ? "is free" : `from ${money(t.shipping)}`}. Discount codes are added at checkout.</p>
                  <Link href="/checkout" onClick={close} className="btn btn-plum mt-5 w-full">Proceed to Checkout</Link>
                  <button type="button" onClick={close} className="mt-2 min-h-11 w-full text-sm font-medium text-plum">Continue Shopping</button>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function SearchPanel() {
  const { search, set } = useUI();
  const close = () => set({ search: false });
  const ref = useDialog<HTMLDivElement>(search, close);
  const [q, setQ] = useState("");
  const router = useRouter();
  const money = useMoney();
  const hits = q.trim() ? searchProducts(q) : products;
  return (
    <AnimatePresence>
      {search && (
        <>
          <Scrim onClick={close} />
          <motion.div ref={ref} role="dialog" aria-modal="true" aria-label="Search" data-lenis-prevent initial={{ y: "-100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ duration: 0.7, ease: EASE }}
            className="fixed inset-x-0 top-0 z-[61] max-h-dvh overflow-y-auto bg-ivory">
            <div className="wrap py-6 md:py-10">
              <div className="flex justify-end"><button type="button" className={closeBtn} aria-label="Close search" onClick={close}><X size={22} strokeWidth={1.4} /></button></div>
              <form role="search" onSubmit={(e) => { e.preventDefault(); if (!q.trim()) return; close(); router.push(`/search?q=${encodeURIComponent(q.trim())}`); }} className="flex items-center gap-4 border-b border-plum pb-3">
                <label htmlFor="site-search" className="sr-only">Search products and journal</label>
                <input id="site-search" data-autofocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for cream, rose, night care" autoComplete="off" className="w-full bg-transparent font-display text-[clamp(1.6rem,4vw,3.25rem)] leading-tight outline-none placeholder:text-ink/60" />
                <button className="grid size-12 shrink-0 place-items-center text-plum" aria-label="See all results"><Search strokeWidth={1.4} /></button>
              </form>
              <p className="quiet mt-6 text-sm" aria-live="polite">{q.trim() ? `${hits.length} ${hits.length === 1 ? "product" : "products"} found` : "The collection"}</p>
              <ul className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
                {hits.map((p) => (
                  <li key={p.id}><Link href={`/product/${p.slug}`} onClick={close} className="flex items-center gap-4 py-2 hover:text-plum"><Thumb product={p} className="h-24 w-20" /><span><span className="block font-display text-xl leading-tight">{p.name}</span><span className="quiet text-sm">{money(p.price)}</span></span></Link></li>
                ))}
              </ul>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function MobileMenu() {
  const { menu, set } = useUI();
  const close = () => set({ menu: false });
  const ref = useDialog<HTMLDivElement>(menu, close);
  return (
    <AnimatePresence>
      {menu && (
        <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Menu" data-lenis-prevent
          initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} exit={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 0.75, ease: EASE }}
          className="fixed inset-0 z-[62] flex flex-col overflow-y-auto bg-petal outline-none">
          <div className="flex items-center justify-between px-5 py-4"><Wordmark className="text-xl" /><button type="button" className={closeBtn} aria-label="Close menu" onClick={close}><X strokeWidth={1.4} /></button></div>
          <nav aria-label="Mobile" className="relative z-10 flex-1 px-5 pt-6">
            <ul>
              {[...mainNav, { href: "/journal", label: "Journal" }].map((l, i) => (
                <li key={l.href} className="overflow-hidden"><motion.div initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.8, delay: 0.15 + i * 0.06, ease: EASE }}><Link href={l.href} onClick={close} className="block py-1.5 font-display text-[2.9rem] leading-tight">{l.label}</Link></motion.div></li>
              ))}
            </ul>
            <ul className="mt-8 grid grid-cols-2 gap-x-4 pb-8">
              {[["Account", "/account"], ["Wishlist", "/wishlist"], ["Track Order", "/track-order"], ["Contact Us", "/contact"]].map(([l, h]) => <li key={h}><Link href={h} onClick={close} className="flex min-h-11 items-center">{l}</Link></li>)}
            </ul>
          </nav>
          <Image src={bloom} alt="" sizes="90vw" className="pointer-events-none absolute -bottom-32 -right-32 w-96 opacity-60" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function QuickView() {
  const { quick, set } = useUI();
  const p = quick ? byId(quick) : undefined;
  const close = () => set({ quick: null });
  const ref = useDialog<HTMLDivElement>(!!p, close);
  const money = useMoney();
  return (
    <AnimatePresence>
      {p && (
        <>
          <Scrim onClick={close} />
          <div className="pointer-events-none fixed inset-0 z-[61] grid items-end md:place-items-center md:p-8">
            <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`Quick view: ${p.name}`} data-product data-lenis-prevent
              initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }} transition={{ duration: 0.6, ease: EASE }}
              className="pointer-events-auto relative grid max-h-[92dvh] w-full max-w-5xl overflow-y-auto bg-ivory outline-none md:grid-cols-2">
              <button type="button" className={`${closeBtn} absolute right-2 top-2 z-10`} aria-label="Close quick view" onClick={close}><X strokeWidth={1.4} /></button>
              <div className="relative h-[38dvh] bg-petal md:h-auto md:min-h-[560px]"><motion.div data-shot className="absolute inset-[8%]" initial={{ scale: 0.86, rotate: -5 }} animate={{ scale: 1, rotate: 0 }} transition={{ duration: 1.1, ease: EASE }}><Image src={p.image} alt={p.gallery[0].alt} fill sizes="(max-width:768px) 90vw, 480px" className="object-contain" /></motion.div></div>
              <div className="flex flex-col justify-center p-6 md:p-12">
                <p className="quiet text-sm">{p.category}, {p.size}</p>
                <h2 className="mt-2 text-[clamp(2.2rem,4vw,3.4rem)]">{p.name}</h2>
                <p className="mt-3 text-xl tabular-nums">{money(p.price)}</p>
                <p className="quiet mt-5">{p.description}</p>
                <ul className="mt-5 space-y-1.5 text-[15px]">{p.benefits.map((b) => <li key={b} className="flex gap-3"><Mark className="mt-1 size-4 shrink-0 text-plum" strokeWidth={2.4} />{b}</li>)}</ul>
                <div className="mt-8 flex gap-2"><AddButton id={p.id} className="flex-1" /><WishButton id={p.id} className="!size-[52px] shadow-[inset_0_0_0_1px_rgb(112_59_100/0.32)]" /></div>
                <Link href={`/product/${p.slug}`} onClick={close} className="link mt-6 self-start">See full details</Link>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

function FlyLayer() {
  const { flights, land } = useUI();
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[70]">
      {flights.map((f) => {
        const p = byId(f.id);
        const t = document.getElementById("bag-icon")?.getBoundingClientRect();
        if (!p || !t) return null;
        const size = Math.min(f.from.w, f.from.h, 240);
        const x0 = f.from.x + f.from.w / 2 - size / 2, y0 = f.from.y + f.from.h / 2 - size / 2;
        const x1 = t.x + t.width / 2 - size / 2, y1 = t.y + t.height / 2 - size / 2;
        return (
          <motion.div key={f.key} className="absolute left-0 top-0" style={{ width: size, height: size }} initial={{ x: x0, y: y0, scale: 1, rotate: 0, opacity: 1 }}
            animate={{ x: [x0, (x0 + x1) / 2, x1], y: [y0, Math.min(y0, y1) + Math.abs(y0 - y1) * 0.18, y1], scale: [1, 0.55, 0.08], rotate: [0, -10, 14], opacity: [1, 1, 0.3] }}
            transition={{ duration: 0.85, ease: [0.5, 0, 0.2, 1], times: [0, 0.5, 1] }} onAnimationComplete={() => land(f.key)}>
            <Image src={p.image} alt="" fill sizes="240px" className="object-contain" />
          </motion.div>
        );
      })}
    </div>
  );
}

export function Overlays() {
  const path = usePathname();
  const first = useRef(true);
  const say = useUI((s) => s.say);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    useUI.getState().set({ menu: false, search: false, quick: null, bag: false });
  }, [path]);
  return <><BagDrawer /><SearchPanel /><MobileMenu /><QuickView /><FlyLayer /><div role="status" className="sr-only">{say}</div></>;
}
