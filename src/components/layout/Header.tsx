"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Menu, Search, ShoppingBag, User } from "lucide-react";
import { mainNav } from "@/lib/site";
import { useLines, useUI } from "@/lib/store";
import { Mark, Wordmark } from "@/components/ui/Mark";

export function Header() {
  const path = usePathname();
  const [solid, setSolid] = useState(false);
  const lines = useLines();
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const set = useUI((s) => s.set);
  useEffect(() => {
    const on = () => setSolid(scrollY > 40);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  const icon = "grid size-11 place-items-center transition-colors hover:text-plum";
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-5">
      <div className={`mx-auto flex h-[60px] max-w-[1600px] items-center justify-between pl-4 pr-1.5 transition-[background-color,box-shadow,backdrop-filter] duration-700 md:h-[68px] md:pl-7 md:pr-4 ${solid ? "bg-[#fbf2f4]/88 shadow-[0_10px_40px_-18px_rgb(112_59_100/0.35)] backdrop-blur-xl" : "bg-[#f9eff2]/25"}`}>
        <Link href="/" className="flex items-center gap-2.5 text-[#45203f]" aria-label="VELORIÉ home"><Mark className="size-6 md:size-7" /><Wordmark className="text-[1.35rem] md:text-[1.6rem]" /></Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex gap-1">
            {mainNav.map((l) => {
              const on = l.href === "/" ? path === "/" : path.startsWith(l.href) || (l.href === "/shop" && path.startsWith("/product"));
              return (
                <li key={l.href}><Link href={l.href} aria-current={on ? "page" : undefined} className="relative block px-4 py-3 text-[15px] font-medium transition-colors hover:text-plum">
                  {l.label}{on && <motion.span layoutId="nav" className="absolute inset-x-4 bottom-2 h-px bg-plum" transition={{ duration: 0.6, ease: [0.22, 0.8, 0.2, 1] }} />}
                </Link></li>
              );
            })}
          </ul>
        </nav>
        <div className="flex items-center">
          <button type="button" className={icon} aria-label="Search" onClick={() => set({ search: true })}><Search size={20} strokeWidth={1.5} /></button>
          <Link href="/account" className={`${icon} max-sm:hidden`} aria-label="Your account"><User size={20} strokeWidth={1.5} /></Link>
          <button type="button" id="bag-icon" className={`${icon} relative`} aria-label={`Shopping bag, ${count} ${count === 1 ? "item" : "items"}`} onClick={() => set({ bag: true })}>
            <motion.span key={count} initial={count ? { rotate: -14, scale: 1.18 } : false} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 9 }}><ShoppingBag size={20} strokeWidth={1.5} /></motion.span>
            {count > 0 && <motion.span key={`c${count}`} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 480, damping: 18 }} className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-plum px-1 text-[11px] font-semibold leading-none text-ivory">{count}</motion.span>}
          </button>
          <button type="button" className={`${icon} lg:hidden`} aria-label="Open menu" onClick={() => set({ menu: true })}><Menu size={22} strokeWidth={1.5} /></button>
        </div>
      </div>
    </header>
  );
}
