import { products } from "@/lib/products";
import { ProductCard } from "@/components/shop/ProductCard";
import { Lines, Reveal } from "@/components/ui/Reveal";
import Link from "next/link";

const DROP = ["lg:mt-0", "lg:mt-24", "lg:mt-8", "lg:mt-32"];
export function Collection() {
  return (
    <section id="collection" aria-labelledby="col-h" className="relative scroll-mt-16 bg-ivory py-24 md:py-36">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <Reveal as="p" className="text-[12px] font-semibold tracking-[0.2em] text-plum">THE VELORIÉ COLLECTION</Reveal>
            <Lines id="col-h" className="h-section mt-4" lines={["Four essentials.", "One beautiful ritual."]} />
          </div>
          <Reveal delay={200}><Link href="/shop" className="link">See the full collection</Link></Reveal>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-x-3 gap-y-12 md:mt-16 md:gap-x-6 lg:grid-cols-4">
          {products.map((p, i) => <Reveal key={p.id} delay={i * 110} className={DROP[i]}><ProductCard product={p} /></Reveal>)}
        </div>
      </div>
    </section>
  );
}
