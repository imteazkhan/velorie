import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate, getPost, posts } from "@/lib/journal";
import { byId } from "@/lib/products";
import { Lines } from "@/components/ui/Reveal";
import { AddButton } from "@/components/ui/controls";
type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => posts.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const p = getPost((await params).slug); return { title: p?.title, description: p?.excerpt, alternates: { canonical: `/journal/${p?.slug}` } }; }
export default async function Page({ params }: P) {
  const p = getPost((await params).slug);
  if (!p) notFound();
  const product = byId(p.product)!, next = posts[(posts.indexOf(p) + 1) % posts.length];
  // Small source photographs are framed at a size they can hold.
  const wide = p.image.width > 1400;
  return (
    <article className="pt-32 md:pt-44">
      <header className="wrap"><p className="quiet"><Link href="/journal" className="link">Journal</Link><span className="ml-4">{p.topic}, <time dateTime={p.date}>{formatDate(p.date)}</time></span></p><Lines as="h1" className="mt-6 max-w-[14ch] text-[clamp(3rem,7vw,6.6rem)] leading-[0.94]" lines={[p.title]} /></header>
      <div className={`mt-12 ${wide ? "" : "wrap"}`}><Image src={p.image} alt={p.alt} priority quality={88} sizes={wide ? "100vw" : "(max-width:900px) 100vw, 820px"} className={wide ? "max-h-[86svh] w-full object-cover" : p.image.width < 400 ? "w-full max-w-[460px]" : "w-full max-w-[820px]"} /></div>
      <div className="wrap grid gap-14 py-16 md:grid-cols-12 md:py-24">
        <div className="md:col-span-7 md:col-start-2"><p className="font-display text-[clamp(1.6rem,2.6vw,2.3rem)] leading-tight">{p.excerpt}</p>{p.body.map((b, i) => <section key={i} className="mt-9">{b.h && <h2 className="h-small mb-3">{b.h}</h2>}<p className="max-w-[62ch] text-[17px] leading-[1.75]">{b.p}</p></section>)}</div>
        <aside data-product className="md:col-span-3 md:col-start-10" aria-label="Featured product"><Link href={`/product/${product.slug}`}><div data-shot className="relative aspect-[3/3.6] bg-petal"><Image src={product.image} alt={product.gallery[0].alt} fill sizes="(max-width:768px) 90vw, 24vw" className="object-contain p-8" /></div><p className="h-small mt-4">{product.name}</p></Link><AddButton id={product.id} tone="line" className="mt-4 w-full" /></aside>
      </div>
      <Link href={`/journal/${next.slug}`} className="group block bg-petal"><div className="wrap py-16 md:py-24"><p className="quiet">Read next</p><p className="mt-2 font-display text-[clamp(2.2rem,5vw,4.6rem)] leading-none group-hover:text-plum">{next.title}</p></div></Link>
    </article>
  );
}
