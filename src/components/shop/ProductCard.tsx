"use client";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { useMoney } from "@/lib/money";
import { useUI } from "@/lib/store";
import petal1 from "@/components/assets/renders/petal-1.webp";
import petal2 from "@/components/assets/renders/petal-2.webp";
import bloom from "@/components/assets/renders/peony-open.webp";
import { AddButton, WishButton } from "@/components/ui/controls";

const GROUND: Record<string, string> = { fiora: "#f1d6df", luce: "#f6e3e4", notte: "#e6c6d5", rosa: "#f5dcd9" };

export function ProductCard({ product: p, priority, headingLevel: H = "h3" }: { product: Product; priority?: boolean; headingLevel?: "h2" | "h3" }) {
  const money = useMoney();
  const tall = p.id === "luce" || p.id === "rosa";
  return (
    <article data-product className="group flex h-full flex-col">
      <div className="relative aspect-[3/4.1] overflow-hidden" style={{ background: GROUND[p.id] }}>
        <Image src={bloom} alt="" sizes="30vw" className="pointer-events-none absolute -bottom-[34%] left-1/2 w-[125%] max-w-none -translate-x-1/2 translate-y-1/4 rotate-[-25deg] opacity-0 transition-all duration-[1400ms] ease-petal group-focus-within:translate-y-0 group-focus-within:rotate-0 group-focus-within:opacity-60 group-hover:translate-y-0 group-hover:rotate-0 group-hover:opacity-60" />
        <Image src={petal1} alt="" sizes="120px" className="pointer-events-none absolute left-[4%] top-[14%] w-[24%] -translate-y-8 opacity-0 transition-all delay-75 duration-[1200ms] ease-petal group-hover:translate-y-0 group-hover:opacity-90" />
        <Image src={petal2} alt="" sizes="120px" className="pointer-events-none absolute right-[3%] top-[36%] w-[20%] -translate-y-12 opacity-0 transition-all delay-150 duration-[1400ms] ease-petal group-hover:translate-y-0 group-hover:opacity-90" />
        <Link href={`/product/${p.slug}`} className="absolute inset-0 -outline-offset-4" aria-label={`${p.name}, view details`}>
          <span aria-hidden className={`absolute left-1/2 h-[4%] -translate-x-1/2 rounded-[50%] bg-[#703b64]/35 blur-md transition-all duration-700 ease-petal group-hover:scale-x-75 group-hover:opacity-50 ${tall ? "bottom-[11.5%] w-[38%]" : "bottom-[23%] w-[66%]"}`} />
          <span data-shot className={`absolute block transition-transform duration-[1100ms] ease-petal group-hover:-translate-y-[3.5%] group-hover:rotate-[-3deg] ${tall ? "inset-x-[7%] bottom-[9%] top-[11%]" : "inset-x-[5%] bottom-[14%] top-[34%]"}`}>
            <Image src={p.image} alt={p.gallery[0].alt} fill priority={priority} sizes="(max-width: 1024px) 50vw, 25vw" className={`object-contain ${tall ? "" : "object-bottom"}`} />
          </span>
        </Link>
        <WishButton id={p.id} className="!absolute right-1.5 top-1.5" />
        <button type="button" onClick={() => useUI.getState().set({ quick: p.id })} className="absolute inset-x-3 bottom-3 h-12 bg-ivory/90 text-sm font-medium text-plum transition-all duration-500 ease-petal hover:bg-ivory max-lg:hidden [@media(hover:hover)]:translate-y-4 [@media(hover:hover)]:opacity-0 group-focus-within:!translate-y-0 group-focus-within:!opacity-100 group-hover:!translate-y-0 group-hover:!opacity-100">
          Quick View<span className="sr-only">: {p.name}</span>
        </button>
      </div>
      <div className="flex flex-1 flex-col pt-5">
        <p className="quiet flex flex-wrap justify-between gap-x-3 text-[13px]"><span>{p.category}</span><span>{p.size}</span></p>
        <H className="h-small mt-1.5"><Link href={`/product/${p.slug}`} className="hover:text-plum">{p.name}</Link></H>
        <p className="quiet mt-2 text-sm leading-relaxed max-sm:hidden">{p.description}</p>
        <div className="mt-auto pt-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="font-medium tabular-nums">{money(p.price)}</p>
            <button type="button" onClick={() => useUI.getState().set({ quick: p.id })} className="min-h-10 text-sm font-medium text-plum lg:hidden">Quick View<span className="sr-only">: {p.name}</span></button>
          </div>
          <AddButton id={p.id} tone="line" className="w-full !px-3" />
        </div>
      </div>
    </article>
  );
}
