"use client";
import Image from "next/image";
import Link from "next/link";
import { footerNav, site } from "@/lib/site";
import { currencies } from "@/lib/money";
import { useHydrated, useShop } from "@/lib/store";
import { Mark, Wordmark } from "@/components/ui/Mark";
import bloom from "@/components/assets/renders/peony-open.webp";

const social = {
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17 7h.01" /></>,
  pinterest: <><circle cx="12" cy="12" r="9" /><path d="M10 20.5 12.4 10M9 13c-1.6-3 .3-6 3.3-6 2.6 0 4 1.8 3.7 4.1-.3 2.4-1.7 4-3.4 3.9-.9 0-1.5-.5-1.6-1.2" /></>,
  tiktok: <path d="M14 3v11.5a3.75 3.75 0 1 1-3.75-3.75M14 3c.3 2.8 2.2 4.6 5 4.8" />,
};

function PayIcons() {
  const box = "grid h-7 w-11 place-items-center bg-ivory text-[#45203f]";
  return (
    <ul className="flex gap-1.5" aria-label="Accepted payment methods">
      <li className={box}><span className="text-[11px] font-extrabold italic tracking-tight">VISA</span></li>
      <li className={box}><svg viewBox="0 0 32 20" className="h-4" role="img" aria-label="Mastercard"><circle cx="12" cy="10" r="8" fill="#703b64" /><circle cx="20" cy="10" r="8" fill="#dda9bd" fillOpacity=".85" /></svg></li>
      <li className={box}><span className="text-[9px] font-extrabold tracking-tight">AMEX</span></li>
    </ul>
  );
}

export function Footer() {
  const currency = useShop((s) => s.currency);
  const ready = useHydrated();
  return (
    <footer className="on-dark relative overflow-hidden bg-[#3a1b35] text-[#f6e4ea]">
      <Image src={bloom} alt="" sizes="70vw" className="pointer-events-none absolute -bottom-[30%] -right-[14%] w-[70%] max-w-[1050px] opacity-[0.16] max-md:-bottom-24 max-md:w-[130%]" />
      <div className="wrap relative pb-8 pt-20 md:pt-28">
        <div className="grid gap-14 lg:grid-cols-[1.25fr_2fr]">
          <div>
            <Mark className="size-12 text-rosa" strokeWidth={1.2} />
            <p className="mt-6 font-display text-[clamp(2.2rem,3.4vw,3.2rem)] leading-none text-ivory">{site.tagline}</p>
            <p className="mt-5 max-w-[38ch] text-[15px]">Italian-inspired botanical skincare. Four essentials, made for a few quiet minutes every morning and evening.</p>
            <ul className="mt-7 -ml-3 flex">
              {(Object.keys(social) as (keyof typeof social)[]).map((k) => (
                <li key={k}><a href={site.social[k]} target="_blank" rel="noreferrer" aria-label={`${k[0].toUpperCase()}${k.slice(1)} (opens in a new tab)`} className="grid size-11 place-items-center transition-colors hover:text-rosa"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-[21px]" aria-hidden>{social[k]}</svg></a></li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {footerNav.map((g) => (
              <nav key={g.title} aria-label={g.title}>
                <h2 className="font-display text-2xl text-ivory">{g.title}</h2>
                <ul className="mt-4">{g.links.map(([l, h]) => <li key={h}><Link href={h} className="inline-flex min-h-10 items-center text-[15px] transition-colors hover:text-rosa">{l}</Link></li>)}</ul>
              </nav>
            ))}
          </div>
        </div>
        <div aria-hidden className="pointer-events-none mt-16 select-none md:mt-24"><Wordmark className="block whitespace-nowrap text-center text-[15.5vw] leading-[0.95] !tracking-[0.05em] text-[#f6e4ea]/95 min-[1680px]:text-[260px]" /></div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-5 border-t border-[#f6e4ea]/20 pt-6 text-sm">
          <p>© {new Date().getFullYear()} VELORIÉ. Prototype store, no real orders are taken.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/privacy" className="inline-flex min-h-10 items-center hover:text-rosa">Privacy Policy</Link>
            <Link href="/terms" className="inline-flex min-h-10 items-center hover:text-rosa">Terms and Conditions</Link>
            <label className="flex items-center gap-2"><span className="sr-only">Display currency</span>
              <select value={ready ? currency : "USD"} onChange={(e) => useShop.getState().setCurrency(e.target.value)} className="h-10 border border-[#f6e4ea]/40 bg-[#3a1b35] px-3">{Object.entries(currencies).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}</select>
            </label>
            <PayIcons />
          </div>
        </div>
      </div>
    </footer>
  );
}
