import Image from "next/image";
import Link from "next/link";
import { formatDate, posts } from "@/lib/journal";
import { PageHead } from "@/components/pages/bits";
import { Newsletter } from "@/components/layout/Newsletter";
export const metadata = { title: "Journal", description: "Notes on gardens, objects and slow rituals.", alternates: { canonical: "/journal" } };
export default function Page() {
  const [lead, ...rest] = [...posts].sort((a, b) => b.date.localeCompare(a.date)).sort((a, b) => Number(b.slug === "a-loggia-in-the-afternoon") - Number(a.slug === "a-loggia-in-the-afternoon"));
  const meta = (p: typeof lead) => <p className="quiet text-sm">{p.topic}, <time dateTime={p.date}>{formatDate(p.date)}</time></p>;
  return (
    <>
      <PageHead lines={["Journal"]} intro="Notes on gardens, objects and slow rituals." />
      <div className="wrap pb-28">
        <Link href={`/journal/${lead.slug}`} className="group grid items-end gap-8 lg:grid-cols-[1.9fr_1fr]"><div className="overflow-hidden"><Image src={lead.image} alt={lead.alt} priority quality={88} sizes="(max-width:1024px) 100vw, 64vw" className="aspect-[3/2] w-full object-cover transition-transform duration-[1600ms] ease-petal group-hover:scale-[1.03]" /></div><div>{meta(lead)}<h2 className="mt-3 text-[clamp(2.4rem,4vw,4rem)] group-hover:text-plum">{lead.title}</h2><p className="lede mt-4">{lead.excerpt}</p></div></Link>
        <ul className="mt-20 grid gap-x-8 gap-y-14 md:grid-cols-3">{rest.map((p) => <li key={p.slug}><Link href={`/journal/${p.slug}`} className="group block"><div className="overflow-hidden"><Image src={p.image} alt={p.alt} sizes="(max-width:768px) 100vw, 31vw" className="aspect-[4/3.6] w-full object-cover transition-transform duration-[1600ms] ease-petal group-hover:scale-[1.04]" /></div><div className="mt-5">{meta(p)}<h2 className="h-small mt-2 group-hover:text-plum">{p.title}</h2><p className="quiet mt-2">{p.excerpt}</p></div></Link></li>)}</ul>
      </div>
      <Newsletter />
    </>
  );
}
