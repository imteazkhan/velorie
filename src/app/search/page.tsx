import Link from "next/link";
import { searchPosts, searchProducts } from "@/lib/search";
import { products } from "@/lib/products";
import { ProductCard } from "@/components/shop/ProductCard";
export const metadata = { title: "Search", robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q, q = (Array.isArray(raw) ? raw[0] : raw ?? "").slice(0, 80);
  const hits = searchProducts(q), notes = searchPosts(q), none = !hits.length;
  return (
    <div className="wrap pb-28 pt-36 md:pt-48">
      <h1 className="h-section">{!q.trim() ? "Search" : none && !notes.length ? <>Nothing found for “{q}”</> : <>Results for “{q}”</>}</h1>
      <form action="/search" role="search" className="mt-8 flex max-w-xl"><label htmlFor="q" className="sr-only">Search</label><input id="q" name="q" defaultValue={q} className="field" /><button className="btn btn-plum min-h-[54px]">Search</button></form>
      {none && <p className="lede mt-12">{q.trim() && !notes.length ? "Try a texture or a moment, such as cream, rose or night. Or start here." : "The collection"}</p>}
      <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-12 md:gap-x-6 lg:grid-cols-4">{(none ? products : hits).map((p) => <ProductCard key={p.id} product={p} headingLevel="h2" />)}</div>
      {notes.length > 0 && <section className="mt-20"><h2 className="h-section">From the journal</h2><ul className="mt-6">{notes.map((n) => <li key={n.slug}><Link href={`/journal/${n.slug}`} className="line-t block py-6 hover:text-plum"><span className="h-small block font-display">{n.title}</span><span className="quiet">{n.excerpt}</span></Link></li>)}</ul></section>}
    </div>
  );
}
