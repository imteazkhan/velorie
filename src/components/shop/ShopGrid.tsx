"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { products } from "@/lib/products";
import { EASE } from "@/components/ui/controls";
import { ProductCard } from "./ProductCard";

const cats = [["all", "All"], ["moisturizers", "Moisturizer"], ["serums", "Face Serum"], ["night-care", "Night Care"], ["essences", "Facial Essence"]];
const sorts: Record<string, string> = { featured: "Featured", newest: "Newest", low: "Price, low to high", high: "Price, high to low", name: "Name" };

export function ShopGrid({ ids, filters = true }: { ids?: string[]; filters?: boolean }) {
  const q = useSearchParams(), path = usePathname(), router = useRouter();
  const rawCat = q.get("category") ?? "all", cat = cats.some(([k]) => k === rawCat) ? rawCat : "all";
  const rawSort = q.get("sort") ?? "featured", sort = Object.hasOwn(sorts, rawSort) ? rawSort : "featured";
  const put = (k: string, v: string, d: string) => {
    const n = new URLSearchParams(q);
    if (v === d) n.delete(k); else n.set(k, v);
    router.replace(`${path}${n.size ? `?${n}` : ""}`, { scroll: false });
  };
  const base = ids ? ids.map((id) => products.find((p) => p.id === id)!) : products;
  const list = base.filter((p) => !filters || cat === "all" || p.categorySlug === cat).sort((a, b) =>
    sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : sort === "name" ? a.name.localeCompare(b.name) : sort === "newest" ? b.added.localeCompare(a.added) : 0);
  return (
    <div className="wrap pb-28 md:pb-40">
      <div className="line-t line-b flex flex-wrap items-center justify-between gap-x-8 gap-y-1 py-2">
        {filters ? (
          <div role="group" aria-label="Filter by category" className="-mx-3 flex flex-wrap">
            {cats.map(([k, l]) => <button key={k} type="button" aria-pressed={cat === k} onClick={() => put("category", k, "all")} className={`relative min-h-12 px-3 text-[15px] transition-colors ${cat === k ? "font-semibold text-plum" : "hover:text-plum"}`}>{l}{cat === k && <motion.span layoutId="cat" className="absolute inset-x-3 bottom-2 h-px bg-plum" />}</button>)}
          </div>
        ) : <span className="py-3 text-[15px]">{list.length} products</span>}
        <label className="flex min-h-12 items-center gap-2 text-[15px]">Sort by
          <select value={sort} onChange={(e) => put("sort", e.target.value, "featured")} className="h-11 bg-transparent pr-1 font-medium text-plum">{Object.entries(sorts).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        </label>
      </div>
      <p className="sr-only" role="status">{list.length} {list.length === 1 ? "product" : "products"} shown</p>
      <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-14 md:gap-x-6 lg:grid-cols-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((p, i) => <motion.li layout key={p.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.6, ease: EASE }}><ProductCard product={p} priority={i < 2} headingLevel="h2" /></motion.li>)}
        </AnimatePresence>
      </ul>
    </div>
  );
}
