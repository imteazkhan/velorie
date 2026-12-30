import { Botanicals } from "@/components/home/Botanicals";
import { PageHead } from "@/components/pages/bits";
import { ingredients } from "@/lib/ingredients";
import { products } from "@/lib/products";
import Link from "next/link";
export const metadata = { title: "Ingredients", description: "Peony, rose, squalane and hyaluronic acid: the four notes behind every VELORIÉ formula.", alternates: { canonical: "/ingredients" } };
export default function Page() {
  return (
    <>
      <PageHead lines={["Rooted in nature.", "Refined with care."]} intro="Two flowers and two quiet workhorses. Choose one to see what it brings." />
      <div className="-mt-24 md:-mt-36"><Botanicals heading={false} /></div>
      <section aria-labelledby="where" className="bg-ivory py-20 md:py-28"><div className="wrap">
        <h2 id="where" className="h-section">What goes where</h2>
        <div className="relative mt-10 overflow-x-auto"><table className="w-full min-w-[640px] text-left"><thead><tr><th scope="col" className="py-4 font-medium"><span className="sr-only">Product</span></th>{ingredients.map((i) => <th key={i.id} scope="col" className="py-4 font-medium">{i.name}</th>)}</tr></thead>
          <tbody>{products.map((p) => <tr key={p.id} className="line-t"><th scope="row" className="py-5 pr-6 font-display text-2xl font-medium"><Link href={`/product/${p.slug}`} className="hover:text-plum">{p.name}</Link></th>{ingredients.map((i) => { const has = i.found.includes(p.id); return <td key={i.id}><span aria-hidden className={`block size-3 rounded-full ${has ? "bg-plum" : "shadow-[inset_0_0_0_1px_var(--color-rosa)]"}`} /><span className="sr-only">{has ? "Yes" : "No"}</span></td>; })}</tr>)}</tbody></table></div>
      </div></section>
    </>
  );
}
