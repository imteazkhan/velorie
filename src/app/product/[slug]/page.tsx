import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProduct, products } from "@/lib/products";
import { site } from "@/lib/site";
import { ProductCard } from "@/components/shop/ProductCard";
import { ProductDetail, SampleReviews } from "@/components/shop/ProductDetail";
type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => products.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  return { title: p.name, description: p.description, alternates: { canonical: `/product/${p.slug}` }, openGraph: { title: p.name, description: p.description, images: [p.image.src] } };
}
export default async function Page({ params }: P) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const ld = { "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description, category: p.category, image: `${site.url}${p.image.src}`, brand: { "@type": "Brand", name: site.name }, offers: { "@type": "Offer", price: (p.price / 100).toFixed(2), priceCurrency: "USD", availability: "https://schema.org/InStock", url: `${site.url}/product/${p.slug}` } };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <ProductDetail key={p.id} product={p} />
      <SampleReviews />
      <section aria-labelledby="rel-h" className="bg-ivory py-20 md:py-28"><div className="wrap"><h2 id="rel-h" className="h-section">Continue the ritual</h2><div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-12 md:gap-x-6 lg:grid-cols-3">{products.filter((x) => x.id !== p.id).map((x) => <ProductCard key={x.id} product={x} />)}</div></div></section>
    </>
  );
}
