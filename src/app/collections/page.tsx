import Image from "next/image";
import Link from "next/link";
import { collections } from "@/lib/catalog";
import ensemble from "@/components/assets/renders/ensemble.webp";
import cream from "@/components/assets/renders/cream.webp";
import arch from "@/components/assets/renders/story-arch.webp";
import serum from "@/components/assets/photos/o3.png";
import { PageHead } from "@/components/pages/bits";
import { Masked } from "@/components/ui/Reveal";
export const metadata = { title: "Collections", description: "Shop VELORIÉ by ritual, texture and time of day.", alternates: { canonical: "/collections" } };
const look = [
  { img: ensemble, alt: "All four VELORIÉ products together", box: "md:col-span-12", ratio: "aspect-[4/3] md:aspect-[2.1/1]" },
  { img: cream, alt: "Swirled cream in an open jar", box: "md:col-span-7", ratio: "aspect-[4/3]" },
  { img: serum, alt: "A pink serum bottle on peony petals", box: "md:col-span-5 md:mt-28", ratio: "aspect-[4/3] md:aspect-[1/1.05]" },
  { img: arch, alt: "Rosa Velvet Essence beside a peony under an arch", box: "md:col-span-6 md:col-start-2", ratio: "aspect-[4/4.6]" },
];
export default function Page() {
  return (
    <>
      <PageHead lines={["Collections"]} intro="Come in through the texture you love, or the hour you keep." />
      <div className="wrap grid gap-x-6 gap-y-16 pb-32 md:grid-cols-12">
        {collections.map((c, i) => (
          <Link key={c.slug} href={`/collections/${c.slug}`} className={`group block ${look[i].box}`}>
            <Masked className={look[i].ratio}><Image src={look[i].img} alt={look[i].alt} quality={88} priority={i === 0} sizes={i ? "(max-width:768px) 100vw, 55vw" : "100vw"} className="h-full w-full object-cover transition-transform duration-[1600ms] ease-petal group-hover:scale-[1.04]" /></Masked>
            <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1"><h2 className="text-[clamp(2rem,3.6vw,3.4rem)] transition-colors group-hover:text-plum">{c.name}</h2><p className="quiet max-w-[44ch]">{c.intro}</p></div>
          </Link>
        ))}
      </div>
    </>
  );
}
